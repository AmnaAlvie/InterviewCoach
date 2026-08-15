// /**
//  * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
//  * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
//  */

// import { Platform } from 'react-native';

// const tintColorLight = '#0a7ea4';
// const tintColorDark = '#fff';

// export const Colors = {
//   light: {
//     text: '#11181C',
//     background: '#fff',
//     tint: tintColorLight,
//     icon: '#687076',
//     tabIconDefault: '#687076',
//     tabIconSelected: tintColorLight,
//   },
//   dark: {
//     text: '#ECEDEE',
//     background: '#151718',
//     tint: tintColorDark,
//     icon: '#9BA1A6',
//     tabIconDefault: '#9BA1A6',
//     tabIconSelected: tintColorDark,
//   },
// };

// export const Fonts = Platform.select({
//   ios: {
//     /** iOS `UIFontDescriptorSystemDesignDefault` */
//     sans: 'system-ui',
//     /** iOS `UIFontDescriptorSystemDesignSerif` */
//     serif: 'ui-serif',
//     /** iOS `UIFontDescriptorSystemDesignRounded` */
//     rounded: 'ui-rounded',
//     /** iOS `UIFontDescriptorSystemDesignMonospaced` */
//     mono: 'ui-monospace',
//   },
//   default: {
//     sans: 'normal',
//     serif: 'serif',
//     rounded: 'normal',
//     mono: 'monospace',
//   },
//   web: {
//     sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
//     serif: "Georgia, 'Times New Roman', serif",
//     rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
//     mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
//   },
// });



/**
 * Interview Coach App Theme System
 * Supports light and dark modes with comprehensive color palette
 */

import { Platform } from 'react-native';

const tintColorLight = '#8B5CF6';
const tintColorDark = '#A855F7';

export const Colors = {
  light: {
    // Base colors
    text: '#1F2937',
    textSecondary: '#6B7280',
    background: '#F9FAFB',
    surface: '#FFFFFF',
    
    // Brand colors - Vibrant purple theme
    primary: '#8B5CF6',
    secondary: '#EC4899',
    accent: '#10B981',
    
    // UI colors
    border: '#E5E7EB',
    shadow: '#000000',
    
    // Status colors - More vibrant
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',
    
    // Tab colors
    tint: tintColorLight,
    icon: '#6B7280',
    tabIconDefault: '#9CA3AF',
    tabIconSelected: tintColorLight,
    
    // Chat/Message colors
    userMessage: '#8B5CF6',
    userMessageText: '#FFFFFF',
    botMessage: '#F3F4F6',
    botMessageText: '#1F2937',
    
    // Interview specific
    questionBg: '#FFFFFF',
    answerBg: '#F9FAFB',
    timerBg: '#1F2937',
    timerText: '#FFFFFF',
    progressBar: '#8B5CF6',
    progressBg: '#E5E7EB',
    
    // Interactive elements
    cardBg: '#FFFFFF',
    cardBorder: '#E5E7EB',
    buttonPrimary: '#8B5CF6',
    buttonSecondary: '#F3F4F6',
    buttonText: '#FFFFFF',
    buttonTextSecondary: '#1F2937',
  },
  dark: {
    // Base colors - Deeper, more sophisticated
    text: '#F9FAFB',
    textSecondary: '#D1D5DB',
    background: '#0F0F23',
    surface: '#1F1F3A',
    
    // Brand colors - Brighter for dark mode
    primary: '#A855F7',
    secondary: '#F472B6',
    accent: '#34D399',
    
    // UI colors
    border: 'rgba(255, 255, 255, 0.1)',
    shadow: '#000000',
    
    // Status colors - Brighter for visibility
    success: '#34D399',
    warning: '#FBBF24',
    error: '#F87171',
    info: '#60A5FA',
    
    // Tab colors
    tint: tintColorDark,
    icon: '#9CA3AF',
    tabIconDefault: '#6B7280',
    tabIconSelected: tintColorDark,
    
    // Chat/Message colors
    userMessage: '#A855F7',
    userMessageText: '#FFFFFF',
    botMessage: '#374151',
    botMessageText: '#F9FAFB',
    
    // Interview specific
    questionBg: '#1F1F3A',
    answerBg: '#0F0F23',
    timerBg: '#374151',
    timerText: '#F9FAFB',
    progressBar: '#A855F7',
    progressBg: '#374151',
    
    // Interactive elements
    cardBg: '#1F1F3A',
    cardBorder: 'rgba(255, 255, 255, 0.1)',
    buttonPrimary: '#A855F7',
    buttonSecondary: '#374151',
    buttonText: '#FFFFFF',
    buttonTextSecondary: '#F9FAFB',
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

// Spacing system
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

// Border radius system
export const BorderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 999,
};

// Shadow system
export const Shadows = {
  small: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  large: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
};