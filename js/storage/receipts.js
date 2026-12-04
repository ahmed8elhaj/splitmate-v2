const databaseName = 'splitmate-receipts-v1';

/** Open the local receipt database. */
export function openReceiptDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore('receipts');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveReceipt(id, file) {
  if (
    !file ||
    !['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(file.type) ||
    file.size > 5 * 1024 * 1024 ||
    !file.size
  )
    throw new Error('Choose a JPEG, PNG, WebP or PDF up to 5 MB.');
  const db = await openReceiptDatabase();
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction('receipts', 'readwrite');
      tx.objectStore('receipts').put({ blob: file, name: file.name, type: file.type }, id);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export async function getReceipt(id) {
  const db = await openReceiptDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const request = db.transaction('receipts', 'readonly').objectStore('receipts').get(id);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } finally {
    db.close();
  }
}

export async function deleteReceipt(id) {
  const db = await openReceiptDatabase();
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction('receipts', 'readwrite');
      tx.objectStore('receipts').delete(id);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}
