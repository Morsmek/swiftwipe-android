import { View, Text } from "react-native";

export function FileDeletionNote() {
  return (
    <View className="bg-primary/10 border border-primary rounded-xl p-4 mb-4">
      <Text className="text-sm font-semibold text-primary mb-1">
        ℹ️ About File Deletion
      </Text>
      <Text className="text-xs text-foreground leading-relaxed">
        Files selected from your device (documents, photos, videos) will be permanently deleted
        but cannot be securely overwritten due to system restrictions. The wiping process
        simulates the security passes before deletion. For true secure overwriting, files must
        be within the app's storage.
      </Text>
    </View>
  );
}
