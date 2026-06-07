import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { requireAuth } from '../middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const router = express.Router();
const protocolsPath = path.join(__dirname, '../../data/protocols.json');

let protocolsCached = null;

function loadProtocols() {
  if (protocolsCached) return protocolsCached;
  try {
    const raw = fs.readFileSync(protocolsPath, 'utf8');
    protocolsCached = JSON.parse(raw);
    return protocolsCached;
  } catch (error) {
    console.error('Failed to load protocols.json:', error.message);
    return [];
  }
}

// Get all protocols with optional filters (requires authentication)
router.get('/', requireAuth, (req, res) => {
  const { query, category, bsl } = req.query;
  try {
    let list = loadProtocols();
    
    if (query) {
      const q = query.toLowerCase();
      list = list.filter(p => 
        p.title.toLowerCase().includes(q) || 
        p.category.toLowerCase().includes(q) ||
        p.tags.some(t => t.toLowerCase().includes(q))
      );
    }
    
    if (category) {
      list = list.filter(p => p.category === category);
    }
    
    if (bsl) {
      const bslNum = parseInt(bsl);
      list = list.filter(p => p.bsl_levels.includes(bslNum));
    }
    
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve protocols: ' + error.message });
  }
});

// Get single protocol detail (requires authentication)
router.get('/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  try {
    const list = loadProtocols();
    const protocol = list.find(p => p.id === id);
    if (!protocol) {
      return res.status(404).json({ error: `Protocol '${id}' not found.` });
    }
    res.json(protocol);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve protocol details: ' + error.message });
  }
});

export default router;
