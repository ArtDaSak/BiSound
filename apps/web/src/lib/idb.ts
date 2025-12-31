type StoreName = 'tracks';

type TrackRecord = {
  id: string;
  title: string;
  mimeType: string;
  createdAt: number;
  blob: Blob;
};

const dbName = 'bisoundDb';
const dbVersion = 1;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(dbName, dbVersion);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('tracks')) {
        const store = db.createObjectStore('tracks', { keyPath: 'id' });
        store.createIndex('createdAt', 'createdAt');
        store.createIndex('title', 'title');
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function putTrack(record: TrackRecord): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction('tracks', 'readwrite');
    tx.objectStore('tracks').put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export async function getAllTracks(): Promise<TrackRecord[]> {
  const db = await openDb();
  const records = await new Promise<TrackRecord[]>((resolve, reject) => {
    const tx = db.transaction('tracks', 'readonly');
    const request = tx.objectStore('tracks').getAll();
    request.onsuccess = () => resolve(request.result as TrackRecord[]);
    request.onerror = () => reject(request.error);
  });
  db.close();
  return records.sort((a, b) => b.createdAt - a.createdAt);
}

export async function getTrackById(id: string): Promise<TrackRecord | undefined> {
  const db = await openDb();
  const record = await new Promise<TrackRecord | undefined>((resolve, reject) => {
    const tx = db.transaction('tracks', 'readonly');
    const request = tx.objectStore('tracks').get(id);
    request.onsuccess = () => resolve(request.result as TrackRecord | undefined);
    request.onerror = () => reject(request.error);
  });
  db.close();
  return record;
}
