import express from 'express';
import { db } from '../config/firebase.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  const uid = req.user.uid;

  try {
    // 1. Fetch User Data
    const userDoc = await db.collection('users').doc(uid).get();
    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User profile not found.' });
    }
    const userData = userDoc.data();

    // 2. Fetch Quiz Attempts to calculate average score
    const attemptsSnapshot = await db.collection('quizAttempts').get();
    const userAttempts = [];
    attemptsSnapshot.docs.forEach(doc => {
      const data = doc.data();
      if (data.uid === uid) {
        userAttempts.push(data);
      }
    });

    const totalAttempts = userAttempts.length;
    const completedModules = userData.completedModules || [];
    const modulesCompletedCount = completedModules.length;
    
    // Calculate average score across attempts
    let averageScore = 0;
    if (totalAttempts > 0) {
      const totalScore = userAttempts.reduce((sum, item) => sum + (item.score || 0), 0);
      averageScore = Math.round(totalScore / totalAttempts);
    }

    // 3. Verify Criteria
    // Must complete all 4 modules (PPE, Waste, Containment, Emergency) and average score >= 70
    const hasCompletedAllModules = modulesCompletedCount >= 4;
    const hasPassingAverage = averageScore >= 70;

    // Check if certificate already generated
    const certRef = db.collection('certificates').doc(uid);
    const certDoc = await certRef.get();

    if (certDoc.exists) {
      return res.json({ locked: false, certificate: certDoc.data(), stats: { averageScore, modulesCompletedCount } });
    }

    if (hasCompletedAllModules && hasPassingAverage) {
      // Generate unique certificate code
      const randHash = Math.random().toString(36).substring(2, 6).toUpperCase() + 
                       Math.random().toString(36).substring(2, 6).toUpperCase();
      const certCode = `BSAFE-${randHash}`;

      const certificate = {
        uid,
        userName: userData.name,
        rollNumber: userData.rollNumber,
        department: userData.department,
        semester: userData.semester,
        completedModules,
        totalXp: userData.xp || 0,
        issuedAt: new Date().toISOString(),
        certCode
      };

      await certRef.set(certificate);
      console.log(`🏅 Certificate Generated for ${userData.name} (Code: ${certCode})`);

      return res.json({ locked: false, certificate, stats: { averageScore, modulesCompletedCount } });
    }

    // Still locked
    res.json({
      locked: true,
      stats: {
        averageScore,
        modulesCompletedCount,
        totalAttempts
      },
      criteria: {
        requiredModulesCount: 4,
        requiredMinAverage: 70,
        hasCompletedAllModules,
        hasPassingAverage
      }
    });

  } catch (error) {
    console.error('Certificate verification error:', error);
    res.status(500).json({ error: 'Server error processing certificate status.' });
  }
});

export default router;
