import { FileItem, FileType, FilterType } from "@/types/file-system";

// Dynamic import for FileSystem to avoid issues in test environment
let FileSystem: any;
try {
  FileSystem = require("expo-file-system/legacy");
} catch (e) {
  // FileSystem not available in test environment
}

/**
 * Get file type based on extension
 */
export function getFileType(filename: string): FileType {
  const ext = filename.toLowerCase().split(".").pop() || "";
  
  const imageExts = ["jpg", "jpeg", "png", "gif", "bmp", "webp", "svg", "heic"];
  const documentExts = ["pdf", "doc", "docx", "txt", "rtf", "xls", "xlsx", "ppt", "pptx"];
  const videoExts = ["mp4", "mov", "avi", "mkv", "webm", "flv", "wmv"];
  const audioExts = ["mp3", "wav", "aac", "flac", "ogg", "m4a", "wma"];
  
  if (imageExts.includes(ext)) return "image";
  if (documentExts.includes(ext)) return "document";
  if (videoExts.includes(ext)) return "video";
  if (audioExts.includes(ext)) return "audio";
  return "other";
}

/**
 * Format file size to human-readable string
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
}

/**
 * Format timestamp to readable date
 */
export function formatDate(timestamp: number): string {
  const date = new Date(timestamp * 1000);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  
  return date.toLocaleDateString();
}

/**
 * Get files from a directory
 */
export async function getDirectoryContents(dirUri: string): Promise<FileItem[]> {
  try {
    const files = await FileSystem.readDirectoryAsync(dirUri);
    const fileItems: FileItem[] = [];
    
    for (const filename of files) {
      const fileUri = `${dirUri}/${filename}`;
      const info = await FileSystem.getInfoAsync(fileUri);
      
      if (info.exists) {
        fileItems.push({
          uri: fileUri,
          name: filename,
          size: info.size || 0,
          modifiedTime: info.modificationTime || 0,
          isDirectory: info.isDirectory || false,
          type: info.isDirectory ? "other" : getFileType(filename),
          selected: false,
        });
      }
    }
    
    // Sort: directories first, then by name
    return fileItems.sort((a, b) => {
      if (a.isDirectory && !b.isDirectory) return -1;
      if (!a.isDirectory && b.isDirectory) return 1;
      return a.name.localeCompare(b.name);
    });
  } catch (error) {
    console.error("Error reading directory:", error);
    return [];
  }
}

/**
 * Filter files by type
 */
export function filterFiles(files: FileItem[], filter: FilterType): FileItem[] {
  if (filter === "all") return files;
  
  const typeMap: Record<FilterType, FileType | null> = {
    all: null,
    images: "image",
    documents: "document",
    videos: "video",
    audio: "audio",
  };
  
  const targetType = typeMap[filter];
  if (!targetType) return files;
  
  return files.filter((file) => !file.isDirectory && file.type === targetType);
}

/**
 * Calculate total size of selected files
 */
export function calculateTotalSize(files: FileItem[]): number {
  return files.reduce((total, file) => {
    if (file.selected && !file.isDirectory) {
      return total + file.size;
    }
    return total;
  }, 0);
}

/**
 * Get selected files
 */
export function getSelectedFiles(files: FileItem[]): FileItem[] {
  return files.filter((file) => file.selected && !file.isDirectory);
}
