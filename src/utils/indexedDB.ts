import { 
  addTransactionDoc, 
  addDebtorDoc, 
  updateDebtorDoc, 
  addBuySellRecordDoc, 
  addAccountDoc,
  addBudgetDoc,
  addAlarmDoc,
  addChecklistDoc,
  addRentPaymentDoc,
  addUtilityBillDoc,
  addInventoryStockDoc
} from '../firebaseService';

export interface OfflineAction {
  id: string;
  userId: string;
  action: string;
  payload: any;
  timestamp: number;
}

const DB_NAME = 'DokanKhataOfflineDB';
const DB_VERSION = 1;
const QUEUE_STORE = 'offlineQueue';

// Initialize IndexedDB
export function initOfflineDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = (e) => {
      console.error('IndexedDB opening error:', e);
      reject(e);
    };

    request.onsuccess = (e) => {
      const db = (e.target as IDBOpenDBRequest).result;
      resolve(db);
    };

    request.onupgradeneeded = (e) => {
      const db = (e.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(QUEUE_STORE)) {
        db.createObjectStore(QUEUE_STORE, { keyPath: 'id' });
      }
    };
  });
}

// Save action to offline queue
export async function saveToOfflineQueue(userId: string, action: string, payload: any): Promise<void> {
  try {
    const db = await initOfflineDB();
    const tx = db.transaction(QUEUE_STORE, 'readwrite');
    const store = tx.objectStore(QUEUE_STORE);

    const offlineItem: OfflineAction = {
      id: `${action}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      action,
      payload,
      timestamp: Date.now()
    };

    store.put(offlineItem);
    console.log(`Saved action [${action}] to IndexedDB offline queue successfully!`);

    // Show a gentle Toast notification to user that data is saved offline
    const customEvent = new CustomEvent('offline-data-saved', { 
      detail: { message: 'ইন্টারনেট নেই! ডাটা অফলাইনে সেভ করা হয়েছে এবং পরবর্তীতে সিঙ্ক হবে।' } 
    });
    window.dispatchEvent(customEvent);
  } catch (err) {
    console.error('Failed to save action to IndexedDB queue:', err);
  }
}

// Retrieve all actions from offline queue
export async function getOfflineQueue(): Promise<OfflineAction[]> {
  try {
    const db = await initOfflineDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(QUEUE_STORE, 'readonly');
      const store = tx.objectStore(QUEUE_STORE);
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = (e) => reject(e);
    });
  } catch (err) {
    console.error('Failed to get offline queue:', err);
    return [];
  }
}

// Delete action from offline queue
export async function deleteFromOfflineQueue(id: string): Promise<void> {
  try {
    const db = await initOfflineDB();
    const tx = db.transaction(QUEUE_STORE, 'readwrite');
    const store = tx.objectStore(QUEUE_STORE);
    store.delete(id);
  } catch (err) {
    console.error(`Failed to delete offline action ${id}:`, err);
  }
}

// Sync all offline data to Firestore
export async function syncOfflineData(userId: string, onSyncProgress?: (msg: string) => void): Promise<void> {
  if (!navigator.onLine || !userId) return;

  const queue = await getOfflineQueue();
  const userQueue = queue.filter(item => item.userId === userId);

  if (userQueue.length === 0) return;

  console.log(`Found ${userQueue.length} offline actions to sync for user ${userId}. Starting sync...`);
  if (onSyncProgress) onSyncProgress(`অফলাইন ডাটা সিঙ্ক হচ্ছে (${userQueue.length} টি বাকি)...`);

  for (const item of userQueue) {
    try {
      console.log(`Syncing action: ${item.action} with payload ID: ${item.payload.id || 'none'}`);
      
      switch (item.action) {
        case 'addTransaction':
          await addTransactionDoc(item.userId, item.payload);
          break;
        case 'addDebtor':
          await addDebtorDoc(item.userId, item.payload);
          break;
        case 'updateDebtor':
          await updateDebtorDoc(item.userId, item.payload);
          break;
        case 'addBuySellRecord':
          await addBuySellRecordDoc(item.userId, item.payload);
          break;
        case 'addAccount':
          await addAccountDoc(item.userId, item.payload);
          break;
        case 'addBudget':
          await addBudgetDoc(item.userId, item.payload);
          break;
        case 'addAlarm':
          await addAlarmDoc(item.userId, item.payload);
          break;
        case 'addChecklist':
          await addChecklistDoc(item.userId, item.payload);
          break;
        case 'addRentPayment':
          await addRentPaymentDoc(item.userId, item.payload);
          break;
        case 'addUtilityBill':
          await addUtilityBillDoc(item.userId, item.payload);
          break;
        case 'addInventoryStock':
          await addInventoryStockDoc(item.userId, item.payload);
          break;
        default:
          console.warn(`Unknown offline action encountered during sync: ${item.action}`);
      }

      // Successfully synced, remove from IndexedDB queue
      await deleteFromOfflineQueue(item.id);
      console.log(`Successfully synced and cleared action ${item.id}`);
    } catch (err) {
      console.error(`Error syncing offline action ${item.id}:`, err);
      // Keep in queue to retry later
    }
  }

  // Trigger a custom event to notify UI sync is complete
  const completeEvent = new CustomEvent('offline-data-synced', {
    detail: { message: 'অভিনন্দন! আপনার অফলাইন ডাটা সফলভাবে ফায়ারবেসে সিঙ্ক হয়েছে।' }
  });
  window.dispatchEvent(completeEvent);

  if (onSyncProgress) onSyncProgress('');
}
