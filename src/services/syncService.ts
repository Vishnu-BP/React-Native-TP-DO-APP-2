import { useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAppState } from '../context/AppState';
import {
  getLocalTodos,
  getLocalGroups,
  saveLocalTodos,
  saveLocalGroups,
  getSyncQueue,
  clearSyncQueue,
  QueueAction,
} from './storage/localDB';
import { Todo, Group } from '../types';

const SYNC_TAG = '[SyncService]';

// --- 1. MASTER DATA SYNC ---
// Fetches all data from Supabase and overwrites local data.
// Called on app start and after a successful queue sync.
export const syncMasterData = async () => {
  console.log(`${SYNC_TAG} Fetching master data from Supabase...`);

  const { data: todos, error: todosError } = await supabase.from('todos').select('*');
  const { data: groups, error: groupsError } = await supabase.from('groups').select('*');

  if (todosError) {
    console.error(`${SYNC_TAG} Error fetching todos:`, todosError.message);
    return; // Don't wipe local data if fetch fails
  }
  if (groupsError) {
    console.error(`${SYNC_TAG} Error fetching groups:`, groupsError.message);
    return; // Don't wipe local data if fetch fails
  }

  // Save fresh data to local storage
  await saveLocalTodos(todos as Todo[]);
  await saveLocalGroups(groups as Group[]);

  // Update the global state
  useAppState.getState().setTodos(todos as Todo[]);
  useAppState.getState().setGroups(groups as Group[]);

  console.log(`${SYNC_TAG} Master data sync complete.`);
};

// --- 2. CONFLICT RESOLUTION ---
// Implements the "Latest update wins" rule
const resolveConflict = async (action: QueueAction): Promise<boolean> => {
  const { table, payload } = action;

  // We only care about conflicts for UPDATE actions
  if (action.type !== 'UPDATE') {
    return true; // No conflict, proceed
  }

  const localTimestamp = new Date(action.timestamp).getTime();

  // 1. Get the remote record
  const { data: remoteData, error } = await supabase
    .from(table)
    .select('updated_at')
    .eq('id', payload.id)
    .single();

  if (error && error.code !== 'PGRST116') { // PGRST116 = 'Not found'
    console.error(`${SYNC_TAG} Error fetching remote for conflict:`, error);
    return false; // Fail this action
  }

  // 2. If remote exists, compare timestamps
  if (remoteData) {
    const remoteTimestamp = new Date(remoteData.updated_at).getTime();

    if (remoteTimestamp > localTimestamp) {
      // **CONFLICT:** Remote is newer, so we "lose".
      // We skip our local change and let master sync fix our state.
      console.warn(`${SYNC_TAG} Conflict resolved: Remote wins for ${table} ${payload.id}`);
      return true; // Mark as "successful" to remove from queue
    }
  }

  // **NO CONFLICT:** Local is newer (or remote doesn't exist).
  // We "win". Proceed with the action.
  return true;
};


// --- 3. QUEUE PROCESSING ---
// Runs all actions in the queue
export const syncPendingChanges = async () => {
  const queue = await getSyncQueue();
  if (queue.length === 0) {
    return; // Nothing to do
  }

  console.log(`${SYNC_TAG} Starting sync for ${queue.length} pending actions...`);
  let failedActions: QueueAction[] = [];

  for (const action of queue) {
    let success = false;

    // 1. Resolve any potential conflicts first
    const canProceed = await resolveConflict(action);

    if (canProceed) {
      // 2. If no conflict (or we won), perform the action
      switch (action.type) {
        case 'INSERT':
          // We must remove 'id' if it was a temporary local UUID
          // and let Supabase generate the real one.
          // For simplicity here, we assume payload is correct.
          const { error: insertError } = await supabase.from(action.table).insert(action.payload);
          if (insertError) console.error(`${SYNC_TAG} Sync INSERT Error:`, insertError);
          success = !insertError;
          break;
        case 'UPDATE':
          const { error: updateError } = await supabase.from(action.table).update(action.payload).eq('id', action.payload.id);
          if (updateError) console.error(`${SYNC_TAG} Sync UPDATE Error:`, updateError);
          success = !updateError;
          break;
        case 'DELETE':
          const { error: deleteError } = await supabase.from(action.table).delete().eq('id', action.payload.id);
          if (deleteError) console.error(`${SYNC_TAG} Sync DELETE Error:`, deleteError);
          success = !deleteError;
          break;
      }
    } else {
      // Conflict resolution failed (e.g., network error)
      success = false;
    }

    if (!success) {
      failedActions.push(action);
    }
  }

  // 4. Clean up the queue
  if (failedActions.length > 0) {
    console.error(`${SYNC_TAG} Sync complete with ${failedActions.length} failures.`);
    // Overwrite queue with only the actions that failed
    await AsyncStorage.setItem('sync_queue', JSON.stringify(failedActions));
  } else {
    console.log(`${SYNC_TAG} Sync successful. Clearing queue.`);
    await clearSyncQueue();
  }

  // 5. Always refresh master data after a sync
  await syncMasterData();
};


// --- 4. THE LISTENER HOOK ---
// This hook ties everything together and is called by AppNavigator
export const useSyncService = () => {
  const isOnline = useAppState(state => state.isOnline);

  useEffect(() => {
    // Run this effect only once on app start
    console.log(`${SYNC_TAG} Service started. Fetching master data...`);
    syncMasterData();
  }, []); // Empty dependency array means it runs once on mount

  useEffect(() => {
    // This effect runs whenever 'isOnline' changes
    if (isOnline) {
      console.log(`${SYNC_TAG} App is back online. Checking for pending changes...`);
      syncPendingChanges();
    } else {
      console.log(`${SYNC_TAG} App is offline. All changes will be queued.`);
    }
  }, [isOnline]); // Runs when isOnline changes
};