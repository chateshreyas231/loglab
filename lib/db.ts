import { db as firestore } from './firebase';
import { v4 as uuidv4 } from 'uuid';

export type Thread = {
    id: string;
    userId?: string | null;
    stack: string;
    error: string;
    // Aliases/Compatibility
    error_log?: string;
    title: string;
    summary: string;
    context: string;
    solution?: string;
    timestamp: string; // ISO string
    tags: string[];
    status?: string;
    analysis?: any;
    related_threads?: string[];
    enhanced_solution?: string;
    createdAt?: any;
    source?: string;
};

// Alias for compatibility
export type ErrorLog = Thread;

const COLLECTION = 'threads';

// Helper to convert Firestore doc to Thread
const docToThread = (doc: FirebaseFirestore.QueryDocumentSnapshot): Thread => {
    const data = doc.data();
    return {
        id: doc.id,
        userId: data.userId || null,
        stack: data.stack || '',
        error: data.error || '',
        error_log: data.error || '', // Alias
        title: data.title || '',
        summary: data.summary || '',
        context: data.context || '',
        solution: data.solution || '',
        timestamp: data.createdAt ? (data.createdAt.toDate ? data.createdAt.toDate().toISOString() : new Date(data.createdAt).toISOString()) : new Date().toISOString(),
        tags: data.tags || [],
        status: data.status || 'pending',
        analysis: data.analysis || null,
        related_threads: data.related_threads || [],
        enhanced_solution: data.enhanced_solution || '',
        source: data.source || 'web'
    };
};

export const getThreads = async (filter?: { stack?: string; search?: string }): Promise<Thread[]> => {
    let query: FirebaseFirestore.Query = firestore.collection(COLLECTION).orderBy('createdAt', 'desc');

    if (filter?.stack) {
        // Firestore simple equality filter
        query = query.where('stack', '==', filter.stack);
    }

    const snapshot = await query.get();
    let threads = snapshot.docs.map(docToThread);

    // In-memory search filter (since Firestore lacks full-text search)
    if (filter?.search) {
        const search = filter.search.toLowerCase();
        threads = threads.filter(t =>
            t.error.toLowerCase().includes(search) ||
            t.title.toLowerCase().includes(search) ||
            (t.solution && t.solution.toLowerCase().includes(search)) ||
            t.context.toLowerCase().includes(search)
        );
    }

    return threads;
};

export const getThreadById = async (id: string): Promise<Thread | null> => {
    const doc = await firestore.collection(COLLECTION).doc(id).get();
    if (!doc.exists) return null;
    // @ts-ignore
    return docToThread(doc);
};

export const updateThread = async (id: string, data: Partial<Thread>) => {
    // Clean undefined fields
    const updateData = JSON.parse(JSON.stringify(data));
    await firestore.collection(COLLECTION).doc(id).update(updateData);
};

export const createThread = async (data: Omit<Thread, 'id' | 'timestamp' | 'createdAt'>) => {
    const threadId = uuidv4();
    const now = new Date();
    const newThread = {
        ...data,
        id: threadId,
        createdAt: now,
        timestamp: now.toISOString(), // useful for redundant store
        status: 'pending'
    };

    await firestore.collection(COLLECTION).doc(threadId).set(newThread);
    return { ...newThread, timestamp: now.toISOString() } as Thread;
};

// Compatibility Object
export const db = {
    getErrors: getThreads,
    getErrorById: getThreadById,
    logError: createThread
};
