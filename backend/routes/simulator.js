import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { db } from '../config/firebase.js';
import { requireAuth } from '../middleware/auth.js';
import { broadcast } from './events.js';
import fetch from 'node-fetch';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const router = express.Router();
const scenariosPath = path.join(__dirname, '../../data/scenarios.json');
const ML_SERVICE = process.env.ML_SERVICE_URL || 'http://localhost:8088';

let scenariosCached = null;

function loadScenarios() {
  if (scenariosCached) return scenariosCached;
  try {
    const raw = fs.readFileSync(scenariosPath, 'utf8');
    scenariosCached = JSON.parse(raw);
    return scenariosCached;
  } catch (error) {
    console.error('Failed to load scenarios.json:', error.message);
    return [];
  }
}

// Get all scenarios list
router.get('/scenarios', requireAuth, (req, res) => {
  try {
    const list = loadScenarios();
    // Return list with lightweight metadata
    const summary = list.map(s => ({
      id: s.id,
      title: s.title,
      bsl: s.bsl,
      pathogen: s.pathogen,
      setting: s.setting,
      learning_objectives: s.learning_objectives || [],
      max_score: s.max_score || 100
    }));
    res.json(summary);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve scenarios: ' + error.message });
  }
});

// Get detailed scenario by ID
router.get('/scenarios/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  try {
    const list = loadScenarios();
    const scenario = list.find(s => s.id === id);
    if (!scenario) {
      return res.status(404).json({ error: `Scenario '${id}' not found.` });
    }
    res.json(scenario);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve scenario details: ' + error.message });
  }
});

