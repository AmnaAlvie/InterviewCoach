import { useEffect } from 'react';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';

export default function Index() {
  const { isAuthenticated, isLoading } = useAuth();

  console.log('🚀 ROOT INDEX COMPONENT LOADED!');

  useEffect(() => {
    console.log('🔍 Root Index - isLoading:', isLoading, 'isAuthenticated:', isAuthenticated);
    console.log('🔍 Root Index - This should show FIRST before any tabs!');
    
    if (!isLoading) {
      if (isAuthenticated) {
        console.log('✅ User authenticated, navigating to home-selection');
        console.log('🎯 About to navigate to /home-selection');
        router.replace('/home-selection');
      } else {
        console.log('❌ User not authenticated, navigating to welcome');
        router.replace('/welcome');
      }
    }
  }, [isAuthenticated, isLoading]);

  return null;
}