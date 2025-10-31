import { useEffect } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { useAppState } from '../context/AppState'; // Import our global store

export const useNetworkStatus = () => {
  // Get the setters from our global state
  const setIsOnline = useAppState(state => state.setIsOnline);
  const setNetworkLoaded = useAppState(state => state.setNetworkLoaded);

  useEffect(() => {
    // Subscribe to network state changes
    const unsubscribe = NetInfo.addEventListener(state => {
      // Check if connected and internet is reachable
      // We use both for a reliable "online" status
      const online = (state.isConnected ?? false) && (state.isInternetReachable ?? false);

      setIsOnline(online);      // Update global state
      setNetworkLoaded(true);   // Update global state (to stop loading spinner)
    });

    // Unsubscribe when the component unmounts
    return () => unsubscribe();
  }, [setIsOnline, setNetworkLoaded]); // Re-run if setters change

  // This hook doesn't return anything; it just updates the global state.
};