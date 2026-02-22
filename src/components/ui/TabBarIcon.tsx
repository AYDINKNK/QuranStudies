import React from "react";
import { View, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

type IconName = React.ComponentProps<typeof Ionicons>["name"];

interface TabBarIconProps {
  name: IconName;
  nameOutline: IconName;
  color: string;
  focused: boolean;
  size?: number;
}

export function TabBarIcon({
  name,
  nameOutline,
  color,
  focused,
  size = 24,
}: TabBarIconProps) {
  return (
    <View style={styles.container}>
      <Ionicons
        name={focused ? name : nameOutline}
        size={size}
        color={color}
        style={focused && styles.focusedIcon}
      />
      {focused && (
        <View style={[styles.indicator, { backgroundColor: color }]} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 4,
  },
  focusedIcon: {
    transform: [{ scale: 1.05 }],
  },
  indicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 4,
  },
});
