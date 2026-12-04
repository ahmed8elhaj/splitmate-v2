const databaseName = 'splitmate-receipts-v1';

/** Open the local receipt database. */
export function openReceiptDatabase() {
  return new Promise((resolve,reject)=>{
    const request = indexedDB.open(databaseName,1);
    request.onupgradeneeded = ()=>request.result.createObjectStore('receipts');
    request.onsuccess = ()=>resolve(request.result);
    request.onerror = ()=>reject(request.error);
  });
}
