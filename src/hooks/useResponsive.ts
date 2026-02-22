/**
 * useResponsive Hook
 * Provides responsive breakpoint information for adaptive layouts
 * Breakpoints: mobile (<768), tablet (768-1024), desktop (>1024)
 */

import { useState, useEffect, useMemo } from 'react';
import { Dimensions, Platform } from 'react-native';

export type ScreenSize = 'mobile' | 'tablet' | 'desktop';

export interface ResponsiveInfo {
  screenSize: ScreenSize;
  width: number;
  height: number;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isWeb: boolean;
  columns: number; // Suggested column count
  sidebarWidth: number; // Suggested sidebar width
  contentMaxWidth: number; // Max content width
}

const BREAKPOINTS = {
  mobile: 768,
  tablet: 1024,
};

function getScreenSize(width: number): ScreenSize {
  if (width < BREAKPOINTS.mobile) return 'mobile';
  if (width < BREAKPOINTS.tablet) return 'tablet';
  return 'desktop';
}

export function useResponsive(): ResponsiveInfo {
  const [dimensions, setDimensions] = useState(() => Dimensions.get('window'));

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });

    return () => subscription?.remove();
  }, []);

  const responsive = useMemo<ResponsiveInfo>(() => {
    const { width, height } = dimensions;
    const screenSize = getScreenSize(width);
    const isWeb = Platform.OS === 'web';

    return {
      screenSize,
      width,
      height,
      isMobile: screenSize === 'mobile',
      isTablet: screenSize === 'tablet',
      isDesktop: screenSize === 'desktop',
      isWeb,
      columns: screenSize === 'desktop' ? 3 : screenSize === 'tablet' ? 2 : 1,
      sidebarWidth: screenSize === 'desktop' ? 320 : 0,
      contentMaxWidth: screenSize === 'desktop' ? 900 : screenSize === 'tablet' ? 700 : width,
    };
  }, [dimensions]);

  return responsive;
}

/**
 * Get responsive value based on screen size
 */
export function responsiveValue<T>(
  mobile: T,
  tablet: T,
  desktop: T,
  screenSize: ScreenSize
): T {
  switch (screenSize) {
    case 'desktop': return desktop;
    case 'tablet': return tablet;
    default: return mobile;
  }
}
