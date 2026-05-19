import { SoundRecording } from "../types";

const DB_NAME = "TTS_VoiceRecorder_DB";
const STORE_NAME = "recordings";
const DB_VERSION = 1;

export function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
  });
}

export interface StoredRecording {
  id: string;
  title: string;
  source: "ai_tts" | "mic_recording";
  duration: number;
  timestamp: number;
  voiceName?: string;
  text?: string;
  transcription?: string;
  accent?: string;
  language?: string;
  pace?: string;
  coaching?: string;
  audioBlob: Blob;
}

export async function saveRecording(recording: StoredRecording): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.put(recording);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function getAllRecordings(): Promise<StoredRecording[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readonly");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onsuccess = () => {
      // Sort by newest timestamp first
      const data = request.result as StoredRecording[];
      data.sort((a, b) => b.timestamp - a.timestamp);
      resolve(data);
    };
    request.onerror = () => reject(request.error);
  });
}

export async function deleteRecording(id: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function updateRecordingDetails(
  id: string,
  updates: Partial<StoredRecording>
): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.get(id);

    request.onsuccess = () => {
      const data = request.result;
      if (data) {
        const updatedData = { ...data, ...updates };
        const updateRequest = store.put(updatedData);
        updateRequest.onsuccess = () => resolve();
        updateRequest.onerror = () => reject(updateRequest.error);
      } else {
        reject(new Error("Recording not found"));
      }
    };
    request.onerror = () => reject(request.error);
  });
}
