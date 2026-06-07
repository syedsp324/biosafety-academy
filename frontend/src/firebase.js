import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const useFirebase = import.meta.env.VITE_USE_FIREBASE === 'true';

let firebaseApp = null;
let firebaseAuth = null;
let firebaseDb = null;

if (useFirebase) {
  const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID
  };

  try {
    firebaseApp = initializeApp(firebaseConfig);
    firebaseAuth = getAuth(firebaseApp);
    firebaseDb = getFirestore(firebaseApp);
    console.log('🔥 Firebase client SDK initialized successfully.');
  } catch (error) {
    console.error('❌ Failed to initialize client Firebase:', error.message);
  }
} else {
  console.log('ℹ️ Client running in Demo Mode. Firebase services bypassed.');
}

export { firebaseApp, firebaseAuth, firebaseDb, useFirebase };
