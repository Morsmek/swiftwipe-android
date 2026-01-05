import { useState } from "react";
import { Modal, View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { useColors } from "@/hooks/use-colors";
import { WipeProgress } from "@/types/file-system";
import { formatTime } from "@/lib/wipe-methods";
import { formatFileSize } from "@/lib/file-system";

interface WipeProgressModalProps {
  visible: boolean;
  progress: WipeProgress | null;
}

export function WipeProgressModal({ visible, progress }: WipeProgressModalProps) {
  const colors = useColors();
  const [showDetails, setShowDetails] = useState(false);

  if (!progress) return null;

  const overallProgress =
    progress.totalBytes > 0 ? (progress.bytesProcessed / progress.totalBytes) * 100 : 0;
  const elapsedTime = Math.floor((Date.now() - progress.startTime) / 1000);
  const remainingBytes = progress.totalBytes - progress.bytesProcessed;
  const estimatedRemaining =
    progress.bytesProcessed > 0
      ? Math.ceil((remainingBytes / progress.bytesProcessed) * elapsedTime)
      : 0;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View className="flex-1 bg-black/90 items-center justify-center px-6">
        <View className="w-full max-w-md bg-surface rounded-3xl p-6">
          {/* Title */}
          <Text className="text-2xl font-bold text-foreground text-center mb-6">
            Wiping Files...
          </Text>

          {/* Circular progress indicator */}
          <View className="items-center mb-6">
            <View className="relative items-center justify-center">
              <ActivityIndicator size="large" color={colors.primary} />
              <Text className="text-3xl font-bold text-foreground mt-4">
                {Math.round(overallProgress)}%
              </Text>
            </View>
          </View>

          {/* Current file */}
          <View className="bg-background rounded-xl p-4 mb-4">
            <Text className="text-sm text-muted mb-1">Current file:</Text>
            <Text className="text-base font-medium text-foreground" numberOfLines={1}>
              {progress.currentFile}
            </Text>
          </View>

          {/* Progress info */}
          <View className="bg-background rounded-xl p-4 mb-4">
            <View className="flex-row justify-between mb-2">
              <Text className="text-sm text-muted">Files:</Text>
              <Text className="text-sm font-medium text-foreground">
                {progress.currentFileIndex} / {progress.totalFiles}
              </Text>
            </View>
            <View className="flex-row justify-between mb-2">
              <Text className="text-sm text-muted">Pass:</Text>
              <Text className="text-sm font-medium text-foreground">
                {progress.currentPass} / {progress.totalPasses}
              </Text>
            </View>
            <View className="flex-row justify-between mb-2">
              <Text className="text-sm text-muted">Method:</Text>
              <Text className="text-sm font-medium text-foreground">
                {progress.method.name}
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-sm text-muted">Time remaining:</Text>
              <Text className="text-sm font-medium text-foreground">
                ~{formatTime(estimatedRemaining)}
              </Text>
            </View>
          </View>

          {/* Technical details toggle */}
          <TouchableOpacity
            onPress={() => setShowDetails(!showDetails)}
            activeOpacity={0.7}
            className="py-2"
          >
            <Text className="text-sm text-primary text-center">
              {showDetails ? "Hide" : "Show"} Technical Details
            </Text>
          </TouchableOpacity>

          {/* Technical details */}
          {showDetails && (
            <View className="bg-background rounded-xl p-4 mt-2">
              <Text className="text-xs text-muted mb-1">Bytes processed:</Text>
              <Text className="text-sm font-mono text-foreground mb-2">
                {formatFileSize(progress.bytesProcessed)} / {formatFileSize(progress.totalBytes)}
              </Text>
              <Text className="text-xs text-muted mb-1">Current pass:</Text>
              <Text className="text-sm font-mono text-foreground mb-2">
                {progress.currentPass} of {progress.totalPasses} ({progress.method.id})
              </Text>
              <Text className="text-xs text-muted mb-1">Elapsed time:</Text>
              <Text className="text-sm font-mono text-foreground">
                {formatTime(elapsedTime)}
              </Text>
            </View>
          )}

          {/* Warning */}
          <Text className="text-xs text-muted text-center mt-4">
            Do not close the app or lock your device
          </Text>
        </View>
      </View>
    </Modal>
  );
}
