import { useState } from "react";
import { View, Text, Pressable, Platform, Alert, StyleSheet } from "react-native";
import { useColors } from "@/hooks/use-colors";
import { requestMediaPermissions } from "@/lib/file-picker";
import * as Haptics from "expo-haptics";

interface PermissionRequestScreenProps {
  onPermissionsGranted: () => void;
}

export function PermissionRequestScreen({ onPermissionsGranted }: PermissionRequestScreenProps) {
  const colors = useColors();
  const [isRequesting, setIsRequesting] = useState(false);

  const handleRequestPermissions = async () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    setIsRequesting(true);
    
    try {
      // Request media library permissions (covers photos, videos, and files on Android)
      const granted = await requestMediaPermissions();
      
      if (granted) {
        if (Platform.OS !== "web") {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        }
        onPermissionsGranted();
      } else {
        // User denied permissions
        Alert.alert(
          "Permission Denied",
          "Storage access is required for SwiftWipe to function. Please grant permissions in your device settings.",
          [
            { text: "OK" },
            {
              text: "Try Again",
              onPress: () => handleRequestPermissions()
            }
          ]
        );
        setIsRequesting(false);
      }
    } catch (error) {
      console.error("Error requesting permissions:", error);
      setIsRequesting(false);
    }
  };

  return (
    <View className="flex-1 bg-background items-center justify-center px-6">
      {/* Logo */}
      <View className="items-center mb-8">
        <View className="w-24 h-24 bg-primary rounded-3xl items-center justify-center mb-4">
          <Text className="text-5xl">🗑️</Text>
        </View>
        <Text className="text-3xl font-bold text-foreground mb-2">SwiftWipe</Text>
        <Text className="text-base text-muted text-center">
          Secure file deletion for Android
        </Text>
      </View>

      {/* Permission explanation */}
      <View className="bg-surface rounded-2xl p-6 mb-6">
        <Text className="text-lg font-semibold text-foreground mb-3">
          Storage Access Required
        </Text>
        <Text className="text-sm text-muted leading-relaxed mb-4">
          SwiftWipe needs access to your device storage to:
        </Text>
        
        <View className="gap-3">
          <View className="flex-row items-start">
            <Text className="text-primary mr-2">📁</Text>
            <Text className="text-sm text-foreground flex-1">
              Browse and select files for deletion
            </Text>
          </View>
          <View className="flex-row items-start">
            <Text className="text-primary mr-2">🖼️</Text>
            <Text className="text-sm text-foreground flex-1">
              Access photos and videos from your gallery
            </Text>
          </View>
          <View className="flex-row items-start">
            <Text className="text-primary mr-2">🔒</Text>
            <Text className="text-sm text-foreground flex-1">
              Securely delete selected files from your device
            </Text>
          </View>
        </View>
      </View>

      {/* Privacy note */}
      <View className="bg-primary/10 border border-primary rounded-xl p-4 mb-6">
        <Text className="text-xs text-foreground text-center leading-relaxed">
          🔐 Your files never leave your device. All deletion happens locally.
        </Text>
      </View>

      {/* Grant permission button */}
      <Pressable
        onPress={handleRequestPermissions}
        disabled={isRequesting}
        style={({ pressed }) => [
          styles.button,
          {
            opacity: isRequesting ? 0.6 : pressed ? 0.8 : 1,
          },
        ]}
      >
        <Text style={styles.buttonText}>
          {isRequesting ? "Requesting..." : "Grant Storage Access"}
        </Text>
      </Pressable>

      {/* Skip note */}
      <Text className="text-xs text-muted text-center mt-4">
        You can change permissions later in your device settings
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: '#FF8C42',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
