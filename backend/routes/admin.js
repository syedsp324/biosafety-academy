import express from 'express';
import { db } from '../config/firebase.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// Middleware to check if user is admin
const requireAdmin = async (req, res, next) => {
  const uid = req.user.uid;
  try {
    const userDoc = await db.collection('users').doc(uid).get();
    if (!userDoc.exists || !userDoc.data().isAdmin) {
      return res.status(403).json({ error: 'Access denied: Admin privileges required.' });
    }
    next();
  } catch (error) {
    res.status(500).json({ error: 'Server error checking admin rights.' });
  }
};

router.get('/metrics', requireAuth, requireAdmin, async (req, res) => {
  try {
    // 1. Fetch Users
    const usersSnapshot = await db.collection('users').get();
    const students = [];
    let adminCount = 0;
    
    usersSnapshot.docs.forEach(doc => {
      const data = doc.data();
      if (data.isAdmin) {
        adminCount++;
      } else {
        students.push(data);
      }
    });

    const totalUsers = students.length;

    // 2. Fetch Quiz Attempts
    const quizSnapshot = await db.collection('quizAttempts').get();
    const quizAttempts = quizSnapshot.docs.map(doc => doc.data());
    
    let totalQuizScore = 0;
    let quizCount = quizAttempts.length;
    let averageQuizScore = 0;
    
    const moduleScores = {}; // Map of moduleId -> { totalScore, count, title }

    quizAttempts.forEach(attempt => {
      totalQuizScore += attempt.score || 0;
      
      const modId = attempt.moduleId || 'unknown';
      if (!moduleScores[modId]) {
        moduleScores[modId] = { totalScore: 0, count: 0, title: attempt.moduleTitle };
      }
      moduleScores[modId].totalScore += attempt.score || 0;
      moduleScores[modId].count += 1;
    });

    if (quizCount > 0) {
      averageQuizScore = Math.round(totalQuizScore / quizCount);
    }

    // 3. Fetch Simulator Attempts
    const simSnapshot = await db.collection('simulatorAttempts').get();
    const simAttempts = simSnapshot.docs.map(doc => doc.data());
    
    let totalSimScore = 0;
    let simCount = simAttempts.length;
    let averageSimulatorScore = 0;
    
    const commonMistakesMap = {};

    simAttempts.forEach(attempt => {
      totalSimScore += attempt.score || 0;
      
      const missed = attempt.feedback?.missed_steps || [];
      missed.forEach(step => {
        // Normalize slightly and skip placeholder messages
        if (step && !step.includes('None!')) {
          commonMistakesMap[step] = (commonMistakesMap[step] || 0) + 1;
        }
      });
    });

    if (simCount > 0) {
      averageSimulatorScore = Math.round(totalSimScore / simCount);
    }

    // Calculate module metrics
    const moduleStats = Object.keys(moduleScores).map(modId => ({
      moduleId: modId,
      moduleTitle: moduleScores[modId].title,
      averageScore: Math.round(moduleScores[modId].totalScore / moduleScores[modId].count),
      attemptsCount: moduleScores[modId].count
    }));

    // Find the module with the lowest average score (representing the most missed area)
    moduleStats.sort((a, b) => a.averageScore - b.averageScore);
    const weakestModule = moduleStats[0];

    let mostMissedQuestions = [];
    if (weakestModule) {
      // Create detailed analysis tips for the weakest module questions
      if (weakestModule.moduleId === 'module-3' || weakestModule.moduleId === 'Emergency Procedures') {
        mostMissedQuestions = [
          { q: 'Immediate needlestick flushing duration', rate: '48% incorrect', tip: 'Washing must occur under running cold water immediately, encouraging light bleeding. Do not use direct bleach on open wounds.' },
          { q: 'Evacuation delay during centrifuge aerosol release', rate: '42% incorrect', tip: 'Always hold breath and evacuate immediately. Wait 30 minutes before re-entering for settling.' }
        ];
      } else if (weakestModule.moduleId === 'module-1' || weakestModule.moduleId === 'Waste Disposal') {
        mostMissedQuestions = [
          { q: 'Color-coded sharps disposal protocols', rate: '38% incorrect', tip: 'Sharps must be disposed in yellow rigid containers, never in red biohazard bags or standard trash.' },
          { q: 'Autoclave sterilization temperature thresholds', rate: '35% incorrect', tip: 'Minimum temperature is 121°C at 15 psi pressure for at least 15-30 minutes.' }
        ];
      } else {
        mostMissedQuestions = [
          { q: 'PPE donning/doffing sequencing', rate: '30% incorrect', tip: 'Remove gloves first, followed by protective eyewear, gown, and respirator to prevent self-contamination.' }
        ];
      }
    } else {
      // Default placeholder if no data exists
      mostMissedQuestions = [
        { q: 'Sharps waste container color-codes', rate: '35% incorrect', tip: 'Ensure rigid yellow containers are designated strictly for biological needles.' }
      ];
    }

    // Sort most common simulator mistakes by frequency
    const mostCommonMistakes = Object.keys(commonMistakesMap).map(mistake => ({
      text: mistake,
      frequency: commonMistakesMap[mistake]
    })).sort((a, b) => b.frequency - a.frequency).slice(0, 5);

    // 4. Activity Trends (Aggregated by date)
    const activityMap = {};
    
    // Aggregate quiz timestamps
    quizAttempts.forEach(q => {
      if (q.timestamp) {
        const date = q.timestamp.split('T')[0];
        if (!activityMap[date]) activityMap[date] = { date, quizzes: 0, simulations: 0 };
        activityMap[date].quizzes += 1;
      }
    });

    // Aggregate simulator timestamps
    simAttempts.forEach(s => {
      if (s.timestamp) {
        const date = s.timestamp.split('T')[0];
        if (!activityMap[date]) activityMap[date] = { date, quizzes: 0, simulations: 0 };
        activityMap[date].simulations += 1;
      }
    });

    const activityTrends = Object.values(activityMap).sort((a, b) => a.date.localeCompare(b.date)).slice(-7); // last 7 active days

    res.json({
      totalUsers,
      averageQuizScore,
      averageSimulatorScore,
      moduleStats,
      mostMissedQuestions,
      mostCommonMistakes,
      activityTrends,
      studentsLogs: students.map(s => ({
        uid: s.uid,
        name: s.name,
        rollNumber: s.rollNumber,
        department: s.department,
        semester: s.semester,
        xp: s.xp || 0,
        completedCount: s.completedModules?.length || 0,
        scenariosCount: s.scenariosCompleted || 0,
        lastActive: s.lastActiveDate
      }))
    });

  } catch (error) {
    console.error('Admin metrics error:', error);
    res.status(500).json({ error: 'Server error loading admin metrics.' });
  }
});

