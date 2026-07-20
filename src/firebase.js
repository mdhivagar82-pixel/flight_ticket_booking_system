import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC2QpFlxgcZPm9xkd-ARzMn6ABmEzU_Zbs",
  authDomain: "sample-67c1a.firebaseapp.com",
  projectId: "sample-67c1a",
  storageBucket: "sample-67c1a.firebasestorage.app",
  messagingSenderId: "835219128291",
  appId: "1:835219128291:web:271c3fe947df2a4d81ead6",
  measurementId: "G-MJ7L5W5G4Y"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
