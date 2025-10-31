import AsyncStorage from '@react-native-async-storage/async-storage';
// This imports the type definitions we created in the last step
import { Todo, Group } from '../../types'; 

// Define keys for AsyncStorage
const TODO_KEY = 'local_todos';
const GROUP_KEY = 'local_groups';
const QUEUE_KEY = 'sync_queue';

// --- Core Data Read/Write Functions ---

export const getLocalTodos = async (): Promise<Todo[]> => {
  const data = await AsyncStorage.getItem(TODO_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveLocalTodos = async (todos: Todo[]): Promise<void> => {
  await AsyncStorage.setItem(TODO_KEY, JSON.stringify(todos));
};

export const getLocalGroups = async (): Promise<Group[]> => {
  const data = await AsyncStorage.getItem(GROUP_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveLocalGroups = async (groups: Group[]): Promise<void> => {
  await AsyncStorage.setItem(GROUP_KEY, JSON.stringify(groups));
};


// --- Sync Queue Functions (Required for Offline Mode) ---

// Define a type for a pending action
export type QueueAction = {
  id: string; // Temporary ID for the action
  type: 'INSERT' | 'UPDATE' | 'DELETE';
  table: 'todos' | 'groups';
  payload: any; // The data payload (todo or group object)
  timestamp: string; // For conflict resolution ("latest update wins")
};

export const getSyncQueue = async (): Promise<QueueAction[]> => {
  const data = await AsyncStorage.getItem(QUEUE_KEY);
  return data ? JSON.parse(data) : [];
};

export const addToSyncQueue = async (action: QueueAction): Promise<void> => {
  const queue = await getSyncQueue();
  queue.push(action);
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
};

export const clearSyncQueue = async (): Promise<void> => {
  await AsyncStorage.removeItem(QUEUE_KEY);
};