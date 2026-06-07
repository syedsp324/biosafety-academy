import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { db } from '../config/firebase.js';
import { requireAuth } from '../middleware/auth.js';
import { broadcast } from './events.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const router = express.Router();
const quizBankPath = path.join(__dirname, '../../data/quiz_bank.json');

let quizBankCached = null;

function loadQuizBank() {
  if (quizBankCached) return quizBankCached;
  try {
    const raw = fs.readFileSync(quizBankPath, 'utf8');
    quizBankCached = JSON.parse(raw);
    return quizBankCached;
  } catch (error) {
    console.error('Failed to load quiz_bank.json:', error.message);
    return [];
  }
}

// Adaptive Question Selection
router.post('/adaptive', requireAuth, (req, res) => {
  const { moduleId, recentScores = [], seenIds = [] } = req.body;

  if (!moduleId) {
    return res.status(400).json({ error: 'moduleId is required.' });
  }

  try {
    const bank = loadQuizBank();
    const moduleQuestions = bank.filter(q => q.module === moduleId);

    if (moduleQuestions.length === 0) {
      return res.status(404).json({ error: `No questions found for module '${moduleId}'.` });
    }

    // Determine target difficulty tier (1 to 5)
    let targetDifficulty = 2;
    if (recentScores.length > 0) {
      const avgRecent = recentScores.reduce((a, b) => a + b, 0) / recentScores.length;
      if (avgRecent >= 85) targetDifficulty = 4;
      else if (avgRecent >= 70) targetDifficulty = 3;
      else if (avgRecent >= 50) targetDifficulty = 2;
      else targetDifficulty = 1;
    }

    // Filter available questions (excluding already seen in current session)
    let available = moduleQuestions.filter(q => !seenIds.includes(q.id));
    if (available.length === 0) {
      // Reset seen list if all questions have been exhausted
      available = moduleQuestions;
    }

    // Attempt to match target difficulty
    let candidates = available.filter(q => q.difficulty === targetDifficulty);
    if (candidates.length === 0) {
      // Fallback: try neighboring difficulties
      candidates = available.filter(q => Math.abs(q.difficulty - targetDifficulty) <= 1);
    }
    if (candidates.length === 0) {
      candidates = available;
    }

    // Pick one random question
    const picked = candidates[Math.floor(Math.random() * candidates.length)];
    res.json(picked);

  } catch (error) {
    res.status(500).json({ error: 'Failed to select adaptive question: ' + error.message });
  }
});

// Record a quiz attempt
router.post('/attempts', requireAuth, async (req, res) => {
  const uid = req.user.uid;
  const { moduleTitle, score, correctAnswersCount, totalQuestionsCount, moduleId } = req.body;

  if (score === undefined || !moduleTitle || !moduleId) {
    return res.status(400).json({ error: 'Missing required quiz fields: score, moduleTitle, or moduleId.' });
  }

  try {
    const attempt = {
      uid,
      moduleTitle,
      moduleId,
      score: Number(score),
      correctAnswersCount: Number(correctAnswersCount),
      totalQuestionsCount: Number(totalQuestionsCount),
      timestamp: new Date().toISOString()
    };

    await db.collection('quizAttempts').add(attempt);

    const userRef = db.collection('users').doc(uid);
    const userDoc = await userRef.get();
    
    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User profile not found.' });
    }

    const userData = userDoc.data();

    // Anonymized Research Log
    const researchLog = {
      researchUid: userData.researchUid || `RES-GUEST-${userData.uid.substring(5)}`,
      eventType: 'QUIZ_SUBMIT',
      department: userData.department,
      semester: userData.semester,
      timestamp: new Date().toISOString(),
      details: {
        moduleId,
        moduleTitle,
        score: Number(score),
        correctCount: Number(correctAnswersCount),
        totalCount: Number(totalQuestionsCount)
      }
    };
    await db.collection('researchLogs').add(researchLog);
    
    const xpEarned = Math.round(Number(score) / 5);
    const newXp = (userData.xp || 0) + xpEarned;
    
    let completedModules = userData.completedModules || [];
    const isPassing = Number(score) >= 80;
    
    if (isPassing && !completedModules.includes(moduleId)) {
      completedModules = [...completedModules, moduleId];
    }

    const updates = {
      xp: newXp,
      completedModules
    };
    await userRef.update(updates);

    console.log(`📝 Quiz Attempt saved for ${userData.name}: ${moduleTitle} (${score}%). Earned +${xpEarned} XP.`);

    // Broadcast SSE live event
    broadcast('quiz_complete', {
      name: userData.name,
      department: userData.department,
      moduleTitle,
      score: Number(score),
      xpEarned,
      timestamp: new Date().toISOString()
    });

    res.json({
      success: true,
      xpEarned,
      isPassing,
      user: {
        ...userData,
        ...updates
      }
    });
  } catch (error) {
    console.error('Error recording quiz attempt:', error);
    res.status(500).json({ error: 'Server error saving quiz attempt.' });
  }
});

// Fetch all attempts for a user
router.get('/attempts', requireAuth, async (req, res) => {
  const uid = req.user.uid;

  try {
    const attemptsSnapshot = await db.collection('quizAttempts').get();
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
    console.error('Error fetching attempts:', error);
    res.status(500).json({ error: 'Server error loading quiz attempts.' });
  }
});

export default router;
