import { openDB, IDBPDatabase } from 'idb';

const DB_NAME = 'aatu-health-db';
const DB_VERSION = 2;

interface HealthDB {
  complaints: {
    key: string;
    value: any;
  };
  drugRequests: {
    key: string;
    value: any;
  };
  syncQueue: {
    key: string;
    value: {
      id: string;
      type: 'complaint' | 'drugRequest';
      data: any;
      timestamp: number;
    };
  };
}

let dbPromise: Promise<IDBPDatabase<HealthDB>> | null = null;

export const getDB = () => {
  if (!dbPromise) {
    dbPromise = openDB<HealthDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('complaints')) {
          db.createObjectStore('complaints', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('drugRequests')) {
          db.createObjectStore('drugRequests', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('syncQueue')) {
          db.createObjectStore('syncQueue', { keyPath: 'id' });
        }
      },
    });
  }
  return dbPromise;
};

export const addToSyncQueue = async (type: 'complaint' | 'drugRequest', data: any) => {
  const db = await getDB();
  const id = crypto.randomUUID();
  await db.add('syncQueue', {
    id,
    type,
    data,
    timestamp: Date.now(),
  });
  return id;
};

export const getSyncQueue = async () => {
  const db = await getDB();
  return db.getAll('syncQueue');
};

export const removeFromSyncQueue = async (id: string) => {
  const db = await getDB();
  await db.delete('syncQueue', id);
};

export const saveComplaints = async (complaints: any[]) => {
  const db = await getDB();
  const tx = db.transaction('complaints', 'readwrite');
  const store = tx.objectStore('complaints');
  // Clear old data to represent the latest fetched state for this user
  // Note: This is a simple approach. In a more complex app, we might sync differently.
  await store.clear();
  for (const c of complaints) {
    // Firestore Timestamps don't serialize well to IndexedDB if they contain methods
    // Convert to ISO string or just store the date representation
    const serializable = {
      ...c,
      createdAt: c.createdAt?.toDate ? c.createdAt.toDate().toISOString() : c.createdAt
    };
    await store.put(serializable);
  }
  await tx.done;
};

export const getLocalComplaints = async () => {
  const db = await getDB();
  return db.getAll('complaints');
};

export const saveDrugRequests = async (requests: any[]) => {
  const db = await getDB();
  const tx = db.transaction('drugRequests', 'readwrite');
  const store = tx.objectStore('drugRequests');
  await store.clear();
  for (const r of requests) {
    const serializable = {
      ...r,
      createdAt: r.createdAt?.toDate ? r.createdAt.toDate().toISOString() : r.createdAt
    };
    await store.put(serializable);
  }
  await tx.done;
};

export const getLocalDrugRequests = async () => {
  const db = await getDB();
  return db.getAll('drugRequests');
};
