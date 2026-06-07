import express from 'express';
import { searchPathogens, getPathogen } from '../config/pathogenStore.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// Get list of pathogens with search and filters (requires authentication)
router.get('/', requireAuth, (req, res) => {
  const { query, bsl, select_agent, bioterrorism_category, limit } = req.query;
  try {
    const results = searchPathogens({
      query,
      bsl,
      select_agent,
      bioterrorism_category,
      limit: limit ? parseInt(limit) : 20
    });
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: 'Failed to search pathogens: ' + error.message });
  }
});

// Get detailed pathogen info by scientific name (requires authentication)
router.get('/:name', requireAuth, (req, res) => {
  const { name } = req.params;
  try {
    const pathogen = getPathogen(name);
    if (!pathogen) {
      return res.status(404).json({ error: `Pathogen '${name}' not found.` });
    }
    res.json(pathogen);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch pathogen details: ' + error.message });
  }
});

export default router;