// Evaluate free text response or multi-step choices
router.post('/evaluate', requireAuth, async (req, res) => {
  const uid = req.user.uid;
  const { scenarioId, scenarioTitle, response, scoreOverride, gradeOverride, feedbackOverride } = req.body;

  if (!scenarioId) {
    return res.status(400).json({ error: 'scenarioId is required.' });
  }

  try {
    let evaluation = {};
    
    // If it's a branching choice, it will have scoreOverride directly from frontend node selection
    if (scoreOverride !== undefined) {
      const finalScore = Number(scoreOverride);
      let grade = 'Fair';
      if (finalScore >= 85) grade = 'Excellent';
      else if (finalScore >= 70) grade = 'Good';
      else if (finalScore >= 50) grade = 'Fair';
      else grade = 'Needs Improvement';

      evaluation = {
        score: finalScore,
        grade: gradeOverride || grade,
        feedback_text: feedbackOverride || `You completed the branching steps for ${scenarioTitle || 'Scenario'} with a score of ${finalScore}%.`,
        missing_categories: [],
        keyword_matches: {},
        xp: finalScore >= 85 ? 30 : finalScore >= 70 ? 20 : finalScore >= 50 ? 10 : 5
      };
    } else {
      // Call NLP Python Scorer if free-text
      try {
        const list = loadScenarios();
        const scenario = list.find(s => s.id === scenarioId) || {};
        const bslContext = scenario.bsl || 2;
        let scenarioType = 'spill';
        if (scenario.title) {
          const titleLower = scenario.title.toLowerCase();
          if (titleLower.includes('needlestick')) {
            scenarioType = 'needlestick';
          } else if (titleLower.includes('aerosol') || titleLower.includes('leak')) {
            scenarioType = 'aerosol';
          } else if (titleLower.includes('fire')) {
            scenarioType = 'fire';
          } else if (titleLower.includes('spill')) {
            scenarioType = 'spill';
          }
        }

        const mlRes = await fetch(`${ML_SERVICE}/predict/response`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: response,
            bsl_context: bslContext,
            scenario_type: scenarioType
          }),
          timeout: 8000
        });
        
        if (mlRes.ok) {
          const mlEval = await mlRes.json();
          evaluation = {
            score: mlEval.score,
            grade: mlEval.grade,
            feedback_text: mlEval.feedback_text,
            missing_categories: mlEval.missing_categories,
            keyword_matches: mlEval.keyword_matches,
            xp: mlEval.score >= 85 ? 30 : mlEval.score >= 70 ? 20 : mlEval.score >= 50 ? 10 : 5
          };
        } else {
          throw new Error('ML service returned error');
        }
      } catch (err) {
        console.warn('FastAPI scorer failed, falling back to simple evaluation:', err.message);
        // Fallback simple keyword match
        const hasAlert = response.toLowerCase().includes('alert') || response.toLowerCase().includes('warn');
        const hasBleach = response.toLowerCase().includes('bleach') || response.toLowerCase().includes('disinfect');
        const score = (hasAlert ? 40 : 0) + (hasBleach ? 45 : 0) + 15;
        evaluation = {
          score,
          grade: score >= 85 ? 'Excellent' : score >= 70 ? 'Good' : 'Needs Improvement',
          feedback_text: 'Completed using basic keyword fallback engine.',
          missing_categories: !hasAlert ? ['notification'] : [],
          keyword_matches: {},
          xp: score >= 85 ? 30 : 10
        };
      }
    }

    // Save to Firestore
    const attempt = {
      uid,
      scenarioTitle: scenarioTitle || 'Branching Incident',
      scenarioId,
      score: evaluation.score,
      grade: evaluation.grade,
      feedback: {
        completeness_score: evaluation.score,
        accuracy_score: evaluation.score,
        risk_mitigation_score: evaluation.score,
        communication_score: evaluation.score,
        correct_steps: [],
        missed_steps: evaluation.missing_categories || [],
        key_rule: '',
        overall_feedback: evaluation.feedback_text
      },
      xpEarned: evaluation.xp,
      timestamp: new Date().toISOString()
    };

    await db.collection('simulatorAttempts').add(attempt);

    // Update User Profile
    const userRef = db.collection('users').doc(uid);
    const userDoc = await userRef.get();
    
    if (userDoc.exists) {
      const userData = userDoc.data();

      // Anonymized Research Log
      const researchLog = {
        researchUid: userData.researchUid || `RES-GUEST-${userData.uid.substring(5)}`,
        eventType: 'SIMULATOR_SUBMIT',
        department: userData.department,
        semester: userData.semester,
        timestamp: new Date().toISOString(),
        details: {
          scenarioId,
          scenarioTitle: attempt.scenarioTitle,
          score: evaluation.score,
          grade: evaluation.grade,
          xpEarned: evaluation.xp
        }
      };
      await db.collection('researchLogs').add(researchLog);

      const updatedXp = (userData.xp || 0) + evaluation.xp;
      const updatedScenariosCount = (userData.scenariosCompleted || 0) + 1;
      
      await userRef.update({
        xp: updatedXp,
        scenariosCompleted: updatedScenariosCount
      });
      
      console.log(`🧠 AI Evaluation saved for ${userData.name}: ${evaluation.grade} (+${evaluation.xp} XP).`);

      // Broadcast SSE live event
      broadcast('scenario_complete', {
        name: userData.name,
        department: userData.department,
        scenarioTitle: attempt.scenarioTitle,
        score: evaluation.score,
        grade: evaluation.grade,
        xpEarned: evaluation.xp,
        timestamp: new Date().toISOString()
      });
    }

    res.json(evaluation);

  } catch (error) {
    console.error('Simulator evaluation error:', error);
    res.status(500).json({ error: 'Server error during scenario evaluation: ' + error.message });
  }
});

// Fetch all attempts for a user
router.get('/attempts', requireAuth, async (req, res) => {
  const uid = req.user.uid;

  try {
    const attemptsSnapshot = await db.collection('simulatorAttempts').get();
    const attempts = [];
    
    attemptsSnapshot.docs.forEach(doc => {
      const data = doc.data();
      if (data.uid === uid) {
        attempts.push(data);
      }
    });

    attempts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    res.json(attempts);
  } catch (error) {
    console.error('Error fetching simulator attempts:', error);
    res.status(500).json({ error: 'Server error loading simulator attempts.' });
  }
});

export default router;
