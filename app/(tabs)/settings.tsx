import { useState, useEffect } from "react";
import { ScrollView, Text, View, TouchableOpacity, Switch, Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";

type WipeMethodId = "quick" | "standard" | "military";

interface Settings {
  defaultWipeMethod: WipeMethodId;
  showHiddenFiles: boolean;
  emergencyWipe: boolean;
  verification: boolean;
  darkMode: boolean;
}

const DEFAULT_SETTINGS: Settings = {
  defaultWipeMethod: "standard",
  showHiddenFiles: false,
  emergencyWipe: false,
  verification: false,
  darkMode: true,
};

const WIPE_METHODS = [
  { id: "quick" as WipeMethodId, name: "Quick Wipe (1 pass)", description: "Fast, suitable for general privacy" },
  { id: "standard" as WipeMethodId, name: "Standard Wipe (7 passes)", description: "DoD 5220.22-M standard" },
  { id: "military" as WipeMethodId, name: "Military Grade (35 passes)", description: "Gutmann method, maximum security" },
];

export default function SettingsScreen() {
  const colors = useColors();
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const stored = await AsyncStorage.getItem("swiftwipe_settings");
      if (stored) {
        setSettings(JSON.parse(stored));
      }
    } catch (error) {
      console.error("Error loading settings:", error);
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async (newSettings: Settings) => {
    try {
      await AsyncStorage.setItem("swiftwipe_settings", JSON.stringify(newSettings));
      setSettings(newSettings);
    } catch (error) {
      console.error("Error saving settings:", error);
    }
  };

  const updateSetting = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    saveSettings({ ...settings, [key]: value });
  };

  if (loading) {
    return (
      <ScreenContainer>
        <View className="flex-1 items-center justify-center">
          <Text className="text-muted">Loading settings...</Text>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView className="flex-1">
        {/* Header */}
        <View className="px-4 py-6 border-b border-border bg-surface">
          <Text className="text-2xl font-bold text-foreground">Settings</Text>
        </View>

        {/* Default Wipe Method */}
        <View className="px-4 py-4 bg-background">
          <Text className="text-sm font-semibold text-muted mb-3">DEFAULT WIPE METHOD</Text>
          {WIPE_METHODS.map((method) => (
            <TouchableOpacity
              key={method.id}
              onPress={() => updateSetting("defaultWipeMethod", method.id)}
              activeOpacity={0.7}
              className="flex-row items-center py-3 border-b border-border"
            >
              <View
                className={`w-6 h-6 rounded-full border-2 items-center justify-center mr-3 ${
                  settings.defaultWipeMethod === method.id
                    ? "border-primary bg-primary"
                    : "border-muted"
                }`}
              >
                {settings.defaultWipeMethod === method.id && (
                  <View className="w-3 h-3 rounded-full bg-background" />
                )}
              </View>
              <View className="flex-1">
                <Text className="text-base font-medium text-foreground">{method.name}</Text>
                <Text className="text-sm text-muted">{method.description}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* File Browser Options */}
        <View className="px-4 py-4 bg-background mt-4">
          <Text className="text-sm font-semibold text-muted mb-3">FILE BROWSER</Text>
          <View className="flex-row items-center justify-between py-3 border-b border-border">
            <View className="flex-1 mr-4">
              <Text className="text-base font-medium text-foreground">Show Hidden Files</Text>
              <Text className="text-sm text-muted">Display files starting with .</Text>
            </View>
            <Switch
              value={settings.showHiddenFiles}
              onValueChange={(value) => updateSetting("showHiddenFiles", value)}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.background}
            />
          </View>
        </View>

        {/* Security Options */}
        <View className="px-4 py-4 bg-background mt-4">
          <Text className="text-sm font-semibold text-muted mb-3">SECURITY</Text>
          <View className="flex-row items-center justify-between py-3 border-b border-border">
            <View className="flex-1 mr-4">
              <Text className="text-base font-medium text-foreground">Emergency Wipe</Text>
              <Text className="text-sm text-muted">Quick access from notification</Text>
            </View>
            <Switch
              value={settings.emergencyWipe}
              onValueChange={(value) => updateSetting("emergencyWipe", value)}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.background}
            />
          </View>
          <View className="flex-row items-center justify-between py-3 border-b border-border">
            <View className="flex-1 mr-4">
              <Text className="text-base font-medium text-foreground">Verification</Text>
              <Text className="text-sm text-muted">Read back to confirm overwrite</Text>
            </View>
            <Switch
              value={settings.verification}
              onValueChange={(value) => updateSetting("verification", value)}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.background}
            />
          </View>
        </View>

        {/* Appearance */}
        <View className="px-4 py-4 bg-background mt-4">
          <Text className="text-sm font-semibold text-muted mb-3">APPEARANCE</Text>
          <View className="flex-row items-center justify-between py-3 border-b border-border">
            <View className="flex-1 mr-4">
              <Text className="text-base font-medium text-foreground">Dark Mode</Text>
              <Text className="text-sm text-muted">Use dark theme</Text>
            </View>
            <Switch
              value={settings.darkMode}
              onValueChange={(value) => updateSetting("darkMode", value)}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.background}
            />
          </View>
        </View>

        {/* About */}
        <View className="px-4 py-4 bg-background mt-4 mb-8">
          <Text className="text-sm font-semibold text-muted mb-3">ABOUT</Text>
          <View className="py-3 border-b border-border">
            <Text className="text-base font-medium text-foreground">SwiftWipe</Text>
            <Text className="text-sm text-muted">Version 1.0.0</Text>
          </View>
          <View className="py-3 border-b border-border">
            <Text className="text-base font-medium text-foreground">Developer</Text>
            <Text className="text-sm text-muted">Stagic</Text>
          </View>
          <View className="py-3">
            <Text className="text-sm text-muted leading-relaxed">
              SwiftWipe is a secure file deletion app with military-grade data wiping capabilities.
              All processing happens locally on your device with zero network connectivity.
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
