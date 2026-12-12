import { initializeApp } from "firebase/app";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from "firebase/firestore";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import { getStorage } from "firebase/storage";
import AsyncStorage from "@react-native-async-storage/async-storage";

const firebaseConfig = {
  apiKey: "AIzaSyBAgsnkPulPZvUAe0bpq4moNZlsy5kXQ8o",
  authDomain: "vetlink-mobile.firebaseapp.com",
  projectId: "vetlink-mobile",
  storageBucket: "vetlink-mobile.firebasestorage.app",
  messagingSenderId: "983290175793",
  appId: "1:983290175793:android:791bb87a91b14445039010"
};

const app = initializeApp(firebaseConfig);

// 1. Firestore Persistence (Kugira ngo app ikore offline)
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
});

// 2. Auth Persistence (Kugira ngo user agume arimo - Fixes the warning)
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

export const storage = getStorage(app);
export default app;
