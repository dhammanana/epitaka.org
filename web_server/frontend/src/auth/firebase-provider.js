/** Google / Facebook sign-in with Firebase (the website's first accounts). */
import { initializeApp } from 'firebase/app';
import {
  getAuth, onAuthStateChanged, signInWithPopup, signOut, GoogleAuthProvider, FacebookAuthProvider,
} from 'firebase/auth';

const fb = getAuth(initializeApp(window.FIREBASE_CONFIG));

export const providers = ['google', 'facebook'];
export const onUser = fn => onAuthStateChanged(fb, u => fn(u && {
  id: u.uid, name: u.displayName || '', email: u.email || '', photo: u.photoURL || '',
}));
export const token = async () => (fb.currentUser ? fb.currentUser.getIdToken() : null);
export const signIn = name =>
  signInWithPopup(fb, name === 'facebook' ? new FacebookAuthProvider() : new GoogleAuthProvider());
export const leave = () => signOut(fb);
