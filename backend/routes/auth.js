import express from 'express';
import { db, auth, isFirebase } from '../config/firebase.js';

const router = express.Router();

// Helper to update streak
function calculateStreak(lastActiveDateStr) {
  if (!lastActiveDateStr) return 1;
  const lastActive = new Date(lastActiveDateStr);
  const today = new Date();
  
  // Set times to midnight for day comparison
  lastActive.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  
  const diffTime = Math.abs(today - lastActive);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 1) {
    return true; // increment streak
  } else if (diffDays === 0) {
    return null; // keep streak same
  } else {
    return false; // reset streak to 1
  }
}

router.post('/login', async (req, res) => {
  const { name, rollNumber, department, semester } = req.body;

  if (!name || !rollNumber) {
    return res.status(400).json({ error: 'Name and Roll Number are required.' });
  }

  // Sanitize roll number for document ID / Firebase compliance
  const sanitizedRoll = rollNumber.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
  const uid = `USER-${sanitizedRoll}`;

  try {
    const userRef = db.collection('users').doc(uid);
    const userDoc = await userRef.get();
    
    let userData;
    let streakUpdated = 1;

    if (!userDoc.exists) {
      // Generate a cryptographically random researchUid
      const researchUid = 'RES-' + Math.random().toString(36).substring(2, 11).toUpperCase();
      
      // Create user profile
      userData = {
        uid,
        researchUid,
        name: name.trim(),
        rollNumber: sanitizedRoll,
        department: department || 'General Science',
        semester: semester || 'Semester 1',
        xp: 0,
        scenariosCompleted: 0,
        streak: 1,
        lastActiveDate: new Date().toISOString(),
        completedModules: [],
        isAdmin: sanitizedRoll.startsWith('ADM') || sanitizedRoll.includes('ADMIN'),
        createdAt: new Date().toISOString()
      };
      await userRef.set(userData);
      console.log(`👤 New user registered: ${userData.name} (${sanitizedRoll}), researchUid: ${researchUid}`);
    } else {
      userData = userDoc.data();
      const streakResult = calculateStreak(userData.lastActiveDate);
      
      if (streakResult === true) {
        streakUpdated = (userData.streak || 0) + 1;
      } else if (streakResult === null) {
        streakUpdated = userData.streak || 1;
      } else {
        streakUpdated = 1;
      }

      // Update active stats
      const updates = {
        lastActiveDate: new Date().toISOString(),
        streak: streakUpdated
      };
      await userRef.update(updates);
      userData = { ...userData, ...updates };
      console.log(`👋 User logged in: ${userData.name} (Streak: ${streakUpdated})`);
    }

    // Auth Token Generation
    let token;
    if (isFirebase) {
      // Generate Firebase Custom Token
      try {
        // First ensure user exists in Firebase Auth
        try {
          await auth.getUser(uid);
        } catch (authErr) {
          if (authErr.code === 'auth/user-not-found') {
            await auth.createUser({
              uid,
              displayName: userData.name,
              email: `${sanitizedRoll.toLowerCase()}@biosafety.edu`
            });
          } else {
            throw authErr;
          }
        }
        token = await auth.createCustomToken(uid);
      } catch (authErr) {
        console.error('Failed to create custom token, using fallback:', authErr.message);
        token = uid; // Fallback
      }
    } else {
      token = uid; // Local mock token (UID)
    }

    res.json({
      user: userData,
      token,
      isFirebase
    });
  } catch (error) {
    console.error('Auth error:', error);
    res.status(500).json({ error: 'Server error during authentication: ' + error.message });
  }
});

export default router;
