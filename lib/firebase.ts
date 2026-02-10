import "server-only";
import admin from 'firebase-admin';

if (!admin.apps.length) {
    try {
        if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
            const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
            admin.initializeApp({
                credential: admin.credential.cert(serviceAccount),
            });
            console.log("Firebase Admin initialized with service account key.");
        } else {
            admin.initializeApp({
                credential: admin.credential.applicationDefault(),
                projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
            });
            console.log("Firebase Admin initialized with application default credentials.");
        }
    } catch (error) {
        console.error("Firebase Admin initialization failed. If running locally, you might need to set GOOGLE_APPLICATION_CREDENTIALS or FIREBASE_SERVICE_ACCOUNT_KEY.", error);
    }
}

// Prevent crash during build/static generation if creds are missing
export const db = new Proxy({} as FirebaseFirestore.Firestore, {
    get: (_target, prop) => {
        if (!admin.apps.length) {
            console.warn("Firebase Admin not initialized. Firestore operations will fail.");
            return () => { throw new Error("Firebase Admin not initialized"); };
        }
        const firestore = admin.firestore();
        // @ts-ignore
        const value = firestore[prop];
        if (typeof value === 'function') {
            return value.bind(firestore);
        }
        return value;
    }
});