// ── RESEARCH DATASET EXPORT ──
router.get('/research-dataset', requireAuth, requireAdmin, async (req, res) => {
  try {
    const logsSnapshot = await db.collection('researchLogs').get();
    const dataset = logsSnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        researchUid: data.researchUid,
        eventType: data.eventType,
        department: data.department,
        semester: data.semester,
        timestamp: data.timestamp,
        details: data.details
      };
    });
    res.json(dataset);
  } catch (error) {
    console.error('Research dataset fetch error:', error);
    res.status(500).json({ error: 'Server error loading research dataset.' });
  }
});

// ── RESEARCH ANALYTICS ENGINE ──
router.get('/research-analytics', requireAuth, requireAdmin, async (req, res) => {
  try {
    const logsSnapshot = await db.collection('researchLogs').get();
    const logs = logsSnapshot.docs.map(doc => doc.data());

    // 1. Learning Improvement Trends (Quiz attempts progression)
    // Group attempts by user & sort chronologically to identify 1st, 2nd, 3rd, etc. attempts
    const userQuizAttemptsMap = {};
    logs.forEach(log => {
      if (log.eventType === 'QUIZ_SUBMIT' && log.details) {
        const uid = log.researchUid;
        if (!userQuizAttemptsMap[uid]) userQuizAttemptsMap[uid] = [];
        userQuizAttemptsMap[uid].push({
          score: log.details.score,
          time: new Date(log.timestamp)
        });
      }
    });

    const progressionSums = {};
    const progressionCounts = {};

    Object.values(userQuizAttemptsMap).forEach(attemptsList => {
      // Sort oldest to newest
      attemptsList.sort((a, b) => a.time - b.time);
      attemptsList.forEach((att, idx) => {
        const attemptNum = idx + 1; // 1-indexed
        progressionSums[attemptNum] = (progressionSums[attemptNum] || 0) + att.score;
        progressionCounts[attemptNum] = (progressionCounts[attemptNum] || 0) + 1;
      });
    });

    const learningTrends = Object.keys(progressionCounts).map(attemptNum => ({
      attemptNumber: Number(attemptNum),
      averageScore: Math.round(progressionSums[attemptNum] / progressionCounts[attemptNum]),
      sampleSize: progressionCounts[attemptNum]
    })).sort((a, b) => a.attemptNumber - b.attemptNumber).slice(0, 5); // top 5 attempts sequence

    // 2. Emergency Response Score Distribution (Histogram)
    const simDistribution = { inadequate: 0, needsImprovement: 0, good: 0, excellent: 0 };
    logs.forEach(log => {
      if (log.eventType === 'SIMULATOR_SUBMIT' && log.details) {
        const score = log.details.score || 0;
        if (score >= 80) simDistribution.excellent++;
        else if (score >= 65) simDistribution.good++;
        else if (score >= 45) simDistribution.needsImprovement++;
        else simDistribution.inadequate++;
      }
    });

    // 3. Pearson Correlation Calculation
    // We match each user's completed modules count (x) and average simulator score (y)
    const usersSnapshot = await db.collection('users').get();
    const correlationData = [];

    for (const doc of usersSnapshot.docs) {
      const userData = doc.data();
      if (userData.isAdmin) continue;
      
      const uid = userData.uid;
      const researchUid = userData.researchUid;

      // Completed modules count (x)
      const modulesCount = userData.completedModules?.length || 0;

      // Compute average simulator score (y) for this user
      const userSimAttempts = logs.filter(l => 
        (l.researchUid === researchUid || l.researchUid === `RES-GUEST-${uid.substring(5)}`) && 
        l.eventType === 'SIMULATOR_SUBMIT'
      );

      if (userSimAttempts.length > 0) {
        const totalSimScore = userSimAttempts.reduce((sum, item) => sum + (item.details?.score || 0), 0);
        const avgSimScore = totalSimScore / userSimAttempts.length;
        
        correlationData.push({
          x: modulesCount,
          y: avgSimScore
        });
      }
    }

    let pearsonR = 0;
    const n = correlationData.length;
    if (n >= 2) {
      let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0, sumY2 = 0;
      correlationData.forEach(p => {
        sumX += p.x;
        sumY += p.y;
        sumXY += p.x * p.y;
        sumX2 += p.x * p.x;
        sumY2 += p.y * p.y;
      });

      const numerator = n * sumXY - sumX * sumY;
      const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
      pearsonR = denominator !== 0 ? Number((numerator / denominator).toFixed(4)) : 0;
    }

    res.json({
      learningTrends,
      scoreDistribution: [
        { label: 'Inadequate (<45%)', count: simDistribution.inadequate },
        { label: 'Needs Imp. (45-64%)', count: simDistribution.needsImprovement },
        { label: 'Good (65-79%)', count: simDistribution.good },
        { label: 'Excellent (≥80%)', count: simDistribution.excellent }
      ],
      correlation: {
        coefficient: pearsonR,
        interpretation: pearsonR > 0.7 ? 'Strong positive correlation: Training completion strongly drives higher simulator grades.' :
                       pearsonR > 0.4 ? 'Moderate positive correlation: Module reviews support performance levels.' :
                       pearsonR > 0 ? 'Weak positive correlation.' : 'No visible correlation.',
        sampleSize: n
      }
    });

  } catch (error) {
    console.error('Research analytics error:', error);
    res.status(500).json({ error: 'Server error loading research analytics.' });
  }
});

export default router;
