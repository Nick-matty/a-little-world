import type { GiftContent } from '../types/gift'

const DB_NAME = 'a-little-world'
const DB_VERSION = 1
const GIFTS = 'gifts'
const DRAFTS = 'drafts'

export interface StoredGift {
  slug: string
  content: GiftContent
  /** Format: "salt:sha256(salt:password)" or null when not protected. */
  passwordHash: string | null
  editTokenHash: string
  createdAt: string
  updatedAt: string
}

interface DraftRecord {
  id: 'current'
  content: GiftContent
  updatedAt: string
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('This browser does not support local saving.'))
      return
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(GIFTS)) db.createObjectStore(GIFTS, { keyPath: 'slug' })
      if (!db.objectStoreNames.contains(DRAFTS)) db.createObjectStore(DRAFTS, { keyPath: 'id' })
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Could not open local storage.'))
    request.onblocked = () => reject(new Error('Local storage is busy. Please close other tabs and try again.'))
  })
}

function done(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error ?? new Error('Could not save to this browser.'))
    tx.onabort = () => reject(tx.error ?? new Error('The save was cancelled because the browser ran out of space.'))
  })
}

async function getRecord<T>(store: string, key: string): Promise<T | undefined> {
  const db = await openDb()
  try {
    return await new Promise<T | undefined>((resolve, reject) => {
      const tx = db.transaction(store, 'readonly')
      const request = tx.objectStore(store).get(key)
      request.onsuccess = () => resolve(request.result as T | undefined)
      request.onerror = () => reject(request.error ?? new Error('Could not read from this browser.'))
    })
  } finally {
    db.close()
  }
}

async function putRecord<T>(store: string, value: T): Promise<void> {
  const db = await openDb()
  try {
    const tx = db.transaction(store, 'readwrite')
    tx.objectStore(store).put(value)
    await done(tx)
  } finally {
    db.close()
  }
}

async function deleteRecord(store: string, key: string): Promise<void> {
  const db = await openDb()
  try {
    const tx = db.transaction(store, 'readwrite')
    tx.objectStore(store).delete(key)
    await done(tx)
  } finally {
    db.close()
  }
}

export function getLocalGift(slug: string): Promise<StoredGift | undefined> {
  return getRecord<StoredGift>(GIFTS, slug)
}

export function putLocalGift(gift: StoredGift): Promise<void> {
  return putRecord(GIFTS, gift)
}

export async function loadDraft(): Promise<GiftContent | null> {
  const record = await getRecord<DraftRecord>(DRAFTS, 'current')
  return record?.content ?? null
}

export async function saveDraft(content: GiftContent): Promise<void> {
  const record: DraftRecord = {
    id: 'current',
    content: structuredClone(content),
    updatedAt: new Date().toISOString(),
  }
  await putRecord(DRAFTS, record)
}

export function clearDraft(): Promise<void> {
  return deleteRecord(DRAFTS, 'current')
}
