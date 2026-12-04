import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyDlMJw0RD_HOWBsQX_J9ldvJ1bs3Xph6hs',
  authDomain: 'purple-haze-784f4.firebaseapp.com',
  projectId: 'purple-haze-784f4',
  storageBucket: 'purple-haze-784f4.firebasestorage.app',
  messagingSenderId: '835777209151',
  appId: '1:835777209151:web:cffa4db1ebbe74b3c5298a',
};

const app = initializeApp(firebaseConfig);
const secondaryApp = initializeApp(firebaseConfig, 'SecondaryStaffProvisioner');

export const auth = getAuth(app);
export const secondaryAuth = getAuth(secondaryApp);
export const db = getFirestore(app);