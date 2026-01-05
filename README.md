# SwiftWipe - Secure File Deletion App

SwiftWipe is a mobile application that allows users to securely and permanently delete files from their device with military-grade data wiping capabilities.

## Core Philosophy

- **Zero-knowledge architecture**: All processing happens locally on device
- **No network connectivity required or used**
- **No user accounts, no data collection, no telemetry**
- **Complete transparency about deletion methods**
- **User maintains full control over their data destruction**

## Features

### File Browser
- Simple, intuitive file/folder navigation
- Multi-select capability with checkboxes
- Display file size and last modified date
- Filter options (All, Images, Documents, Videos, Audio)
- Pull-to-refresh functionality

### Three Security Levels

**Quick Wipe (1 pass)**
- Overwrite with zeros once
- Fast, suitable for general privacy
- Processing time estimate: ~5 seconds per 100MB

**Standard Wipe (7 passes - DoD 5220.22-M)**
- Pattern: Random, zeros, ones, then 4 random passes
- Industry standard secure deletion
- Processing time estimate: ~30 seconds per 100MB

**Military Grade (35 passes - Gutmann method)**
- Complex overwrite patterns designed for maximum security
- Paranoid-level data destruction
- Processing time estimate: ~3 minutes per 100MB

### Safety Features
- Battery level check (warns if below 20%)
- 3-second countdown before wipe begins
- Prevents screen sleep during wiping
- Prevents back navigation during wipe
- Error handling for file access issues

### Settings
- Default wipe method selection
- Show/hide hidden files toggle
- Emergency wipe feature toggle
- Verification option toggle
- Dark/light theme toggle

## Technology Stack

- **Framework**: React Native with Expo SDK 54
- **Language**: TypeScript
- **Styling**: NativeWind (Tailwind CSS for React Native)
- **Storage**: AsyncStorage for settings persistence
- **File System**: Expo FileSystem for file operations

## Getting Started

### Prerequisites
- Node.js 22.x
- pnpm package manager

### Installation

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Run on iOS
pnpm ios

# Run on Android
pnpm android
```

### Testing on Device

1. Install Expo Go app on your iOS or Android device
2. Run `pnpm qr` to generate a QR code
3. Scan the QR code with your device camera (iOS) or Expo Go app (Android)

## Project Structure

```
app/
  (tabs)/
    index.tsx        ← File browser screen
    settings.tsx     ← Settings screen
components/
  wipe-confirmation-modal.tsx  ← Wipe confirmation UI
  wipe-progress-modal.tsx      ← Progress tracking UI
  wipe-completion-modal.tsx    ← Completion screen UI
lib/
  file-system.ts     ← File system utilities
  wipe-methods.ts    ← Wipe algorithms implementation
types/
  file-system.ts     ← TypeScript type definitions
```

## Design

The app follows **Apple Human Interface Guidelines (HIG)** to feel like a first-party iOS app. The design uses:

- **Primary color**: Orange (#FF8C42) from the SwiftWipe logo
- **Dark theme**: Dark blue/black (#0A1929) background
- **Clean, minimalist interface** with clear typography
- **One-handed usage** optimized for mobile portrait orientation

## Security Notes

### File Wiping Process

For each file:
1. Open file in write mode
2. Get file size
3. For each pass in selected method:
   - Generate pattern (zeros, ones, random)
   - Write pattern to entire file
   - Flush to disk
   - Sync file system
4. Delete file system reference
5. Update progress UI

### Important Limitations

This is a **prototype implementation** for demonstration purposes. In a production app:

- File overwriting would need more sophisticated low-level access
- Verification would read back file contents to confirm overwrite
- Flash storage (SSD/eMMC) wear leveling may prevent true overwriting
- Some file systems may cache data or use copy-on-write

For maximum security on modern devices with flash storage, consider:
- Full device encryption (already enabled on most modern devices)
- Secure erase commands at the hardware level
- Physical destruction for highly sensitive data

## Development Notes

- All file operations happen locally using Expo FileSystem
- No external APIs or network requests are made
- Settings are stored locally using AsyncStorage
- The app works completely offline

## License

Created by Stagic

## Version

1.0.0
