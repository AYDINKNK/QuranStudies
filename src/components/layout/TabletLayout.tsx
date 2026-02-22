/**
 * TabletLayout - Two-column layout for tablet screens
 * Master (list) + Detail (content) pattern
 */

import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';

interface TabletLayoutProps {
  master: React.ReactNode;
  detail: React.ReactNode;
  masterWidth?: number;
  backgroundColor: string;
  borderColor: string;
}

export function TabletLayout({
  master,
  detail,
  masterWidth = 320,
  backgroundColor,
  borderColor,
}: TabletLayoutProps) {
  return (
    <View style={[styles.container, { backgroundColor }]}>
      <View
        style={[
          styles.master,
          {
            width: masterWidth,
            borderRightColor: borderColor,
          },
        ]}
      >
        {master}
      </View>
      <View style={styles.detail}>
        {detail}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
  },
  master: {
    borderRightWidth: 1,
    ...Platform.select({
      web: {
        overflowY: 'auto' as any,
      },
    }),
  },
  detail: {
    flex: 1,
  },
});
