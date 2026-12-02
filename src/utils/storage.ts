import { AppSettings, PhotoAsset, PrintSheetItem, SavedCreation } from '../types/snapspace';

const DB_NAME = 'snapspace_local_db';
const DB_VERSION = 1;
const STORE_PHOTOS = 'photos';
const STORE_CREATIONS = 'creations';
const STORE_SHEET = 'print_sheet';
const SETTINGS_KEY = 'snapspace_settings_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  defaultTimer: 3,
  preferredFacing: 'user',
  mirrorFrontCamera: true,
  defaultDpi: 300,
  defaultLiveDuration: 3,
};

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_PHOTOS)) {
        db.createObjectStore(STORE_PHOTOS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_CREATIONS)) {
        db.createObjectStore(STORE_CREATIONS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_SHEET)) {
        db.createObjectStore(STORE_SHEET, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function getAllFromStore<T>(storeName: string): Promise<T[]> {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as T[]) || []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

async function putInStore<T>(storeName: string, item: T): Promise<boolean> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const req = store.put(item);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
    return true;
  } catch {
    return false;
  }
}

async function deleteFromStore(storeName: string, id: string): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore
  }
}

async function clearStore(storeName: string): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore
  }
}

export async function loadSavedPhotos(): Promise<PhotoAsset[]> {
  const items = await getAllFromStore<PhotoAsset>(STORE_PHOTOS);
  return items.sort((a, b) => b.createdAt - a.createdAt);
}

export async function savePhotoAsset(photo: PhotoAsset): Promise<boolean> {
  return putInStore(STORE_PHOTOS, photo);
}

export async function deletePhotoAsset(id: string): Promise<void> {
  await deleteFromStore(STORE_PHOTOS, id);
}

export async function loadCreations(): Promise<SavedCreation[]> {
  const items = await getAllFromStore<SavedCreation>(STORE_CREATIONS);
  return items.sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveCreation(creation: SavedCreation): Promise<boolean> {
  return putInStore(STORE_CREATIONS, creation);
}

export async function deleteCreation(id: string): Promise<void> {
  await deleteFromStore(STORE_CREATIONS, id);
}

export async function loadPrintSheetItems(): Promise<PrintSheetItem[]> {
  return getAllFromStore<PrintSheetItem>(STORE_SHEET);
}

export async function savePrintSheetItem(item: PrintSheetItem): Promise<boolean> {
  return putInStore(STORE_SHEET, item);
}

export async function deletePrintSheetItem(id: string): Promise<void> {
  await deleteFromStore(STORE_SHEET, id);
}

export async function clearAllLocalStorageData(): Promise<void> {
  await Promise.all([
    clearStore(STORE_PHOTOS),
    clearStore(STORE_CREATIONS),
    clearStore(STORE_SHEET),
  ]);
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore quota errors
  }
}

export async function estimateStorageUsage(): Promise<{
  usedMB: number;
  quotaMB: number;
  supported: boolean;
}> {
  try {
    if (navigator.storage && navigator.storage.estimate) {
      const est = await navigator.storage.estimate();
      return {
        usedMB: Number(((est.usage || 0) / (1024 * 1024)).toFixed(2)),
        quotaMB: Number(((est.quota || 0) / (1024 * 1024)).toFixed(0)),
        supported: true,
      };
    }
  } catch {
    // ignore
  }
  return { usedMB: 0, quotaMB: 0, supported: false };
}

const FAVORITES_KEY = 'snapspace_favorite_themes_v1';
const F1_ROSTER_KEY = 'snapspace_f1_rosters_v1';
const CUSTOM_ASSET_PHOTOS_KEY = 'snapspace_custom_asset_photos_v1';

export function loadFavoriteThemeIds(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveFavoriteThemeIds(ids: string[]): void {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
  } catch {
    // ignore
  }
}

export function loadF1Rosters<T>(fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(F1_ROSTER_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function saveF1Rosters<T>(rosters: T[]): void {
  try {
    localStorage.setItem(F1_ROSTER_KEY, JSON.stringify(rosters));
  } catch {
    // ignore
  }
}

export function loadCustomAssetPhotos(): Record<string, string> {
  try {
    const raw = localStorage.getItem(CUSTOM_ASSET_PHOTOS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveCustomAssetPhoto(key: string, dataUrl: string | null): Record<string, string> {
  const current = loadCustomAssetPhotos();
  if (dataUrl) {
    current[key] = dataUrl;
  } else {
    delete current[key];
  }
  try {
    localStorage.setItem(CUSTOM_ASSET_PHOTOS_KEY, JSON.stringify(current));
  } catch {
    // ignore quota
  }
  return current;
}

