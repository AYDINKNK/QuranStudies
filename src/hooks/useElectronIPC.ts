/**
 * useElectronIPC Hook
 * Listens for Electron IPC messages (navigation, shortcuts) from the main process
 * Only active when running in Electron (window.electronAPI is defined)
 */

import { useEffect } from 'react';
import { Platform } from 'react-native';
import { router } from 'expo-router';

declare global {
  interface Window {
    electronAPI?: {
      onNavigate: (callback: (path: string) => void) => () => void;
      onShortcut: (callback: (action: string) => void) => () => void;
      platform: string;
      isElectron: boolean;
    };
  }
}

interface UseElectronIPCOptions {
  onShortcut?: (action: string) => void;
}

export function useElectronIPC(options?: UseElectronIPCOptions) {
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    if (typeof window === 'undefined' || !window.electronAPI) return;

    // Listen for navigation events from Electron menu
    const unsubNav = window.electronAPI.onNavigate((path: string) => {
      try {
        router.push(path as any);
      } catch (error) {
        console.warn('Navigation failed:', path, error);
      }
    });

    // Listen for shortcut events from Electron menu
    const unsubShortcut = window.electronAPI.onShortcut((action: string) => {
      if (options?.onShortcut) {
        options.onShortcut(action);
      }
    });

    return () => {
      unsubNav?.();
      unsubShortcut?.();
    };
  }, [options?.onShortcut]);
}

export function isElectron(): boolean {
  if (Platform.OS !== 'web') return false;
  return typeof window !== 'undefined' && !!window.electronAPI?.isElectron;
}
