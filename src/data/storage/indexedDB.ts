const DB_NAME = 'twenty-five-percent'
const DB_VERSION = 1

export type StoreName = 'jobs' | 'shifts' | 'owed_items' | 'meta'

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result)

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result
      if (!db.objectStoreNames.contains('jobs')) {
        db.createObjectStore('jobs', { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains('shifts')) {
        const shifts = db.createObjectStore('shifts', { keyPath: 'id' })
        shifts.createIndex('job_id', 'job_id', { unique: false })
        shifts.createIndex('date', 'date', { unique: false })
      }
      if (!db.objectStoreNames.contains('owed_items')) {
        const owed = db.createObjectStore('owed_items', { keyPath: 'id' })
        owed.createIndex('job_id', 'job_id', { unique: false })
      }
      if (!db.objectStoreNames.contains('meta')) {
        db.createObjectStore('meta', { keyPath: 'key' })
      }
    }
  })
}

export async function idbGetAll<T>(storeName: StoreName): Promise<T[]> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly')
    const store = tx.objectStore(storeName)
    const request = store.getAll()
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result as T[])
    tx.oncomplete = () => db.close()
  })
}

export async function idbGet<T>(storeName: StoreName, id: string): Promise<T | undefined> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly')
    const store = tx.objectStore(storeName)
    const request = store.get(id)
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result as T | undefined)
    tx.oncomplete = () => db.close()
  })
}

export async function idbPut<T extends { id: string }>(
  storeName: StoreName,
  item: T,
): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite')
    const store = tx.objectStore(storeName)
    const request = store.put(item)
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve()
    tx.oncomplete = () => db.close()
  })
}

export async function idbDelete(storeName: StoreName, id: string): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite')
    const store = tx.objectStore(storeName)
    const request = store.delete(id)
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve()
    tx.oncomplete = () => db.close()
  })
}

export async function idbGetMeta<T>(key: string): Promise<T | undefined> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('meta', 'readonly')
    const store = tx.objectStore('meta')
    const request = store.get(key)
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const row = request.result as { key: string; value: T } | undefined
      resolve(row?.value)
    }
    tx.oncomplete = () => db.close()
  })
}

export async function idbSetMeta<T>(key: string, value: T): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('meta', 'readwrite')
    const store = tx.objectStore('meta')
    const request = store.put({ key, value })
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve()
    tx.oncomplete = () => db.close()
  })
}
