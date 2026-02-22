import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useColorScheme, Platform, View, ActivityIndicator } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useState, useEffect, useCallback } from "react";
import { useFonts } from "expo-font";
import { useElectronIPC } from "../src/hooks";

// Conditionally import GestureHandler for native platforms
let GestureHandlerRootView: React.ComponentType<{ style?: object; children: React.ReactNode }>;
if (Platform.OS !== "web") {
  GestureHandlerRootView = require("react-native-gesture-handler").GestureHandlerRootView;
} else {
  GestureHandlerRootView = ({ children, style }) => <View style={style}>{children}</View>;
}

// Scrollbar CSS for web/Electron
const scrollbarCSS = `
  /* Webkit browsers (Chrome, Safari, Edge, Electron) */
  ::-webkit-scrollbar {
    width: 12px;
    height: 12px;
  }
  ::-webkit-scrollbar-track {
    background: transparent;
    border-radius: 6px;
  }
  ::-webkit-scrollbar-thumb {
    background: #4CAF50;
    border-radius: 6px;
    border: 2px solid transparent;
    background-clip: padding-box;
  }
  ::-webkit-scrollbar-thumb:hover {
    background: #388E3C;
    border: 2px solid transparent;
    background-clip: padding-box;
  }
  /* Dark mode scrollbar */
  @media (prefers-color-scheme: dark) {
    ::-webkit-scrollbar-thumb {
      background: #66BB6A;
    }
    ::-webkit-scrollbar-thumb:hover {
      background: #81C784;
    }
  }
  /* Firefox */
  * {
    scrollbar-width: auto;
    scrollbar-color: #4CAF50 transparent;
  }
`;

export default function RootLayout() {
  const colorScheme = useColorScheme();

  // Load custom Arabic fonts
  const [fontsLoaded, fontError] = useFonts({
    'KFGQPC-Hafs': require('../assets/fonts/KFGQPCUthmanicScriptHAFS.ttf'),
    'AmiriQuran': require('../assets/fonts/AmiriQuran-Regular.ttf'),
    'NotoNaskhArabic': require('../assets/fonts/NotoNaskhArabic-Regular.ttf'),
  });

  // Timeout fallback - proceed after 3s even if fonts fail
  const [fontTimeout, setFontTimeout] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setFontTimeout(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  // Handle Electron keyboard shortcuts
  const handleShortcut = useCallback((action: string) => {
    // Shortcuts are dispatched as custom events for individual screens to handle
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('electron-shortcut', { detail: action }));
    }
  }, []);

  // Initialize Electron IPC listeners
  useElectronIPC({ onShortcut: handleShortcut });

  // Inject scrollbar CSS on web/Electron
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const styleId = 'custom-scrollbar-style';
      if (!document.getElementById(styleId)) {
        const style = document.createElement('style');
        style.id = styleId;
        style.textContent = scrollbarCSS;
        document.head.appendChild(style);
      }
    }
  }, []);

  // Show loading indicator while fonts load (max 3s, skip on error)
  if (!fontsLoaded && !fontError && !fontTimeout) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colorScheme === 'dark' ? '#121212' : '#FFFFFF' }}>
        <ActivityIndicator size="large" color="#4CAF50" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
