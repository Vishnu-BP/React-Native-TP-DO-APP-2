import { useEffect } from 'react';
import { useAuth } from '@clerk/clerk-expo';
import { supabase } from '../lib/supabase';

export const useSupabaseSync = () => {
  const { getToken } = useAuth();

  useEffect(() => {
    const setSupabaseSession = async () => {
      // Get the special JWT from Clerk, using the 'supabase' template
      const token = await getToken({ template: 'supabase' });

      if (!token) {
        // User is logged out, clear Supabase session
        await supabase.auth.signOut();
        return;
      }

      // User is logged in: Set the Supabase session using the token
      const { error } = await supabase.auth.setSession({
        access_token: token,
        refresh_token: token, // Using the same token for refresh is standard here
      });

      if (error) {
        console.error('Supabase setSession error:', error);
      }
    };

    // Run the sync function immediately and whenever the token changes
    setSupabaseSession();

  }, [getToken]);
};