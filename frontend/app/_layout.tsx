import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider } from '@/contexts/AuthContext';

export const unstable_settings = {
  // Initial route set to index to handle auth routing properly
  initialRouteName: 'index',
};

// Custom vibrant theme
const CustomDarkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: '#8B5CF6',
    background: '#1A1B23',
    card: '#2D1B69',
    text: '#FFFFFF',
    border: 'rgba(255, 255, 255, 0.1)',
    notification: '#8B5CF6',
  },
};

const CustomLightTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#8B5CF6',
    background: '#F8F9FA',
    card: '#FFFFFF',
    text: '#2C3E50',
    border: 'rgba(0, 0, 0, 0.1)',
    notification: '#8B5CF6',
  },
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <AuthProvider>
      <ThemeProvider value={colorScheme === 'dark' ? CustomDarkTheme : CustomLightTheme}>
        <Stack
          screenOptions={{
            headerStyle: {
              backgroundColor: colorScheme === 'dark' ? '#1A1B23' : '#FFFFFF',
            },
            headerTintColor: colorScheme === 'dark' ? '#FFFFFF' : '#2C3E50',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
          }}>
          <Stack.Screen name="welcome" options={{ headerShown: false }} />
          <Stack.Screen name="intro" options={{ headerShown: false }} />
          <Stack.Screen name="home-selection" options={{ headerShown: false }} />
          <Stack.Screen name="resume-upload" options={{ headerShown: false }} />
          <Stack.Screen name="practice-mode" options={{ headerShown: false }} />
          <Stack.Screen name="dashboard" options={{ headerShown: false }} />
          <Stack.Screen 
            name="auth" 
            options={{ 
              headerShown: false, 
              title: 'Authentication',
              animation: 'slide_from_right'
            }} 
          />
          <Stack.Screen 
            name="practice" 
            options={{ 
              headerShown: false, 
              title: 'Practice',
              animation: 'slide_from_right'
            }} 
          />
          <Stack.Screen 
            name="chat-detail" 
            options={{ 
              headerShown: false, 
              title: 'Chat Detail',
              animation: 'slide_from_right'
            }} 
          />
          <Stack.Screen 
            name="statistics" 
            options={{ 
              headerShown: false, 
              title: 'Statistics',
              animation: 'slide_from_right'
            }} 
          />
          <Stack.Screen 
            name="settings" 
            options={{ 
              headerShown: false, 
              title: 'Settings',
              animation: 'slide_from_right'
            }} 
          />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen 
            name="modal" 
            options={{ 
              presentation: 'modal', 
              title: 'Modal',
              animation: 'fade'
            }} 
          />
        </Stack>
        <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} backgroundColor={colorScheme === 'dark' ? '#1A1B23' : '#FFFFFF'} />
      </ThemeProvider>
    </AuthProvider>
  );
}
