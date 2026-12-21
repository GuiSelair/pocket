export const IMAGE_TTL_MS = 24 * 60 * 60 * 1000;

const DB_NAME = 'pocket-image-session';
const STORE_NAME = 'session';
const SESSION_KEY = 'active';

export interface StoredImage {
  name: string;
  type: string;
  size: number;
  blob: Blob;
}

interface PersistedImage {
  name: string;
  type: string;
  size: number;
  bytes: ArrayBuffer;
}

export interface ImageSession {
  savedAt: number;
  original: StoredImage;
  current: StoredImage;
  isCurrentOriginal: boolean;
}

interface PersistedSession {
  savedAt: number;
  original: PersistedImage;
  current: PersistedImage;
  isCurrentOriginal: boolean;
}

async function toPersistedImage(
  file: Blob,
  name: string,
): Promise<PersistedImage> {
  return {
    name,
    type: file.type,
    size: file.size,
    bytes: await file.arrayBuffer(),
  };
}

function fromPersistedImage(image: PersistedImage): StoredImage {
  return {
    name: image.name,
    type: image.type,
    size: image.size,
    blob: new Blob([image.bytes], { type: image.type }),
  };
}

function fromPersistedSession(session: PersistedSession): ImageSession {
  return {
    savedAt: session.savedAt,
    original: fromPersistedImage(session.original),
    current: fromPersistedImage(session.current),
    isCurrentOriginal: session.isCurrentOriginal,
  };
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function withStore<T>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T> | void,
): Promise<T | undefined> {
  const database = await openDatabase();
  try {
    const transaction = database.transaction(STORE_NAME, mode);
    const store = transaction.objectStore(STORE_NAME);
    const request = run(store);
    const result = request ? await requestToPromise(request) : undefined;
    await new Promise<void>((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
    return result;
  } finally {
    database.close();
  }
}

async function readSession(): Promise<PersistedSession | null> {
  const session = await withStore('readonly', (store) =>
    store.get(SESSION_KEY),
  );
  return (session as PersistedSession | undefined) ?? null;
}

async function writeSession(session: PersistedSession): Promise<void> {
  await withStore('readwrite', (store) => store.put(session, SESSION_KEY));
}

export async function clearImageStore(): Promise<void> {
  await withStore('readwrite', (store) => store.delete(SESSION_KEY));
}

export async function loadImageSession(): Promise<ImageSession | null> {
  const session = await readSession();
  if (!session) return null;

  if (Date.now() - session.savedAt > IMAGE_TTL_MS) {
    await clearImageStore();
    return null;
  }

  return fromPersistedSession(session);
}

export async function saveOriginalImage(file: File): Promise<ImageSession> {
  const stored = await toPersistedImage(file, file.name);
  const session: PersistedSession = {
    savedAt: Date.now(),
    original: stored,
    current: stored,
    isCurrentOriginal: true,
  };
  await writeSession(session);
  return fromPersistedSession(session);
}

export async function acceptCurrentImage(
  file: Blob,
  name?: string,
): Promise<ImageSession> {
  const persisted = await readSession();
  if (!persisted) {
    throw new Error('No image session to update.');
  }

  const next: PersistedSession = {
    ...persisted,
    savedAt: Date.now(),
    current: await toPersistedImage(file, name ?? persisted.original.name),
    isCurrentOriginal: false,
  };
  await writeSession(next);
  return fromPersistedSession(next);
}

export async function revertToOriginalImage(): Promise<ImageSession> {
  const persisted = await readSession();
  if (!persisted) {
    throw new Error('No image session to restore.');
  }

  const next: PersistedSession = {
    ...persisted,
    savedAt: Date.now(),
    current: persisted.original,
    isCurrentOriginal: true,
  };
  await writeSession(next);
  return fromPersistedSession(next);
}
