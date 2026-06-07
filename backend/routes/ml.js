import express from 'express';
import fetch from 'node-fetch';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();
const ML_SERVICE = process.env.ML_SERVICE_URL || 'http://localhost:8088';

async function proxyML(endpoint, body, res) {
  try {
    const r = await fetch(`${ML_SERVICE}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      timeout: 10000
    });
    
    if (!r.ok) {
      const errText = await r.text();
      return res.status(r.status).json({ error: `ML Service Error: ${errText}` });
    }
    
    const data = await r.json();
    res.json(data);
  } catch (err) {
    console.error(`ML Proxy to ${endpoint} failed:`, err.message);
    res.status(503).json({ error: 'ML service unavailable', fallback: true });
  }
}

router.post('/classify', requireAuth, (req, res) => proxyML('/predict/bsl', req.body, res));
router.post('/score-response', requireAuth, (req, res) => proxyML('/predict/response', req.body, res));
router.post('/cert-probability', requireAuth, (req, res) => proxyML('/predict/certification', req.body, res));

router.get('/model-stats', requireAuth, async (req, res) => {
  try {
    const r = await fetch(`${ML_SERVICE}/model/stats`);
    const data = await r.json();
    res.json(data);
  } catch (err) {
    res.status(503).json({ error: 'ML service stats unavailable' });
  }
});

export default router;
