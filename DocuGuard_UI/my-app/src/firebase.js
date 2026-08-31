import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'AIzaSyBr03vcSW_SOslRTWaPZwprPShmCHgZTZ0',
  authDomain: 'michellfinel.firebaseapp.com',
  projectId: 'michellfinel',
  storageBucket: 'michellfinel.firebasestorage.app',
  messagingSenderId: '1027321513904',
  appId: '1:1027321513904:web:e31c9dcc7328883b44b875'
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
