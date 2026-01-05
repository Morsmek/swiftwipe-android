import * as DocumentPicker from "expo-document-picker";
import * as MediaLibrary from "expo-media-library";
import { FileItem } from "@/types/file-system";
import { getFileType } from "./file-system";

/**
 * Pick documents from device storage
 */
export async function pickDocuments(): Promise<FileItem[]> {
  try {
    // Request media library permissions (needed for file access on Android)
    const hasPermission = await checkMediaPermissions();
    if (!hasPermission) {
      const granted = await requestMediaPermissions();
      if (!granted) {
        throw new Error('Storage permission is required to select files. Please enable it in your device settings.');
      }
    }
    
    const result = await DocumentPicker.getDocumentAsync({
      type: "*/*",
      multiple: true,
      copyToCacheDirectory: false,
    });

    if (result.canceled) {
      return [];
    }

    return result.assets.map((asset) => ({
      uri: asset.uri,
      name: asset.name,
      size: asset.size || 0,
      modifiedTime: asset.lastModified ? Math.floor(asset.lastModified / 1000) : 0,
      isDirectory: false,
      type: getFileType(asset.name),
      selected: true, // Auto-select picked files
      source: 'document-picker' as const,
    }));
  } catch (error) {
    console.error("Error picking documents:", error);
    throw error;
  }
}

/**
 * Request media library permissions
 */
export async function requestMediaPermissions(): Promise<boolean> {
  try {
    // Request with write access (true parameter)
    const { status } = await MediaLibrary.requestPermissionsAsync(true);
    return status === "granted";
  } catch (error) {
    console.error("Error requesting media permissions:", error);
    return false;
  }
}

/**
 * Check if media library permissions are granted
 */
export async function checkMediaPermissions(): Promise<boolean> {
  try {
    const { status } = await MediaLibrary.getPermissionsAsync();
    return status === "granted";
  } catch (error) {
    console.error("Error checking media permissions:", error);
    return false;
  }
}

/**
 * Pick photos and videos from media library
 */
export async function pickMediaFiles(mediaType: "photo" | "video" | "all" = "all"): Promise<FileItem[]> {
  try {
    // Check permissions first
    const hasPermission = await checkMediaPermissions();
    if (!hasPermission) {
      const granted = await requestMediaPermissions();
      if (!granted) {
        throw new Error("Media library permission denied");
      }
    }

    // Get media assets
    const album = await MediaLibrary.getAlbumAsync("Camera");
    const assets = await MediaLibrary.getAssetsAsync({
      first: 100,
      mediaType: mediaType === "all" ? undefined : [mediaType === "photo" ? "photo" : "video"],
      sortBy: MediaLibrary.SortBy.modificationTime,
    });

    // Convert to FileItem format
    const fileItems: FileItem[] = [];
    
    for (const asset of assets.assets) {
      // Get asset info to get the actual file URI
      const assetInfo = await MediaLibrary.getAssetInfoAsync(asset);
      
      fileItems.push({
        uri: assetInfo.localUri || asset.uri,
        name: asset.filename,
        size: (assetInfo as any).fileSize || asset.width * asset.height || 0,
        modifiedTime: Math.floor(asset.modificationTime / 1000),
        isDirectory: false,
        type: asset.mediaType === "photo" ? "image" : "video",
        selected: false,
        source: 'media-library' as const,
        assetId: asset.id,
      });
    }

    return fileItems;
  } catch (error) {
    console.error("Error picking media files:", error);
    throw error;
  }
}

/**
 * Delete media library assets
 */
export async function deleteMediaAssets(assetIds: string[]): Promise<boolean> {
  try {
    const hasPermission = await checkMediaPermissions();
    if (!hasPermission) {
      throw new Error("Media library permission required");
    }

    await MediaLibrary.deleteAssetsAsync(assetIds);
    return true;
  } catch (error) {
    console.error("Error deleting media assets:", error);
    throw error;
  }
}
