export type FileType = "image" | "document" | "video" | "audio" | "other";

export interface FileItem {
  uri: string;
  name: string;
  size: number;
  modifiedTime: number;
  isDirectory: boolean;
  type: FileType;
  selected: boolean;
  source?: 'document-picker' | 'media-library' | 'file-system';
  assetId?: string; // For media library files
}

export type FilterType = "all" | "images" | "documents" | "videos" | "audio";

export interface WipeMethod {
  id: "quick" | "standard" | "military";
  name: string;
  description: string;
  passes: number;
  estimatePerMB: number; // seconds per MB
}

export interface WipeProgress {
  currentFile: string;
  currentFileIndex: number;
  totalFiles: number;
  currentPass: number;
  totalPasses: number;
  bytesProcessed: number;
  totalBytes: number;
  startTime: number;
  method: WipeMethod;
}

export interface WipeResult {
  filesWiped: number;
  totalSize: number;
  timeElapsed: number;
  method: WipeMethod;
}
