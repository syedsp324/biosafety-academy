import express from 'express';
import { db } from '../config/firebase.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// Fetch current user profile
router.get('/profile', requireAuth, async (req, res) => {
  const uid = req.user.uid;

  try {
    const userDoc = await db.collection('users').doc(uid).get();
    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User profile not found.' });
    }
    res.json(userDoc.data());
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ error: 'Server error fetching profile.' });
  }
});

// Update profile details
router.put('/profile', requireAuth, async (req, res) => {
  const uid = req.user.uid;
  const { name, department, semester } = req.body;

  try {
    const userRef = db.collection('users').doc(uid);
    const userDoc = await userRef.get();
    
    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User profile not found.' });
    }

    const updates = {};
    if (name) updates.name = name.trim();
    if (department) updates.department = department.trim();
    if (semester) updates.semester = semester.trim();

    await userRef.update(updates);
    
    const updatedDoc = await userRef.get();
    res.json(updatedDoc.data());
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ error: 'Server error updating profile.' });
  }
});

// Get leaderboard list
router.get('/leaderboard', async (req, res) => {
  try {
    const usersSnapshot = await db.collection('users').get();
    const leaderboard = [];
    
    usersSnapshot.docs.forEach(doc => {
      const data = doc.data();
      // Only include students on the leaderboard (non-admins)
      if (!data.isAdmin) {
        leaderboard.push({
          uid: data.uid,
          name: data.name,
          department: data.department,
          semester: data.semester,
          xp: data.xp || 0,
          scenariosCompleted: data.scenariosCompleted || 0,
          streak: data.streak || 0
        });
      }
    });

    // Sort descending by XP
    leaderboard.sort((a, b) => b.xp - a.xp);

    res.json(leaderboard.slice(0, 10)); // return top 10
  } catch (error) {
    console.error('Error loading leaderboard:', error);
    res.status(500).json({ error: 'Server error loading leaderboard.' });
  }
});

// Add XP to user profile (e.g. for peer reviews)
router.post('/add-xp', requireAuth, async (req, res) => {
  const uid = req.user.uid;
  const { amount, reason } = req.body;

  if (!amount || amount <= 0) {
    return res.status(400).json({ error: 'Invalid XP amount.' });
  }

  try {
    const userRef = db.collection('users').doc(uid);
    const userDoc = await userRef.get();
    
    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User profile not found.' });
    }

    const userData = userDoc.data();
    const updatedXp = (userData.xp || 0) + amount;

    await userRef.update({ xp: updatedXp });

    console.log(`✨ Awarded +${amount} XP to ${userData.name} for: ${reason || 'Activity'}`);
    
    res.json({ 
      success: true, 
      xp: updatedXp,
      message: `Successfully awarded +${amount} XP.` 
    });
  } catch (error) {
    console.error('Error adding XP:', error);
    res.status(500).json({ error: 'Server error updating XP.' });
  }
});

export default router;
