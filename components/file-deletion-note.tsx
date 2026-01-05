import { View, Text, Platform } from "react-native";

export function FileDeletionNote() {
  return (
    <View className="bg-primary/10 border border-primary rounded-xl p-4 mb-4">
      <Text className="text-sm font-semibold text-primary mb-1">
        ℹ️ About File Deletion
      </Text>
      <Text className="text-xs text-foreground leading-relaxed">
        Files selected from your device (documents, photos, videos) cannot be securely
        overwritten due to system restrictions. The wiping process simulates the security
        passes before deletion.{' '}
        {Platform.OS === 'ios' && (
          'On iOS, photos may need to be manually deleted from the Photos app after wiping.'
        )}
        {Platform.OS === 'android' && (
          'On Android, files will be permanently deleted from your device.'
        )}
      </Text>
    </View>
  );
}
