import { Tabs } from "expo-router";
import { View, StyleSheet, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../../src/hooks";

type IconName = React.ComponentProps<typeof Ionicons>["name"];

interface TabIconProps {
  name: IconName;
  nameOutline: IconName;
  color: string;
  focused: boolean;
}

function TabIcon({ name, nameOutline, color, focused }: TabIconProps) {
  return (
    <View style={styles.iconContainer}>
      <View
        style={[
          styles.iconWrapper,
          focused && {
            backgroundColor:
              color === "#059669" || color === "#34D399"
                ? `${color}15`
                : `${color}20`,
          },
        ]}
      >
        <Ionicons
          name={focused ? name : nameOutline}
          size={22}
          color={color}
        />
      </View>
    </View>
  );
}

export default function TabsLayout() {
  const { colors, isDark } = useAppTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.tabBarActive,
        tabBarInactiveTintColor: colors.tabBarInactive,
        tabBarStyle: {
          backgroundColor: colors.tabBarBackground,
          borderTopWidth: 0,
          height: Platform.OS === "ios" ? 88 : 68,
          paddingTop: 8,
          paddingBottom: Platform.OS === "ios" ? 28 : 12,
          paddingHorizontal: 8,
          // Floating effect
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          // Shadow
          shadowColor: colors.shadowColor,
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: isDark ? 0.3 : 0.08,
          shadowRadius: 12,
          elevation: 8,
          // Backdrop blur simulation via semi-transparent bg
          ...(Platform.OS === "web" && {
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
          }),
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
          marginTop: 2,
          letterSpacing: 0.2,
        },
        tabBarItemStyle: {
          paddingVertical: 4,
        },
      }}
    >
      <Tabs.Screen
        name="quran"
        options={{
          title: "Kur'an",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon
              name="book"
              nameOutline="book-outline"
              color={color}
              focused={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="tefsir"
        options={{
          title: "Tefsir",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon
              name="document-text"
              nameOutline="document-text-outline"
              color={color}
              focused={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="learn"
        options={{
          title: "Kartlar",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon
              name="school"
              nameOutline="school-outline"
              color={color}
              focused={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="program"
        options={{
          title: "Program",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon
              name="stats-chart"
              nameOutline="stats-chart-outline"
              color={color}
              focused={focused}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Ayarlar",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon
              name="settings"
              nameOutline="settings-outline"
              color={color}
              focused={focused}
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  iconWrapper: {
    width: 44,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
});
