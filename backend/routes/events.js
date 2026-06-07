import express from 'express';

const router = express.Router();
const clients = new Set();

router.get('/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');
  
  res.write(': connected\n\n');
  clients.add(res);
  
  req.on('close', () => {
    clients.delete(res);
  });
});

export function broadcast(event, data) {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  clients.forEach(res => {
    try {
      res.write(payload);
    } catch (err) {
      clients.delete(res);
    }
  });
}

export default router;
