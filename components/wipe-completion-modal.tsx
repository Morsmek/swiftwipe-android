import { Modal, View, Text, TouchableOpacity, Platform } from "react-native";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { WipeResult } from "@/types/file-system";
import { formatTime } from "@/lib/wipe-methods";
import { formatFileSize } from "@/lib/file-system";

interface WipeCompletionModalProps {
  visible: boolean;
  result: WipeResult | null;
  onDone: () => void;
}

export function WipeCompletionModal({
  visible,
  result,
  onDone,
}: WipeCompletionModalProps) {
  const colors = useColors();

  if (!result) return null;

  const handleDone = () => {
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    onDone();
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View className="flex-1 bg-black/90 items-center justify-center px-6">
        <View className="w-full max-w-md bg-surface rounded-3xl p-6">
          {/* Success icon */}
          <View className="items-center mb-6">
            <View className="w-24 h-24 rounded-full bg-success/20 items-center justify-center mb-4">
              <IconSymbol name="checkmark.circle.fill" size={64} color={colors.success} />
            </View>
            <Text className="text-2xl font-bold text-foreground text-center">
              Wipe Complete
            </Text>
          </View>

          {/* Statistics */}
          <View className="bg-background rounded-xl p-4 mb-6">
            <View className="flex-row justify-between py-3 border-b border-border">
              <Text className="text-base text-muted">Files wiped:</Text>
              <Text className="text-base font-bold text-foreground">
                {result.filesWiped}
              </Text>
            </View>
            <View className="flex-row justify-between py-3 border-b border-border">
              <Text className="text-base text-muted">Data destroyed:</Text>
              <Text className="text-base font-bold text-foreground">
                {formatFileSize(result.totalSize)}
              </Text>
            </View>
            <View className="flex-row justify-between py-3 border-b border-border">
              <Text className="text-base text-muted">Method used:</Text>
              <Text className="text-base font-bold text-foreground">
                {result.method.name}
              </Text>
            </View>
            <View className="flex-row justify-between py-3">
              <Text className="text-base text-muted">Time elapsed:</Text>
              <Text className="text-base font-bold text-foreground">
                {formatTime(result.timeElapsed)}
              </Text>
            </View>
          </View>

          {/* Success message */}
          <View className="bg-success/20 rounded-xl p-4 mb-6">
            <Text className="text-sm text-foreground text-center">
              Your files have been securely overwritten and permanently deleted. They are now
              unrecoverable.
            </Text>
          </View>

          {/* Done button */}
          <TouchableOpacity
            onPress={handleDone}
            activeOpacity={0.8}
            className="py-4 rounded-xl items-center bg-primary"
          >
            <Text className="text-base font-semibold text-background">Done</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
