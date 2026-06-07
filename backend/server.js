import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer } from 'ws';

// Load environment variables
dotenv.config();

// Route imports
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import quizRoutes from './routes/quiz.js';
import simulatorRoutes from './routes/simulator.js';
import classifierRoutes from './routes/classifier.js';
import certificateRoutes from './routes/certificates.js';
import adminRoutes from './routes/admin.js';
import pathogensRoutes from './routes/pathogens.js';
import mlRoutes from './routes/ml.js';
import eventsRoutes from './routes/events.js';
import protocolsRoutes from './routes/protocols.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware configurations
app.use(cors({
  origin: '*', // Allow all origins for dev simplicity
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Logger middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// API Routes mounting
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/simulator', simulatorRoutes);
app.use('/api/classifier', classifierRoutes);
app.use('/api/certificates', certificateRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/pathogens', pathogensRoutes);
app.use('/api/ml', mlRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/protocols', protocolsRoutes);

// Health Check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV || 'development'
  });
});

// Serve frontend build in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
  });
} else {
  app.get('/', (req, res) => {
    res.send(`
      <div style="font-family: system-ui, -apple-system, sans-serif; padding: 3rem 2rem; max-width: 600px; margin: 4rem auto; text-align: center; color: #1e293b; border: 1px solid #e2e8f0; border-radius: 12px; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.05);">
        <div style="font-size: 3rem; margin-bottom: 1rem;">🛡️</div>
        <h1 style="color: #047857; margin-bottom: 0.5rem; font-size: 1.75rem;">BioSafe Academy API Server</h1>
        <p style="font-size: 1rem; line-height: 1.6; color: #64748b; margin-bottom: 2rem;">
          The backend API gateway is running in development mode on port <strong>5000</strong>.
        </p>
        <div style="background-color: #f8fafc; border: 1px solid #f1f5f9; padding: 1.5rem; border-radius: 8px; margin-bottom: 2rem; text-align: left;">
          <h4 style="margin: 0 0 0.5rem 0; color: #334155; font-size: 0.875rem; text-transform: uppercase; letter-spacing: 0.05em;">Quick Guide</h4>
          <p style="margin: 0; font-size: 0.875rem; color: #475569; line-height: 1.5;">
            The interactive React user interface is hosted separately on the Vite dev server. Open the link below to access the platform.
          </p>
        </div>
        <a href="http://localhost:5173" style="display: inline-block; background-color: #059669; color: white; padding: 0.75rem 1.5rem; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 0.875rem; box-shadow: 0 2px 4px 0 rgba(0,0,0,0.06); transition: opacity 0.15s;">
          🚀 Open Frontend App (Port 5173)
        </a>
      </div>
    `);
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'Internal server error: ' + err.message });
});

// Start Server
const server = app.listen(PORT, () => {
  console.log(`🚀 BioSafe Academy backend listening on port ${PORT}`);
});

// Initialize WebSocket Server
const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
  console.log('🔌 WebSocket client connected');
  
  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      // Echo back or handle messages if needed
      ws.send(JSON.stringify({ type: 'ack', message: 'Message received successfully' }));
    } catch (e) {
      ws.send(JSON.stringify({ type: 'error', error: 'Invalid JSON' }));
    }
  });

  ws.on('close', () => {
    console.log('🔌 WebSocket client disconnected');
  });
});

// Broadcast helper for WebSockets
export function broadcastWS(type, data) {
  const payload = JSON.stringify({ type, data });
  wss.clients.forEach((client) => {
    if (client.readyState === 1) { // OPEN
      client.send(payload);
    }
  });
}
