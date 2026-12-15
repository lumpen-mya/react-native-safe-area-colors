---
name: react-native-safe-area-colors
description: Color the status bar area (top safe area inset) and the bottom safe area (iOS home indicator, Android navigation bar) per screen in React Native, Expo or bare, iOS and Android, with automatic light/dark status bar icons. Use when the user wants to change the status bar background color (StatusBar backgroundColor does nothing on iOS and is ignored with Android 15 edge-to-edge), color the notch or home indicator area, give the top and bottom safe areas different colors, match the status bar to a header or page background, or set these colors per screen with React Navigation or Expo Router.
---

# react-native-safe-area-colors

Pure JS; depends only on `react-native-safe-area-context`. Works in Expo Go.

## Install

```sh
npm install react-native-safe-area-colors react-native-safe-area-context
# Expo
npx expo install react-native-safe-area-colors react-native-safe-area-context
```

## Setup (once, at the root)

Put the provider outside `NavigationContainer`, or in Expo Router's `app/_layout.tsx`:

```tsx
import { SafeAreaColorsProvider } from 'react-native-safe-area-colors';

<SafeAreaColorsProvider top="#FFFFFF" bottom="#FFFFFF">{children}</SafeAreaColorsProvider>
```

## Per screen

```tsx
import { SafeAreaColors, useSafeAreaColors } from 'react-native-safe-area-colors';

<SafeAreaColors top="#1E3A8A" bottom="#F5F5F5" />
// or
useSafeAreaColors({ top: '#1E3A8A', bottom: '#F5F5F5' });
```

Colors are restored when the screen unmounts. For screens that stay mounted (tabs), apply only while focused:

```tsx
useSafeAreaColors({ top: '#000' }, { enabled: useIsFocused() });
```

Force the icon style when the automatic choice is wrong: `<SafeAreaColors top="#FFD400" barStyle="light-content" />`.

## Rules

- Android bottom color needs edge-to-edge: on by default in Expo SDK 54+; on RN 0.81+ set `edgeToEdgeEnabled=true` in `android/gradle.properties`; older apps use `react-native-edge-to-edge`. The Android status bar color works either way.
- A field a screen leaves out falls back to earlier screens, then to the provider. Omitted everywhere means that inset is not painted.
- The provider renders a `<StatusBar>`; pass `manageStatusBar={false}` to control it yourself.
- Remove any `StatusBar backgroundColor` or colored `SafeAreaView` edge used for the same purpose, or they will fight.
- Not for padding content away from the notch: use `react-native-safe-area-context` insets for layout.

Docs: https://github.com/lumpen-mya/react-native-safe-area-colors#readme
