import { useColorScheme } from 'react-native';
import { useState } from 'react';
import { Colors } from '../constants/theme';

// Global state for manual theme override
let globalManualTheme: 'light' | 'dark' | null = null;
const listeners: (() => void)[] = [];

const notifyListeners = () => {
  listeners.forEach(listener => listener());
};

export const useTheme = () => {
  const systemColorScheme = useColorScheme();
  const [, forceUpdate] = useState(0);
  
  // Subscribe to theme changes
  const rerender = () => forceUpdate(prev => prev + 1);
  if (!listeners.includes(rerender)) {
    listeners.push(rerender);
  }
  
  // Use manual theme if set, otherwise use system theme
  const activeTheme = globalManualTheme || systemColorScheme || 'light';
  const theme = Colors[activeTheme];
  
  const toggleTheme = () => {
    if (globalManualTheme === null) {
      // First toggle: switch to opposite of system
      globalManualTheme = systemColorScheme === 'dark' ? 'light' : 'dark';
    } else {
      // Subsequent toggles: switch between light/dark
      globalManualTheme = globalManualTheme === 'light' ? 'dark' : 'light';
    }
    notifyListeners();
  };
  
  const resetToSystem = () => {
    globalManualTheme = null;
    notifyListeners();
  };
  
  return {
    theme,
    isDark: activeTheme === 'dark',
    isManual: globalManualTheme !== null,
    systemTheme: systemColorScheme,
    toggleTheme,
    resetToSystem
  };
};