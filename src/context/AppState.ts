import { create } from 'zustand';
import { Todo, Group } from '../types';
// UNCOMMENT these lines to import the real functions
import { getLocalTodos, getLocalGroups } from '../services/storage/localDB';

// Define the interface for our store
interface AppState {
  todos: Todo[];
  groups: Group[];
  isOnline: boolean;
  networkLoaded: boolean;

  // Actions
  setTodos: (todos: Todo[]) => void;
  setGroups: (groups: Group[]) => void;
  setIsOnline: (status: boolean) => void;
  setNetworkLoaded: (loaded: boolean) => void;

  // Initialization
  loadInitialData: () => Promise<void>;
}

export const useAppState = create<AppState>((set) => ({
  // Initial state
  todos: [],
  groups: [],
  isOnline: true,
  networkLoaded: false,

  // State setters
  setTodos: (todos) => set({ todos }),
  setGroups: (groups) => set({ groups }),
  setIsOnline: (isOnline) => set({ isOnline }),
  setNetworkLoaded: (networkLoaded) => set({ networkLoaded }),

  // Load local data on app start
  loadInitialData: async () => {
    // USE the real functions
    const localTodos = await getLocalTodos();
    const localGroups = await getLocalGroups();
    set({ todos: localTodos, groups: localGroups });
    console.log("Loaded initial data from AsyncStorage.");
  },
}));