import { describe, it, expect } from "vitest";
import {
  getFileType,
  formatFileSize,
  formatDate,
  filterFiles,
  calculateTotalSize,
  getSelectedFiles,
} from "../file-system";
import { FileItem, FilterType } from "@/types/file-system";

describe("file-system utilities", () => {
  describe("getFileType", () => {
    it("should identify image files", () => {
      expect(getFileType("photo.jpg")).toBe("image");
      expect(getFileType("image.png")).toBe("image");
      expect(getFileType("pic.gif")).toBe("image");
    });

    it("should identify document files", () => {
      expect(getFileType("document.pdf")).toBe("document");
      expect(getFileType("file.docx")).toBe("document");
      expect(getFileType("sheet.xlsx")).toBe("document");
    });

    it("should identify video files", () => {
      expect(getFileType("video.mp4")).toBe("video");
      expect(getFileType("movie.mov")).toBe("video");
      expect(getFileType("clip.avi")).toBe("video");
    });

    it("should identify audio files", () => {
      expect(getFileType("song.mp3")).toBe("audio");
      expect(getFileType("track.wav")).toBe("audio");
      expect(getFileType("audio.aac")).toBe("audio");
    });

    it("should return other for unknown types", () => {
      expect(getFileType("file.xyz")).toBe("other");
      expect(getFileType("noextension")).toBe("other");
    });
  });

  describe("formatFileSize", () => {
    it("should format bytes correctly", () => {
      expect(formatFileSize(0)).toBe("0 B");
      expect(formatFileSize(500)).toBe("500.00 B");
    });

    it("should format kilobytes correctly", () => {
      expect(formatFileSize(1024)).toBe("1.00 KB");
      expect(formatFileSize(5120)).toBe("5.00 KB");
    });

    it("should format megabytes correctly", () => {
      expect(formatFileSize(1048576)).toBe("1.00 MB");
      expect(formatFileSize(10485760)).toBe("10.00 MB");
    });

    it("should format gigabytes correctly", () => {
      expect(formatFileSize(1073741824)).toBe("1.00 GB");
    });
  });

  describe("formatDate", () => {
    it("should format today correctly", () => {
      const now = Math.floor(Date.now() / 1000);
      expect(formatDate(now)).toBe("Today");
    });

    it("should format yesterday correctly", () => {
      const yesterday = Math.floor(Date.now() / 1000) - 86400;
      expect(formatDate(yesterday)).toBe("Yesterday");
    });

    it("should format days ago correctly", () => {
      const threeDaysAgo = Math.floor(Date.now() / 1000) - 86400 * 3;
      expect(formatDate(threeDaysAgo)).toBe("3 days ago");
    });
  });

  describe("filterFiles", () => {
    const mockFiles: FileItem[] = [
      {
        uri: "/test/image.jpg",
        name: "image.jpg",
        size: 1024,
        modifiedTime: 0,
        isDirectory: false,
        type: "image",
        selected: false,
      },
      {
        uri: "/test/document.pdf",
        name: "document.pdf",
        size: 2048,
        modifiedTime: 0,
        isDirectory: false,
        type: "document",
        selected: false,
      },
      {
        uri: "/test/video.mp4",
        name: "video.mp4",
        size: 4096,
        modifiedTime: 0,
        isDirectory: false,
        type: "video",
        selected: false,
      },
      {
        uri: "/test/folder",
        name: "folder",
        size: 0,
        modifiedTime: 0,
        isDirectory: true,
        type: "other",
        selected: false,
      },
    ];

    it("should return all files when filter is all", () => {
      const result = filterFiles(mockFiles, "all");
      expect(result).toHaveLength(4);
    });

    it("should filter images correctly", () => {
      const result = filterFiles(mockFiles, "images");
      expect(result).toHaveLength(1);
      expect(result[0].type).toBe("image");
    });

    it("should filter documents correctly", () => {
      const result = filterFiles(mockFiles, "documents");
      expect(result).toHaveLength(1);
      expect(result[0].type).toBe("document");
    });

    it("should filter videos correctly", () => {
      const result = filterFiles(mockFiles, "videos");
      expect(result).toHaveLength(1);
      expect(result[0].type).toBe("video");
    });

    it("should exclude directories from filtered results", () => {
      const result = filterFiles(mockFiles, "images");
      expect(result.every((f) => !f.isDirectory)).toBe(true);
    });
  });

  describe("calculateTotalSize", () => {
    const mockFiles: FileItem[] = [
      {
        uri: "/test/file1.txt",
        name: "file1.txt",
        size: 1000,
        modifiedTime: 0,
        isDirectory: false,
        type: "document",
        selected: true,
      },
      {
        uri: "/test/file2.txt",
        name: "file2.txt",
        size: 2000,
        modifiedTime: 0,
        isDirectory: false,
        type: "document",
        selected: true,
      },
      {
        uri: "/test/file3.txt",
        name: "file3.txt",
        size: 3000,
        modifiedTime: 0,
        isDirectory: false,
        type: "document",
        selected: false,
      },
    ];

    it("should calculate total size of selected files", () => {
      const total = calculateTotalSize(mockFiles);
      expect(total).toBe(3000);
    });

    it("should return 0 for no selected files", () => {
      const files = mockFiles.map((f) => ({ ...f, selected: false }));
      const total = calculateTotalSize(files);
      expect(total).toBe(0);
    });
  });

  describe("getSelectedFiles", () => {
    const mockFiles: FileItem[] = [
      {
        uri: "/test/file1.txt",
        name: "file1.txt",
        size: 1000,
        modifiedTime: 0,
        isDirectory: false,
        type: "document",
        selected: true,
      },
      {
        uri: "/test/file2.txt",
        name: "file2.txt",
        size: 2000,
        modifiedTime: 0,
        isDirectory: false,
        type: "document",
        selected: false,
      },
      {
        uri: "/test/folder",
        name: "folder",
        size: 0,
        modifiedTime: 0,
        isDirectory: true,
        type: "other",
        selected: true,
      },
    ];

    it("should return only selected non-directory files", () => {
      const selected = getSelectedFiles(mockFiles);
      expect(selected).toHaveLength(1);
      expect(selected[0].name).toBe("file1.txt");
    });

    it("should return empty array when no files selected", () => {
      const files = mockFiles.map((f) => ({ ...f, selected: false }));
      const selected = getSelectedFiles(files);
      expect(selected).toHaveLength(0);
    });
  });
});
