# SwiftWipe - Secure File Deletion App

SwiftWipe is a mobile application that allows users to securely and permanently delete files from their device with military-grade data wiping capabilities.

## Core Philosophy

- **Zero-knowledge architecture**: All processing happens locally on device
- **No network connectivity required or used**
- **No user accounts, no data collection, no telemetry**
- **Complete transparency about deletion methods**
- **User maintains full control over their data destruction**

## Features

### File Selection
- **Document Picker**: Select any file from your device storage
- **Photo Library Access**: Select photos from your gallery
- **Video Library Access**: Select videos from your gallery
- **Multi-select capability**: Choose multiple files at once
- **Filter options**: View by All, Images, Documents, Videos, Audio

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
- Permission request dialogs for media access

### Settings
- Default wipe method selection
- Show/hide hidden files toggle
- Emergency wipe feature toggle
- Verification option toggle
- Dark/light theme toggle

## How to Use

1. **Select Files**: Tap "Select Files" to choose documents from anywhere on your device
2. **Select Photos/Videos**: Tap "Select Photos" or "Select Videos" to access your media library
3. **Review Selection**: Selected files appear in the list with checkboxes
4. **Choose Security Level**: When you tap "Wipe Selected Files", choose your preferred wiping method
5. **Confirm**: Review the warning and tap "Wipe Now" to begin
6. **Wait**: Keep the app open while files are being securely deleted
7. **Complete**: View the summary of wiped files

## Permissions

The app requires the following permissions:

- **Storage Access** (iOS: Document Picker): To select files for deletion
- **Photo Library Access**: To select photos and videos for deletion
- **Media Library Access** (Android): To access and delete media files

**Note**: Permissions are only requested when you try to use the respective features. You can deny permissions if you only want to use certain features.

## Technology Stack

- **Framework**: React Native with Expo SDK 54
- **Language**: TypeScript
- **Styling**: NativeWind (Tailwind CSS for React Native)
- **Storage**: AsyncStorage for settings persistence
- **File System**: Expo FileSystem, Document Picker, and Media Library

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

**Important**: To test file deletion, you need to run the app on a physical device, as file system access is limited in simulators/emulators.

## Project Structure

```
app/
  (tabs)/
    index.tsx        ← File browser screen with picker integration
    settings.tsx     ← Settings screen
components/
  wipe-confirmation-modal.tsx  ← Wipe confirmation UI
  wipe-progress-modal.tsx      ← Progress tracking UI
  wipe-completion-modal.tsx    ← Completion screen UI
lib/
  file-system.ts     ← File system utilities
  file-picker.ts     ← Document and media picker utilities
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

This is a **demonstration implementation** for educational purposes. In a production app:

- File overwriting would need more sophisticated low-level access
- Verification would read back file contents to confirm overwrite
- Flash storage (SSD/eMMC) wear leveling may prevent true overwriting
- Some file systems may cache data or use copy-on-write
- iOS sandboxing limits direct file system access

For maximum security on modern devices with flash storage, consider:
- Full device encryption (already enabled on most modern devices)
- Secure erase commands at the hardware level
- Physical destruction for highly sensitive data

### Platform-Specific Behavior

**iOS**:
- Uses document picker for file selection
- Requires explicit permission for photo library access
- Files are copied to app's cache before wiping
- Original files in Photos app are deleted after wiping

**Android**:
- Uses document picker and media library APIs
- Scoped storage restrictions apply on Android 10+
- May require additional permissions for external storage

## Development Notes

- All file operations happen locally using Expo FileSystem
- No external APIs or network requests are made
- Settings are stored locally using AsyncStorage
- The app works completely offline
- Document picker and media library require native modules

## Known Issues

- Web version has limited file system access
- Simulators/emulators may not support full file access
- Some Android devices may require additional storage permissions

## License

Created by Stagic

## Version

1.1.0 - Added document picker and media library support
