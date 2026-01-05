import { useState, useEffect } from "react";
import { Modal, View, Text, TouchableOpacity, Platform } from "react-native";
import * as Haptics from "expo-haptics";
import * as Battery from "expo-battery";
import { useColors } from "@/hooks/use-colors";
import { WipeMethod } from "@/types/file-system";
import { WIPE_METHODS, calculateEstimatedTime, formatTime } from "@/lib/wipe-methods";
import { formatFileSize } from "@/lib/file-system";
import { FileDeletionNote } from "@/components/file-deletion-note";

interface WipeConfirmationModalProps {
  visible: boolean;
  fileCount: number;
  totalSize: number;
  defaultMethod?: string;
  onConfirm: (method: WipeMethod) => void;
  onCancel: () => void;
}

export function WipeConfirmationModal({
  visible,
  fileCount,
  totalSize,
  defaultMethod = "standard",
  onConfirm,
  onCancel,
}: WipeConfirmationModalProps) {
  const colors = useColors();
  const [selectedMethod, setSelectedMethod] = useState<WipeMethod>(
    WIPE_METHODS.find((m) => m.id === defaultMethod) || WIPE_METHODS[1]
  );
  const [countdown, setCountdown] = useState<number | null>(null);
  const [batteryLevel, setBatteryLevel] = useState<number>(1);
  const [showBatteryWarning, setShowBatteryWarning] = useState(false);

  useEffect(() => {
    if (visible) {
      checkBatteryLevel();
    }
  }, [visible]);

  useEffect(() => {
    if (countdown !== null && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0) {
      onConfirm(selectedMethod);
      setCountdown(null);
    }
  }, [countdown]);

  const checkBatteryLevel = async () => {
    try {
      const level = await Battery.getBatteryLevelAsync();
      setBatteryLevel(level);
      if (level < 0.2) {
        setShowBatteryWarning(true);
      }
    } catch (error) {
      console.error("Error checking battery:", error);
    }
  };

  const handleMethodSelect = (method: WipeMethod) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setSelectedMethod(method);
  };

  const handleWipeNow = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    if (showBatteryWarning) {
      setShowBatteryWarning(false);
    }
    
    setCountdown(3);
  };

  const handleCancel = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setCountdown(null);
    setShowBatteryWarning(false);
    onCancel();
  };

  const estimatedTime = calculateEstimatedTime(totalSize, selectedMethod);

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View className="flex-1 justify-end bg-black/50">
        <View className="bg-background rounded-t-3xl" style={{ backgroundColor: colors.background }}>
          {/* Header */}
          <View className="px-6 py-4 border-b border-border">
            <Text className="text-2xl font-bold text-foreground">Confirm Wipe</Text>
          </View>

          {/* Content */}
          <View className="px-6 py-4">
            {/* File info */}
            <View className="bg-surface rounded-xl p-4 mb-4">
              <Text className="text-base text-foreground mb-1">
                <Text className="font-bold">{fileCount}</Text>{" "}
                {fileCount === 1 ? "file" : "files"} selected
              </Text>
              <Text className="text-base text-foreground">
                Total size: <Text className="font-bold">{formatFileSize(totalSize)}</Text>
              </Text>
            </View>

            {/* Battery warning */}
            {showBatteryWarning && (
              <View className="bg-warning/20 border border-warning rounded-xl p-4 mb-4">
                <Text className="text-base font-semibold text-warning mb-1">
                  Low Battery Warning
                </Text>
                <Text className="text-sm text-foreground">
                  Your battery is at {Math.round(batteryLevel * 100)}%. Wiping may drain your
                  battery. Consider charging before proceeding.
                </Text>
              </View>
            )}

            {/* File deletion note */}
            <FileDeletionNote />

            {/* Warning */}
            <View className="bg-error/20 border border-error rounded-xl p-4 mb-4">
              <Text className="text-base font-bold text-error text-center">
                ⚠️ This cannot be undone
              </Text>
            </View>

            {/* Method selection */}
            <Text className="text-sm font-semibold text-muted mb-3">SELECT WIPE METHOD</Text>
            {WIPE_METHODS.map((method) => (
              <TouchableOpacity
                key={method.id}
                onPress={() => handleMethodSelect(method)}
                activeOpacity={0.7}
                className="flex-row items-start py-3 border-b border-border"
              >
                <View
                  className={`w-6 h-6 rounded-full border-2 items-center justify-center mr-3 mt-0.5 ${
                    selectedMethod.id === method.id
                      ? "border-primary bg-primary"
                      : "border-muted"
                  }`}
                >
                  {selectedMethod.id === method.id && (
                    <View className="w-3 h-3 rounded-full bg-background" />
                  )}
                </View>
                <View className="flex-1">
                  <Text className="text-base font-medium text-foreground">{method.name}</Text>
                  <Text className="text-sm text-muted">{method.description}</Text>
                  <Text className="text-sm text-primary mt-1">
                    Estimated time: {formatTime(calculateEstimatedTime(totalSize, method))}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Countdown overlay */}
          {countdown !== null && countdown > 0 && (
            <View className="absolute inset-0 bg-black/80 items-center justify-center">
              <Text className="text-6xl font-bold text-foreground">{countdown}</Text>
              <Text className="text-lg text-muted mt-4">Starting wipe...</Text>
            </View>
          )}

          {/* Actions */}
          <View className="px-6 py-4 flex-row gap-3">
            <TouchableOpacity
              onPress={handleCancel}
              activeOpacity={0.7}
              className="flex-1 py-4 rounded-xl items-center border-2 border-border"
            >
              <Text className="text-base font-semibold text-foreground">Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleWipeNow}
              activeOpacity={0.8}
              className="flex-1 py-4 rounded-xl items-center bg-error"
            >
              <Text className="text-base font-semibold text-background">Wipe Now</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
