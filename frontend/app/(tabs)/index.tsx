import { useEffect } from 'react';
import { router } from 'expo-router';

export default function TabsIndex() {
  console.log('📱 TABS INDEX COMPONENT LOADED - This should only load when in tabs system!');
  
  // This should only redirect to explore when users are already in the tabs system
  useEffect(() => {
    console.log('🔄 TabsIndex: Redirecting to explore within tabs');
    router.replace('/explore');
  }, []);

  return null;
}