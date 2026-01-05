# SwiftWipe Mobile App Interface Design

## Design Philosophy
SwiftWipe follows the **Apple Human Interface Guidelines (HIG)** to feel like a first-party iOS app. The design emphasizes:
- **Zero-knowledge architecture**: All processing happens locally on device
- **Trust and transparency**: Clear communication about deletion methods
- **Safety first**: Multiple confirmations before destructive actions
- **Clean minimalism**: Stagic brand aesthetic with dark blues/blacks and green accents

## Mobile Portrait Orientation (9:16)
All screens are designed for **one-handed usage** in portrait mode, following mainstream iOS mobile app design standards.

## Color Scheme
Based on the SwiftWipe logo (orange/dark blue swirl):
- **Primary**: Orange (#FF8C42) - from logo swirl
- **Background**: Dark blue/black (#0A1929) - dark theme default
- **Surface**: Slightly lighter dark (#1A2332)
- **Foreground**: White/light gray (#ECEDEE)
- **Success**: Green (#22C55E) - for completion states
- **Warning**: Amber (#F59E0B) - for battery warnings
- **Error**: Red (#EF4444) - for destructive actions
- **Muted**: Gray (#9BA1A6) - for secondary text

## Screen List

### 1. File Browser (Main Screen)
**Primary Content:**
- File/folder list with icons, names, sizes, and last modified dates
- Multi-select checkboxes
- Filter buttons (All, Images, Documents, Videos, Audio)
- Selected file count and total size display

**Functionality:**
- Navigate folders by tapping
- Multi-select files with checkboxes
- Filter by file type
- Show/hide hidden files (from settings)
- Pull-to-refresh to reload

**Layout:**
- Top: Navigation bar with "SwiftWipe" title and settings icon
- Middle: File list (70% of screen)
- Bottom: Selection panel with count, size, and "Wipe Selected Files" button

### 2. Wipe Confirmation Screen
**Primary Content:**
- Number of files selected
- Total size to be wiped
- Three radio button options for security levels
- Estimated time for each level
- Warning message

**Functionality:**
- Select wipe method (Quick/Standard/Military)
- Show time estimates based on file size
- Display clear warning: "This cannot be undone"
- Cancel or proceed to wipe

**Layout:**
- Top: "Confirm Wipe" title
- Middle: File count, size, security level options
- Bottom: "Cancel" and "Wipe Now" buttons

### 3. Progress Screen
**Primary Content:**
- Overall progress bar
- Current file being wiped
- Wipe method being used
- Estimated time remaining
- Technical details (expandable)

**Functionality:**
- Real-time progress updates
- Prevent screen sleep
- Prevent back navigation during wipe
- Show current pass and pattern (in technical details)

**Layout:**
- Top: "Wiping Files..." title
- Middle: Large circular progress indicator, file name, method
- Bottom: Time remaining, expandable technical details

### 4. Completion Screen
**Primary Content:**
- Success confirmation with checkmark
- Number of files wiped
- Total data destroyed
- Time elapsed

**Functionality:**
- Display success state
- Return to file browser

**Layout:**
- Center: Large success icon (green checkmark)
- Middle: Statistics (files, data, time)
- Bottom: "Done" button

### 5. Settings Screen
**Primary Content:**
- Default wipe method selection
- Show/hide hidden files toggle
- Emergency wipe feature toggle
- Verification option toggle
- Dark/light theme toggle
- About section (app version, Stagic branding)

**Functionality:**
- Save preferences to AsyncStorage
- Apply settings immediately

**Layout:**
- Standard iOS settings list with sections
- Grouped settings with clear labels

## Key User Flows

### Flow 1: Basic File Wipe
1. User opens app → File Browser screen
2. User selects files by tapping checkboxes
3. Bottom panel shows selected count and size
4. User taps "Wipe Selected Files" button
5. → Wipe Confirmation screen appears
6. User selects security level (default from settings)
7. User taps "Wipe Now" button
8. 3-second countdown appears
9. → Progress screen shows wiping status
10. Files are overwritten and deleted
11. → Completion screen shows success
12. User taps "Done" → back to File Browser

### Flow 2: Filter Files
1. User is on File Browser screen
2. User taps filter button (e.g., "Images")
3. File list updates to show only images
4. User can select and wipe filtered files

### Flow 3: Change Settings
1. User taps settings icon in top-right
2. → Settings screen appears
3. User toggles preferences (e.g., default wipe method)
4. Settings are saved automatically
5. User navigates back to File Browser

### Flow 4: Battery Warning
1. User selects files and taps "Wipe Selected Files"
2. App checks battery level
3. If below 20%, warning sheet appears
4. User can cancel or proceed anyway

## Design Patterns

### Navigation
- Tab bar at bottom with two tabs: "Files" and "Settings"
- Modal sheets for confirmation and progress screens
- Standard iOS back button for navigation

### Buttons
- Primary action: Orange background, white text, rounded
- Secondary action: Transparent with border, orange text
- Destructive action: Red background, white text, rounded

### Lists
- iOS-style grouped lists with separators
- Swipe actions for quick operations (if needed)
- Checkboxes for multi-select

### Feedback
- Haptic feedback on button taps
- Loading indicators during operations
- Toast messages for errors

## Technical Notes
- Use Expo FileSystem for file access
- Use AsyncStorage for settings persistence
- Use expo-haptics for feedback
- Use expo-keep-awake during wiping
- No network connectivity required or used
