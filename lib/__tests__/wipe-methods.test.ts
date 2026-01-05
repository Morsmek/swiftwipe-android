import { describe, it, expect } from "vitest";
import {
  WIPE_METHODS,
  getWipeMethod,
  calculateEstimatedTime,
  formatTime,
} from "../wipe-methods";

describe("wipe-methods utilities", () => {
  describe("WIPE_METHODS", () => {
    it("should have three wipe methods", () => {
      expect(WIPE_METHODS).toHaveLength(3);
    });

    it("should have quick wipe method", () => {
      const quick = WIPE_METHODS.find((m) => m.id === "quick");
      expect(quick).toBeDefined();
      expect(quick?.passes).toBe(1);
    });

    it("should have standard wipe method", () => {
      const standard = WIPE_METHODS.find((m) => m.id === "standard");
      expect(standard).toBeDefined();
      expect(standard?.passes).toBe(7);
    });

    it("should have military wipe method", () => {
      const military = WIPE_METHODS.find((m) => m.id === "military");
      expect(military).toBeDefined();
      expect(military?.passes).toBe(35);
    });
  });

  describe("getWipeMethod", () => {
    it("should return correct method by id", () => {
      const quick = getWipeMethod("quick");
      expect(quick.id).toBe("quick");
      expect(quick.passes).toBe(1);
    });

    it("should return standard method for invalid id", () => {
      const fallback = getWipeMethod("invalid");
      expect(fallback.id).toBe("standard");
    });
  });

  describe("calculateEstimatedTime", () => {
    it("should calculate time for quick wipe", () => {
      const quick = getWipeMethod("quick");
      const bytes = 100 * 1024 * 1024; // 100MB
      const time = calculateEstimatedTime(bytes, quick);
      expect(time).toBe(5); // ~5 seconds per 100MB
    });

    it("should calculate time for standard wipe", () => {
      const standard = getWipeMethod("standard");
      const bytes = 100 * 1024 * 1024; // 100MB
      const time = calculateEstimatedTime(bytes, standard);
      expect(time).toBe(30); // ~30 seconds per 100MB
    });

    it("should calculate time for military wipe", () => {
      const military = getWipeMethod("military");
      const bytes = 100 * 1024 * 1024; // 100MB
      const time = calculateEstimatedTime(bytes, military);
      expect(time).toBe(180); // ~3 minutes per 100MB
    });

    it("should handle zero bytes", () => {
      const quick = getWipeMethod("quick");
      const time = calculateEstimatedTime(0, quick);
      expect(time).toBe(0);
    });

    it("should scale with file size", () => {
      const quick = getWipeMethod("quick");
      const time1 = calculateEstimatedTime(100 * 1024 * 1024, quick);
      const time2 = calculateEstimatedTime(200 * 1024 * 1024, quick);
      expect(time2).toBeGreaterThan(time1);
      expect(time2).toBeCloseTo(time1 * 2, 0);
    });
  });

  describe("formatTime", () => {
    it("should format seconds correctly", () => {
      expect(formatTime(30)).toBe("30s");
      expect(formatTime(45)).toBe("45s");
    });

    it("should format minutes and seconds correctly", () => {
      expect(formatTime(60)).toBe("1m 0s");
      expect(formatTime(90)).toBe("1m 30s");
      expect(formatTime(125)).toBe("2m 5s");
    });

    it("should format hours, minutes correctly", () => {
      expect(formatTime(3600)).toBe("1h 0m");
      expect(formatTime(3660)).toBe("1h 1m");
      expect(formatTime(7200)).toBe("2h 0m");
    });

    it("should handle zero", () => {
      expect(formatTime(0)).toBe("0s");
    });
  });
});
