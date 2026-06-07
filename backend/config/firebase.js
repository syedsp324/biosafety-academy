import admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let db;
let auth;
let isFirebase = false;

// Helper to check for service account key or env variables
const serviceAccountPath = path.join(__dirname, 'serviceAccountKey.json');
const hasServiceAccount = fs.existsSync(serviceAccountPath);
const hasEnvConfig = process.env.FIREBASE_PROJECT_ID && 
                     process.env.FIREBASE_CLIENT_EMAIL && 
                     process.env.FIREBASE_PRIVATE_KEY;

if (hasServiceAccount || hasEnvConfig) {
  try {
    let credential;
    if (hasServiceAccount) {
      const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
      credential = admin.credential.cert(serviceAccount);
    } else {
      credential = admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      });
    }

    admin.initializeApp({ credential });
    db = admin.firestore();
    auth = admin.auth();
    isFirebase = true;
    console.log('🔥 Production Firebase Admin initialized successfully.');
  } catch (error) {
    console.error('❌ Failed to initialize real Firebase Admin:', error.message);
    console.log('⚠️ Falling back to Mock JSON database.');
  }
} else {
  console.log('ℹ️ Firebase credentials not found. Booting in Demo Mode (Mock DB).');
}

// ── MOCK FIRESTORE & AUTH CLIENT IMPLEMENTATION ──
if (!isFirebase) {
  const dbPath = path.join(__dirname, '../mock_db.json');

  const readMockDb = () => {
    try {
      if (!fs.existsSync(dbPath)) {
        fs.writeFileSync(dbPath, JSON.stringify({ users: [], quizAttempts: [], simulatorAttempts: [], classifications: [], certificates: [] }, null, 2));
      }
      return JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    } catch (e) {
      console.error('Error reading mock_db.json, using empty DB structure', e);
      return { users: [], quizAttempts: [], simulatorAttempts: [], classifications: [], certificates: [] };
    }
  };

  const writeMockDb = (data) => {
    try {
      fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
    } catch (e) {
      console.error('Error writing mock_db.json', e);
    }
  };

  // Document Reference class
  class MockDocumentReference {
    constructor(collectionName, docId) {
      this.collectionName = collectionName;
      this.id = docId;
    }

    async get() {
      const data = readMockDb();
      const list = data[this.collectionName] || [];
      const record = list.find(item => item.uid === this.id || item.id === this.id);
      
      return {
        exists: !!record,
        id: this.id,
        data: () => record ? { ...record } : undefined
      };
    }

    async set(newData, options = {}) {
      const data = readMockDb();
      if (!data[this.collectionName]) data[this.collectionName] = [];
      const list = data[this.collectionName];
      
      const idx = list.findIndex(item => item.uid === this.id || item.id === this.id);
      let existing = idx >= 0 ? list[idx] : {};
      
      let merged;
      if (options.merge) {
        merged = { ...existing, ...newData };
      } else {
        merged = { ...newData };
      }

      // Ensure key is preserved
      if (this.collectionName === 'users' || this.collectionName === 'certificates') {
        merged.uid = this.id;
      } else {
        merged.id = this.id;
      }

      if (idx >= 0) {
        list[idx] = merged;
      } else {
        list.push(merged);
      }

      writeMockDb(data);
      return merged;
    }

    async update(newData) {
      return this.set(newData, { merge: true });
    }

    async delete() {
      const data = readMockDb();
      const list = data[this.collectionName] || [];
      data[this.collectionName] = list.filter(item => item.uid !== this.id && item.id !== this.id);
      writeMockDb(data);
      return { success: true };
    }
  }

  // Collection Reference class
  class MockCollectionReference {
    constructor(collectionName) {
      this.collectionName = collectionName;
    }

    doc(docId) {
      // Auto-generate ID if none provided
      const finalId = docId || Math.random().toString(36).substring(2, 11).toUpperCase();
      return new MockDocumentReference(this.collectionName, finalId);
    }

    async add(newData) {
      const autoId = Math.random().toString(36).substring(2, 11).toUpperCase();
      const docRef = this.doc(autoId);
      await docRef.set({ id: autoId, ...newData });
      return { id: autoId };
    }

    async get() {
      const data = readMockDb();
      const list = data[this.collectionName] || [];
      
      return {
        docs: list.map(item => ({
          id: item.uid || item.id,
          data: () => ({ ...item })
        }))
      };
    }
  }

  db = {
    collection: (name) => new MockCollectionReference(name)
  };

  auth = {
    verifyIdToken: async (token) => {
      // In mock mode, the token is simply the user's Roll Number.
      // We check if a user with this roll number exists in the mock DB.
      const data = readMockDb();
      const user = data.users.find(u => u.rollNumber === token || u.uid === token);
      if (!user) {
        throw new Error('User not found / Invalid mock token');
      }
      return { uid: user.uid, rollNumber: user.rollNumber, email: `${user.rollNumber.toLowerCase()}@biosafety.edu` };
    }
  };
}

export { db, auth, isFirebase };
