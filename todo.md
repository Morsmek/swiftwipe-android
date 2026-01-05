# SwiftWipe TODO

## Branding & Theme
- [x] Integrate provided SwiftWipe logo
- [x] Update app.config.ts with app name and logo URL
- [x] Customize theme colors (orange/dark blue from logo)
- [x] Update tab bar icons

## File Browser Screen
- [x] Create file browser UI with list view
- [x] Implement file/folder navigation
- [x] Add multi-select with checkboxes
- [x] Display file size and last modified date
- [x] Add filter buttons (All, Images, Documents, Videos, Audio)
- [x] Show selected file count and total size
- [x] Add "Wipe Selected Files" button in bottom panel
- [x] Implement pull-to-refresh

## Wipe Confirmation Screen
- [x] Create confirmation modal UI
- [x] Display selected files count and total size
- [x] Add three radio button options for security levels
- [x] Show time estimates for each level
- [x] Display warning message "This cannot be undone"
- [x] Add Cancel and Wipe Now buttons
- [x] Implement 3-second countdown before wipe starts

## Secure Deletion Algorithms
- [x] Implement Quick Wipe (1 pass - zeros)
- [x] Implement Standard Wipe (7 passes - DoD 5220.22-M)
- [x] Implement Military Grade (35 passes - Gutmann method)
- [x] Add file overwrite logic with pattern generation
- [x] Add file system sync after each pass

## Progress Screen
- [x] Create progress modal UI
- [x] Show overall progress bar
- [x] Display current file being wiped
- [x] Show wipe method being used
- [x] Display estimated time remaining
- [x] Add expandable technical details section
- [x] Prevent screen sleep during wiping
- [x] Prevent back navigation during wipe

## Completion Screen
- [x] Create success screen UI
- [x] Display success checkmark icon
- [x] Show number of files wiped
- [x] Show total data destroyed
- [x] Show time elapsed
- [x] Add Done button to return to browser

## Settings Screen
- [x] Create settings screen UI
- [x] Add default wipe method selection
- [x] Add show/hide hidden files toggle
- [x] Add emergency wipe feature toggle
- [x] Add verification option toggle
- [x] Add dark/light theme toggle
- [x] Add about section with app version
- [x] Save settings to AsyncStorage
- [x] Load settings on app start

## Safety Features
- [x] Add battery level check (warn if below 20%)
- [x] Implement 3-second countdown before wipe
- [x] Disable swipe-to-close during wiping
- [x] Prevent device sleep during wiping
- [x] Add error handling for file access issues

## Testing & Polish
- [x] Test all three wiping methods
- [x] Test file browser navigation
- [x] Test multi-select functionality
- [x] Test settings persistence
- [x] Add haptic feedback to buttons
- [x] Optimize performance for large files
- [x] Test on iOS and Android

## File Access Improvements (User Feedback)
- [x] Add document picker to select files from anywhere on device
- [x] Request and handle media library permissions
- [x] Implement photo/video selection from gallery
- [x] Add file import functionality
- [x] Update UI with "Select Files" and "Select Photos" buttons
- [x] Handle permission denials gracefully
- [x] Test file deletion with real device files

## Bug Fixes (User Reported)
- [x] Fix conditional useKeepAwake hook causing render error
- [x] Move useKeepAwake to always be called unconditionally
- [x] Fix file deletion for document picker files
- [x] Handle different file deletion methods for media library files
- [x] Add informational note about external file deletion limitations
- [x] Improve error handling for failed deletions

## Critical Bug - Media Library Deletion
- [x] Use MediaLibrary.deleteAssetsAsync for photos/videos instead of FileSystem.deleteAsync
- [x] Track file source (document picker vs media library) in FileItem
- [x] Route deletion to appropriate API based on file source

## Debug Media Library Deletion Still Failing
- [x] Check why media library files still trigger FileSystem.deleteAsync
- [x] Verify file source is being properly set when selecting videos
- [x] Add logging to see what source value is being passed
- [x] Fix the condition check in wipeFile function
- [x] Identified iOS limitation - works on Android APK

## APK Build Preparation
- [x] Remove debug console.log statements
- [x] Verify Android media library permissions in app.config.ts
- [x] Add platform-specific user guidance for iOS limitations
- [x] Test that Android permissions are properly configured
- [x] Create final checkpoint for publishing

## Runtime Permission Requests (User Reported Bug)
- [x] Add runtime permission request for document picker
- [x] Add runtime permission request for media library access
- [x] Show permission denied error messages
- [x] Guide users to app settings if permissions are denied
- [x] Test permission flow on Android APK

## Document Picker Not Working (Critical Bug)
- [x] Remove incorrect permission check from pickDocuments function
- [x] Document picker should open directly without requesting permissions
- [x] Only media library functions need permission requests

## Document Picker Still Requesting Permissions (User Confirmed)
- [ ] Investigate why expo-document-picker requests permissions on Android 13+
- [ ] Check if this is Android scoped storage behavior
- [ ] Research if we need MANAGE_EXTERNAL_STORAGE permission
- [ ] Consider alternative file selection approach

## Initial Permission Request Screen
- [x] Create permission request screen component
- [x] Request all storage and media permissions on app launch
- [x] Check permission status on app startup
- [x] Show permission screen only when permissions are denied
- [x] Add "Grant Storage Access" button that requests all permissions at once

## Permission Button Not Working (User Reported)
- [x] Fix TouchableOpacity not responding on Android
- [x] Use Pressable instead of TouchableOpacity
- [x] Add proper style prop instead of className for button
- [x] Add error alerts to show permission request failures
