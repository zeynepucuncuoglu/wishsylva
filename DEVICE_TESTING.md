# Real-device testing checklist

Run on the deployed site (HTTPS) before launch, and again after major
changes. Record the device, OS and browser version, the date, and the
result for each item. Use real photos from the device's camera roll.

## Devices and browsers

| #   | Device                                                      | Browser                  | Notes                                  |
| --- | ----------------------------------------------------------- | ------------------------ | -------------------------------------- |
| 1   | iPhone (recent iOS)                                         | Safari                   | Main target; also as a home-screen app |
| 2   | Older iPhone with less memory (for example iPhone 11 or SE) | Safari                   | Memory and performance                 |
| 3   | iPad                                                        | Safari                   | Touch on a large screen                |
| 4   | Android phone                                               | Chrome                   | HEIC rejection, share sheet            |
| 5   | Mac                                                         | Safari                   | Native HEIC on desktop                 |
| 6   | Mac or Windows                                              | Chrome, Edge, Firefox    | Desktop flows                          |
| 7   | Any of the above                                            | Private/incognito window | Storage unavailable or temporary       |

## 1. First visit and loading

- [ ] The loading screen appears without flicker on a slow connection
      (for example Low Data Mode or a weak mobile signal).
- [ ] The favicon (pixel sparkle) shows in the tab. On iPhone, "Add to
      Home Screen" shows the sparkle icon.
- [ ] The welcome page fits the screen in portrait and landscape; the
      Privacy and Licenses links at the bottom can be tapped.

## 2. Adding photos

- [ ] JPEG, PNG and screenshots from the camera roll are added.
- [ ] **HEIC (Safari, iPhone and Mac):** a HEIC photo straight from the
      camera (camera format "High Efficiency") is added, shows the right
      orientation, and exports correctly. This is the only way HEIC works.
- [ ] **HEIC (Chrome, Firefox, Edge):** the message "This browser can't
      open HEIC photos…" appears, and other photos in the same selection
      are still added.
- [ ] Choosing 50 photos at once: progress is shown, the page stays
      responsive, and nothing crashes.
- [ ] A photo over 20 MB and a non-image file are rejected with clear
      messages.
- [ ] Portrait photos with EXIF rotation appear upright.

## 3. Editing (touch)

- [ ] Drag photos onto the phone; resize and rotate with the handles.
- [ ] Pinch to zoom and pan the workspace; the page itself does not zoom
      or scroll unexpectedly.
- [ ] Crop, Copy, Delete, Front, Raise, Lower and Back work on the
      selected photo.
- [ ] Undo and redo work after several quick edits.
- [ ] Fit shows all photos with the phone centered.
- [ ] Rotate the device while editing: the layout adapts and no photo
      moves on the board.

## 4. Saving and restoring

- [ ] Reload the editor: all photos and placements return.
- [ ] Close the tab and reopen the site: the last project opens.
- [ ] Saved projects: create a second project, switch between them,
      delete one.
- [ ] Private window: the "Saving is unavailable" or temporary-storage
      behavior is explained and nothing breaks.
- [ ] Open the same project in two tabs and edit both: the second tab
      shows the conflict message instead of overwriting.
- [ ] Home-screen app on iPhone: projects persist across launches.

## 5. Export

- [ ] Choose the phone being tested in "Choose your phone" (or Custom
      size with its resolution). Export produces a PNG at exactly that
      resolution, matching the screen layout.
- [ ] The exported PNG has no notch, Dynamic Island, camera hole, Home
      button, frame or rounded corners.
- [ ] Set the PNG as the wallpaper: note how the system crops, scales or
      shifts it (lock screen and home screen), and whether the parallax or
      "perspective zoom" setting changes that.
- [ ] Download saves the file (Files app on iPhone, Downloads on desktop).
- [ ] Share opens the system share sheet (iPhone, Android); "Save Image"
      puts it in Photos, and it can be set as the wallpaper.
- [ ] Export with 50 large photos placed on the board succeeds on the
      older iPhone (#2) without the tab reloading.

## 6. Memory and performance (older iPhone)

- [ ] Export at the largest registry size (Galaxy S21 Ultra,
      1440 × 3200) and at the largest custom size (2898 × 2898) with 50
      large photos on the screen on the older iPhone (#2). The size limits
      bound the export canvas (about 34 MB) but do not guarantee that a
      memory-constrained Safari tab survives: record the result.

- [ ] Add 50 large photos (12 MP or more), place them all, edit for a few
      minutes, then export. Note any tab reloads ("A problem repeatedly
      occurred") or long freezes.
- [ ] Switch to another app and back during editing: the project is intact.

## 7. Recovery and offline

- [ ] Open the welcome page, turn on airplane mode, then tap "Create my
      vision board" on a fresh load: the "This page couldn't be opened"
      screen appears. Turn the network back on and tap Reload; the editor
      opens with the photos intact.
- [ ] After a new deployment, an already open tab that opens the editor
      either works or shows the recovery screen, never a blank page.

## 8. Accessibility

- [ ] VoiceOver (iOS and macOS): the welcome page, upload messages,
      dialogs, the legal pages and the recovery screen are read sensibly.
- [ ] Keyboard only (desktop): every control outside the canvas can be
      reached and used, and focus is always visible.
- [ ] With "Reduce Motion" on, loaders and fireflies do not animate.
- [ ] Text zoomed to 200%: no content is cut off on the welcome page or the
      legal pages.

## 9. Privacy

- [ ] Browser developer tools (desktop): the Network tab shows requests
      only to the site's own domain while adding photos, editing and
      exporting; no cookies are set (Application/Storage tab).
