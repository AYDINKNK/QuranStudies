/**
 * DesktopLayout - Three-panel layout for desktop screens
 * Sidebar (navigation) + Main content + Optional side panel (tefsir/notes)
 */

import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface DesktopLayoutProps {
  sidebar: React.ReactNode;
  children: React.ReactNode;
  panel?: React.ReactNode;
  showPanel?: boolean;
  onTogglePanel?: () => void;
  panelTitle?: string;
  primaryColor: string;
  textColor: string;
  secondaryTextColor: string;
  backgroundColor: string;
  cardBackground: string;
  borderColor: string;
  sidebarWidth?: number;
  panelWidth?: number;
}

export function DesktopLayout({
  sidebar,
  children,
  panel,
  showPanel = false,
  onTogglePanel,
  panelTitle = 'Panel',
  primaryColor,
  textColor,
  secondaryTextColor,
  backgroundColor,
  cardBackground,
  borderColor,
  sidebarWidth = 280,
  panelWidth = 360,
}: DesktopLayoutProps) {
  return (
    <View style={[styles.container, { backgroundColor }]}>
      {/* Sidebar */}
      <View
        style={[
          styles.sidebar,
          {
            width: sidebarWidth,
            backgroundColor: cardBackground,
            borderRightColor: borderColor,
          },
        ]}
      >
        {sidebar}
      </View>

      {/* Main Content */}
      <View style={styles.mainContent}>
        {children}
      </View>

      {/* Side Panel */}
      {showPanel && panel && (
        <View
          style={[
            styles.panel,
            {
              width: panelWidth,
              backgroundColor: cardBackground,
              borderLeftColor: borderColor,
            },
          ]}
        >
          <View style={[styles.panelHeader, { borderBottomColor: borderColor }]}>
            <Text style={[styles.panelTitle, { color: textColor }]}>
              {panelTitle}
            </Text>
            {onTogglePanel && (
              <Pressable onPress={onTogglePanel} hitSlop={10}>
                <Ionicons name="close" size={22} color={secondaryTextColor} />
              </Pressable>
            )}
          </View>
          <View style={styles.panelContent}>
            {panel}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    borderRightWidth: 1,
    ...Platform.select({
      web: {
        overflowY: 'auto' as any,
      },
    }),
  },
  mainContent: {
    flex: 1,
  },
  panel: {
    borderLeftWidth: 1,
    ...Platform.select({
      web: {
        overflowY: 'auto' as any,
      },
    }),
  },
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  panelTitle: {
    fontSize: 17,
    fontWeight: '600',
  },
  panelContent: {
    flex: 1,
  },
});
