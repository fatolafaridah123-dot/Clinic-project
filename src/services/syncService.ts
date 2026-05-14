import { submitComplaint, submitDrugRequest } from '../lib/firestoreService';
import { addToSyncQueue, getSyncQueue, removeFromSyncQueue } from './localDB';
import { auth } from '../lib/firebase';

export const syncOfflineData = async () => {
  if (!navigator.onLine) return;

  // CRITICAL: Ensure user is authenticated before syncing!
  if (!auth.currentUser) {
    console.log('Sync deferred: User not authenticated.');
    return;
  }

  const queue = await getSyncQueue();
  if (queue.length === 0) return;

  console.log(`Syncing ${queue.length} items from offline queue...`);

  for (const item of queue) {
    try {
      if (item.type === 'complaint') {
        await submitComplaint(item.data);
      } else if (item.type === 'drugRequest') {
        await submitDrugRequest(item.data);
      }
      await removeFromSyncQueue(item.id);
      console.log(`Synced item ${item.id} successfully.`);
    } catch (error) {
      console.error(`Failed to sync item ${item.id}:`, error);
      // We keep it in the queue for the next attempt
    }
  }
};

export const submitWithSync = async (type: 'complaint' | 'drugRequest', data: any) => {
  if (navigator.onLine) {
    try {
      if (type === 'complaint') {
        return await submitComplaint(data);
      } else {
        return await submitDrugRequest(data);
      }
    } catch (error) {
      console.warn('Online submission failed, falling back to offline queue', error);
      return await addToSyncQueue(type, data);
    }
  } else {
    console.log('Offline: Adding to sync queue.');
    return await addToSyncQueue(type, data);
  }
};

// Start a background sync periodic check
if (typeof window !== 'undefined') {
  window.addEventListener('online', syncOfflineData);
  // Also check periodically every minute
  setInterval(syncOfflineData, 60000);
}
