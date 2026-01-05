import { useState, useEffect } from "react";
import {
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  Platform,
  Alert,
} from "react-native";
import * as Haptics from "expo-haptics";
import { useKeepAwake } from "expo-keep-awake";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { WipeConfirmationModal } from "@/components/wipe-confirmation-modal";
import { WipeProgressModal } from "@/components/wipe-progress-modal";
import { WipeCompletionModal } from "@/components/wipe-completion-modal";
import { useColors } from "@/hooks/use-colors";
import {
  filterFiles,
  calculateTotalSize,
  getSelectedFiles,
  formatFileSize,
  formatDate,
} from "@/lib/file-system";
import { pickDocuments, pickMediaFiles, checkMediaPermissions } from "@/lib/file-picker";
import { wipeFiles } from "@/lib/wipe-methods";
import { FileItem, FilterType, WipeProgress, WipeResult, WipeMethod } from "@/types/file-system";
import { PermissionRequestScreen } from "@/components/permission-request-screen";

export default function FileBrowserScreen() {
  const colors = useColors();
  const [files, setFiles] = useState<FileItem[]>([]);
  const [filter, setFilter] = useState<FilterType>("all");
  const [refreshing, setRefreshing] = useState(false);
  const [hasPermissions, setHasPermissions] = useState(false);
  const [checkingPermissions, setCheckingPermissions] = useState(true);
  
  // Modal states
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [showProgress, setShowProgress] = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);
  const [wipeProgress, setWipeProgress] = useState<WipeProgress | null>(null);
  const [wipeResult, setWipeResult] = useState<WipeResult | null>(null);
  const [defaultWipeMethod, setDefaultWipeMethod] = useState("standard");
  const [isWiping, setIsWiping] = useState(false);

  // Keep screen awake during wiping - must be called unconditionally
  useKeepAwake();

  const selectedFiles = getSelectedFiles(files);
  const selectedCount = selectedFiles.length;
  const totalSize = calculateTotalSize(files);
  const filteredFiles = filterFiles(files, filter);

  useEffect(() => {
    loadSettings();
    checkPermissions();
  }, []);

  const checkPermissions = async () => {
    if (Platform.OS === "web") {
      setHasPermissions(true);
      setCheckingPermissions(false);
      return;
    }

    try {
      const granted = await checkMediaPermissions();
      setHasPermissions(granted);
    } catch (error) {
      console.error("Error checking permissions:", error);
      setHasPermissions(false);
    } finally {
      setCheckingPermissions(false);
    }
  };

  const handlePermissionsGranted = () => {
    setHasPermissions(true);
  };

  const loadSettings = async () => {
    try {
      const stored = await AsyncStorage.getItem("swiftwipe_settings");
      if (stored) {
        const settings = JSON.parse(stored);
        setDefaultWipeMethod(settings.defaultWipeMethod || "standard");
      }
    } catch (error) {
      console.error("Error loading settings:", error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    // Clear selection on refresh
    setFiles([]);
    setRefreshing(false);
  };

  const handlePickDocuments = async () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    try {
      const pickedFiles = await pickDocuments();
      if (pickedFiles.length > 0) {
        setFiles((prev) => [...prev, ...pickedFiles]);
      }
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.message || "Failed to pick documents. Please try again."
      );
    }
  };

  const handlePickPhotos = async () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    try {
      const hasPermission = await checkMediaPermissions();
      if (!hasPermission) {
        Alert.alert(
          "Permission Required",
          "SwiftWipe needs access to your photos to select them for deletion.",
          [
            { text: "Cancel", style: "cancel" },
            {
              text: "Grant Access",
              onPress: async () => {
                const mediaFiles = await pickMediaFiles("photo");
                if (mediaFiles.length > 0) {
                  setFiles((prev) => [...prev, ...mediaFiles]);
                }
              },
            },
          ]
        );
      } else {
        const mediaFiles = await pickMediaFiles("photo");
        if (mediaFiles.length > 0) {
          setFiles((prev) => [...prev, ...mediaFiles]);
        }
      }
    } catch (error: any) {
      const isPermissionError = error.message?.includes('permission') || error.message?.includes('denied');
      Alert.alert(
        isPermissionError ? "Permission Required" : "Error",
        error.message || "Failed to access photos. Please try again.",
        [
          { text: "OK" },
          isPermissionError && {
            text: "Open Settings",
            onPress: () => {
              Alert.alert(
                "Enable Permissions",
                "Please go to Settings > Apps > SwiftWipe > Permissions and enable Photos and videos access."
              );
            },
          },
        ].filter(Boolean) as any
      );
    }
  };

  const handlePickVideos = async () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    try {
      const hasPermission = await checkMediaPermissions();
      if (!hasPermission) {
        Alert.alert(
          "Permission Required",
          "SwiftWipe needs access to your videos to select them for deletion.",
          [
            { text: "Cancel", style: "cancel" },
            {
              text: "Grant Access",
              onPress: async () => {
                const mediaFiles = await pickMediaFiles("video");
                if (mediaFiles.length > 0) {
                  setFiles((prev) => [...prev, ...mediaFiles]);
                }
              },
            },
          ]
        );
      } else {
        const mediaFiles = await pickMediaFiles("video");
        if (mediaFiles.length > 0) {
          setFiles((prev) => [...prev, ...mediaFiles]);
        }
      }
    } catch (error: any) {
      const isPermissionError = error.message?.includes('permission') || error.message?.includes('denied');
      Alert.alert(
        isPermissionError ? "Permission Required" : "Error",
        error.message || "Failed to access videos. Please try again.",
        [
          { text: "OK" },
          isPermissionError && {
            text: "Open Settings",
            onPress: () => {
              Alert.alert(
                "Enable Permissions",
                "Please go to Settings > Apps > SwiftWipe > Permissions and enable Photos and videos access."
              );
            },
          },
        ].filter(Boolean) as any
      );
    }
  };

  const toggleFileSelection = (uri: string) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setFiles((prev) =>
      prev.map((file) =>
        file.uri === uri ? { ...file, selected: !file.selected } : file
      )
    );
  };

  const removeFile = (uri: string) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setFiles((prev) => prev.filter((file) => file.uri !== uri));
  };

  const setFilterType = (newFilter: FilterType) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setFilter(newFilter);
  };

  const handleWipeFiles = () => {
    if (selectedCount === 0) return;
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setShowConfirmation(true);
  };

  const handleConfirmWipe = async (method: WipeMethod) => {
    setShowConfirmation(false);
    setShowProgress(true);
    setIsWiping(true);

    const selectedFileObjects = selectedFiles.map((f) => ({
      uri: f.uri,
      source: f.source,
      assetId: f.assetId,
    }));
    const startTime = Date.now();

    try {
      const result = await wipeFiles(selectedFileObjects, method, (progress) => {
        setWipeProgress(progress);
      });

      const timeElapsed = Math.floor((Date.now() - startTime) / 1000);

      // Show result even if some files failed
      setWipeResult({
        filesWiped: result.success,
        totalSize,
        timeElapsed,
        method,
      });

      setShowProgress(false);
      
      if (result.failed > 0) {
        Alert.alert(
          "Partial Success",
          `${result.success} file(s) deleted successfully. ${result.failed} file(s) could not be deleted. Some files may require different permissions or may be protected by the system.`,
          [{ text: "OK", onPress: () => setShowCompletion(true) }]
        );
      } else {
        setShowCompletion(true);
      }
    } catch (error) {
      console.error("Error wiping files:", error);
      Alert.alert("Error", "An error occurred while wiping files. Please try again.");
      setShowProgress(false);
    } finally {
      setIsWiping(false);
    }
  };

  const handleCancelWipe = () => {
    setShowConfirmation(false);
  };

  const handleCompletionDone = () => {
    setShowCompletion(false);
    setWipeResult(null);
    setWipeProgress(null);
    // Remove wiped files from list
    setFiles((prev) => prev.filter((file) => !file.selected));
  };

  const renderFileItem = ({ item }: { item: FileItem }) => (
    <View className="flex-row items-center px-4 py-3 border-b border-border">
      {/* Checkbox */}
      <TouchableOpacity
        onPress={() => toggleFileSelection(item.uri)}
        activeOpacity={0.7}
        className="w-10 h-10 items-center justify-center mr-3"
      >
        <View
          className={`w-6 h-6 rounded border-2 items-center justify-center ${
            item.selected ? "bg-primary border-primary" : "border-muted"
          }`}
        >
          {item.selected && (
            <IconSymbol
              name="checkmark.circle.fill"
              size={20}
              color={colors.background}
            />
          )}
        </View>
      </TouchableOpacity>

      {/* File info */}
      <View className="flex-1">
        <Text className="text-base font-medium text-foreground" numberOfLines={1}>
          {item.name}
        </Text>
        <Text className="text-sm text-muted">
          {formatFileSize(item.size)} • {formatDate(item.modifiedTime)}
        </Text>
      </View>

      {/* Remove button */}
      <TouchableOpacity
        onPress={() => removeFile(item.uri)}
        activeOpacity={0.6}
        className="w-10 h-10 items-center justify-center"
      >
        <Text className="text-error text-xl">×</Text>
      </TouchableOpacity>
    </View>
  );

  // Show permission screen if permissions not granted
  if (!checkingPermissions && !hasPermissions) {
    return <PermissionRequestScreen onPermissionsGranted={handlePermissionsGranted} />;
  }

  // Show loading while checking permissions
  if (checkingPermissions) {
    return (
      <ScreenContainer>
        <View className="flex-1 items-center justify-center">
          <Text className="text-muted">Checking permissions...</Text>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      {/* Header */}
      <View className="px-4 py-3 border-b border-border bg-surface">
        <Text className="text-lg font-bold text-foreground">SwiftWipe</Text>
        <Text className="text-sm text-muted mt-1">
          Select files to securely delete
        </Text>
      </View>

      {/* Action buttons */}
      <View className="px-4 py-3 bg-background border-b border-border">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8 }}
        >
          <TouchableOpacity
            onPress={handlePickDocuments}
            activeOpacity={0.7}
            className="px-4 py-2 rounded-full bg-primary flex-row items-center"
          >
            <IconSymbol name="doc.fill" size={18} color={colors.background} />
            <Text className="text-sm font-medium text-background ml-2">
              Select Files
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handlePickPhotos}
            activeOpacity={0.7}
            className="px-4 py-2 rounded-full bg-surface border border-border flex-row items-center"
          >
            <IconSymbol name="photo.fill" size={18} color={colors.foreground} />
            <Text className="text-sm font-medium text-foreground ml-2">
              Select Photos
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handlePickVideos}
            activeOpacity={0.7}
            className="px-4 py-2 rounded-full bg-surface border border-border flex-row items-center"
          >
            <IconSymbol name="video.fill" size={18} color={colors.foreground} />
            <Text className="text-sm font-medium text-foreground ml-2">
              Select Videos
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Filter buttons */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="px-4 py-3 bg-background border-b border-border"
        contentContainerStyle={{ gap: 8 }}
      >
        {(["all", "images", "documents", "videos", "audio"] as FilterType[]).map(
          (filterType) => (
            <TouchableOpacity
              key={filterType}
              onPress={() => setFilterType(filterType)}
              activeOpacity={0.6}
              className={`px-4 py-2 rounded-full ${
                filter === filterType ? "bg-primary" : "bg-surface"
              }`}
            >
              <Text
                className={`text-sm font-medium ${
                  filter === filterType ? "text-background" : "text-foreground"
                }`}
              >
                {filterType.charAt(0).toUpperCase() + filterType.slice(1)}
              </Text>
            </TouchableOpacity>
          )
        )}
      </ScrollView>

      {/* File list */}
      <View className="flex-1">
        {filteredFiles.length === 0 ? (
          <View className="flex-1 items-center justify-center px-6">
            <IconSymbol name="doc.fill" size={64} color={colors.muted} />
            <Text className="text-lg font-semibold text-foreground mt-4 text-center">
              No files selected
            </Text>
            <Text className="text-sm text-muted mt-2 text-center">
              Tap "Select Files", "Select Photos", or "Select Videos" above to choose files
              for secure deletion
            </Text>
          </View>
        ) : (
          <FlatList
            data={filteredFiles}
            renderItem={renderFileItem}
            keyExtractor={(item) => item.uri}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          />
        )}
      </View>

      {/* Bottom panel */}
      <View className="px-4 py-4 border-t border-border bg-surface">
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-sm text-muted">
            {selectedCount} {selectedCount === 1 ? "file" : "files"} selected
          </Text>
          <Text className="text-sm text-muted">{formatFileSize(totalSize)}</Text>
        </View>
        <TouchableOpacity
          onPress={handleWipeFiles}
          disabled={selectedCount === 0}
          activeOpacity={0.8}
          className={`py-4 rounded-xl items-center ${
            selectedCount === 0 ? "bg-muted" : "bg-error"
          }`}
        >
          <Text className="text-base font-semibold text-background">
            Wipe Selected Files
          </Text>
        </TouchableOpacity>
      </View>

      {/* Modals */}
      <WipeConfirmationModal
        visible={showConfirmation}
        fileCount={selectedCount}
        totalSize={totalSize}
        defaultMethod={defaultWipeMethod}
        onConfirm={handleConfirmWipe}
        onCancel={handleCancelWipe}
      />
      <WipeProgressModal visible={showProgress} progress={wipeProgress} />
      <WipeCompletionModal
        visible={showCompletion}
        result={wipeResult}
        onDone={handleCompletionDone}
      />
    </ScreenContainer>
  );
}
