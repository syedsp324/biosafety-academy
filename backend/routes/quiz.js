import express from 'express';
import { db } from '../config/firebase.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.post('/attempts', requireAuth, async (req, res) => {
  const uid = req.user.uid;
  const { moduleTitle, score, correctAnswersCount, totalQuestionsCount, moduleId } = req.body;

  if (score === undefined || !moduleTitle || !moduleId) {
    return res.status(400).json({ error: 'Missing required quiz fields: score, moduleTitle, or moduleId.' });
  }

  try {
    // 1. Save quiz attempt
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

    // 2. Fetch current user to update progress
    const userRef = db.collection('users').doc(uid);
    const userDoc = await userRef.get();
    
    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User profile not found.' });
    }

    const userData = userDoc.data();

    // 2. Write Anonymized Research Log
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
    
    // XP math: Score percentage / 5 (e.g., 100% -> +20 XP)
    const xpEarned = Math.round(Number(score) / 5);
    const newXp = (userData.xp || 0) + xpEarned;
    
    // Module completion logic: if score >= 80%, count module as fully completed
    let completedModules = userData.completedModules || [];
    const isPassing = Number(score) >= 80;
    
    if (isPassing && !completedModules.includes(moduleId)) {
      completedModules = [...completedModules, moduleId];
    }

    // Update user record
    const updates = {
      xp: newXp,
      completedModules
    };
    await userRef.update(updates);

    console.log(`📝 Quiz Attempt saved for ${userData.name}: ${moduleTitle} (${score}%). Earned +${xpEarned} XP.`);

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

    // Sort by timestamp descending
    attempts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.json(attempts);
  } catch (error) {
    console.error('Error fetching attempts:', error);
    res.status(500).json({ error: 'Server error loading quiz attempts.' });
  }
});

export default router;
