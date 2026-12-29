import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';
import type { ProductListing, SavedComparison } from '../types';

const keyFor = (uid: string, kind: string) => `choicelens_${kind}_${uid}`;

function readLocal<T>(uid: string, kind: string): T[] {
  try {
    const raw = localStorage.getItem(keyFor(uid, kind));
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function writeLocal<T>(uid: string, kind: string, items: T[]) {
  try {
    localStorage.setItem(keyFor(uid, kind), JSON.stringify(items));
  } catch {
    // ignore quota errors
  }
}

// Saved Comparisons
export async function listSavedComparisons(uid: string): Promise<SavedComparison[]> {
  if (isFirebaseConfigured && db) {
    try {
      const q = query(
        collection(db, 'users', uid, 'savedComparisons'),
        orderBy('updatedAt', 'desc')
      );
      const snap = await getDocs(q);
      const items = snap.docs.map((d) => d.data() as SavedComparison);
      writeLocal(uid, 'saved_comparisons', items);
      return items;
    } catch (err) {
      console.warn('Firestore savedComparisons read failed:', err);
    }
  }
  return readLocal<SavedComparison>(uid, 'saved_comparisons').sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt)
  );
}

export async function saveComparisonRecord(
  uid: string,
  record: SavedComparison
): Promise<SavedComparison> {
  const existing = readLocal<SavedComparison>(uid, 'saved_comparisons').filter(
    (c) => c.id !== record.id
  );
  const next = [record, ...existing];
  writeLocal(uid, 'saved_comparisons', next);

  if (isFirebaseConfigured && db) {
    await setDoc(doc(db, 'users', uid, 'savedComparisons', record.id), record);
  }
  return record;
}

export async function deleteComparisonRecord(uid: string, id: string): Promise<void> {
  const next = readLocal<SavedComparison>(uid, 'saved_comparisons').filter(
    (c) => c.id !== id
  );
  writeLocal(uid, 'saved_comparisons', next);

  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, 'users', uid, 'savedComparisons', id));
  }
}

// Recently Viewed
export async function listRecentlyViewed(uid: string): Promise<ProductListing[]> {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDocs(collection(db, 'users', uid, 'recentlyViewed'));
      const items = snap.docs.map((d) => d.data() as ProductListing);
      if (items.length > 0) {
        const sorted = items.sort((a, b) => b.lastUpdated.localeCompare(a.lastUpdated)).slice(0, 10);
        writeLocal(uid, 'recently_viewed', sorted);
        return sorted;
      }
    } catch {
      // fall through
    }
  }
  return readLocal<ProductListing>(uid, 'recently_viewed');
}

export async function recordRecentlyViewed(
  uid: string,
  item: ProductListing
): Promise<ProductListing[]> {
  const stamped = { ...item, lastUpdated: new Date().toISOString() };
  const existing = readLocal<ProductListing>(uid, 'recently_viewed').filter(
    (p) => p.id !== item.id
  );
  const next = [stamped, ...existing].slice(0, 10);
  writeLocal(uid, 'recently_viewed', next);

  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, 'users', uid, 'recentlyViewed', item.id), stamped);
    } catch {
      // non-fatal
    }
  }
  return next;
}

// Recently Compared
export async function listRecentlyCompared(uid: string): Promise<ProductListing[]> {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDocs(collection(db, 'users', uid, 'recentlyCompared'));
      const items = snap.docs.map((d) => d.data() as ProductListing);
      if (items.length > 0) {
        const sorted = items.sort((a, b) => b.lastUpdated.localeCompare(a.lastUpdated)).slice(0, 10);
        writeLocal(uid, 'recently_compared', sorted);
        return sorted;
      }
    } catch {
      // fall through
    }
  }
  return readLocal<ProductListing>(uid, 'recently_compared');
}

export async function recordRecentlyCompared(
  uid: string,
  items: ProductListing[]
): Promise<ProductListing[]> {
  const now = new Date().toISOString();
  const existing = readLocal<ProductListing>(uid, 'recently_compared');
  const ids = new Set(items.map((i) => i.id));
  const merged = [
    ...items.map((i) => ({ ...i, lastUpdated: now })),
    ...existing.filter((e) => !ids.has(e.id)),
  ].slice(0, 10);
  writeLocal(uid, 'recently_compared', merged);

  if (isFirebaseConfigured && db) {
    const firestore = db;
    try {
      await Promise.all(
        items.slice(0, 4).map((i) =>
          setDoc(doc(firestore, 'users', uid, 'recentlyCompared', i.id), {
            ...i,
            lastUpdated: now,
          })
        )
      );
    } catch {
      // non-fatal
    }
  }
  return merged;
}
