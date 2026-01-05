import { useState, useEffect } from "react";
import {
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  Platform,
} from "react-native";
import * as FileSystem from "expo-file-system/legacy";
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
  getDirectoryContents,
  filterFiles,
  calculateTotalSize,
  getSelectedFiles,
  formatFileSize,
  formatDate,
} from "@/lib/file-system";
import { wipeFiles } from "@/lib/wipe-methods";
import { FileItem, FilterType, WipeProgress, WipeResult, WipeMethod } from "@/types/file-system";

export default function FileBrowserScreen() {
  const colors = useColors();
  const [currentPath, setCurrentPath] = useState(FileSystem.documentDirectory || "");
  const [files, setFiles] = useState<FileItem[]>([]);
  const [filter, setFilter] = useState<FilterType>("all");
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [showProgress, setShowProgress] = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);
  const [wipeProgress, setWipeProgress] = useState<WipeProgress | null>(null);
  const [wipeResult, setWipeResult] = useState<WipeResult | null>(null);
  const [defaultWipeMethod, setDefaultWipeMethod] = useState("standard");
  const [isWiping, setIsWiping] = useState(false);

  // Keep screen awake during wiping
  if (isWiping) {
    useKeepAwake();
  }

  const selectedFiles = getSelectedFiles(files);
  const selectedCount = selectedFiles.length;
  const totalSize = calculateTotalSize(files);
  const filteredFiles = filterFiles(files, filter);

  useEffect(() => {
    loadFiles();
    loadSettings();
  }, [currentPath]);

  const loadFiles = async () => {
    setLoading(true);
    const contents = await getDirectoryContents(currentPath);
    setFiles(contents);
    setLoading(false);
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
    await loadFiles();
    setRefreshing(false);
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

  const navigateToDirectory = (dirUri: string) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setCurrentPath(dirUri);
    setFilter("all");
  };

  const goBack = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    const parentPath = currentPath.split("/").slice(0, -1).join("/");
    if (parentPath) {
      setCurrentPath(parentPath);
    }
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

    const selectedFileUris = selectedFiles.map((f) => f.uri);
    const startTime = Date.now();

    try {
      const result = await wipeFiles(selectedFileUris, method, (progress) => {
        setWipeProgress(progress);
      });

      const timeElapsed = Math.floor((Date.now() - startTime) / 1000);

      setWipeResult({
        filesWiped: result.success,
        totalSize,
        timeElapsed,
        method,
      });

      setShowProgress(false);
      setShowCompletion(true);
    } catch (error) {
      console.error("Error wiping files:", error);
      alert("An error occurred while wiping files. Please try again.");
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
    // Reload files to reflect deleted files
    loadFiles();
  };

  const renderFileItem = ({ item }: { item: FileItem }) => (
    <TouchableOpacity
      onPress={() => {
        if (item.isDirectory) {
          navigateToDirectory(item.uri);
        } else {
          toggleFileSelection(item.uri);
        }
      }}
      activeOpacity={0.7}
      className="flex-row items-center px-4 py-3 border-b border-border"
    >
      {/* Checkbox or folder icon */}
      <View className="w-10 h-10 items-center justify-center mr-3">
        {item.isDirectory ? (
          <IconSymbol name="folder.fill" size={28} color={colors.primary} />
        ) : (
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
        )}
      </View>

      {/* File info */}
      <View className="flex-1">
        <Text className="text-base font-medium text-foreground" numberOfLines={1}>
          {item.name}
        </Text>
        <Text className="text-sm text-muted">
          {item.isDirectory
            ? "Folder"
            : `${formatFileSize(item.size)} • ${formatDate(item.modifiedTime)}`}
        </Text>
      </View>

      {/* Chevron for directories */}
      {item.isDirectory && (
        <IconSymbol name="chevron.right" size={20} color={colors.muted} />
      )}
    </TouchableOpacity>
  );

  return (
    <ScreenContainer>
      {/* Header */}
      <View className="px-4 py-3 border-b border-border bg-surface">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center flex-1">
            {currentPath !== FileSystem.documentDirectory && (
              <TouchableOpacity
                onPress={goBack}
                activeOpacity={0.6}
                className="mr-3"
              >
                <IconSymbol name="chevron.right" size={24} color={colors.foreground} />
              </TouchableOpacity>
            )}
            <Text className="text-lg font-bold text-foreground" numberOfLines={1}>
              SwiftWipe
            </Text>
          </View>
        </View>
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
        {loading ? (
          <View className="flex-1 items-center justify-center">
            <Text className="text-muted">Loading files...</Text>
          </View>
        ) : filteredFiles.length === 0 ? (
          <View className="flex-1 items-center justify-center px-6">
            <Text className="text-muted text-center">
              {filter === "all" ? "No files found" : `No ${filter} found`}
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
