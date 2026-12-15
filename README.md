# react-native-safe-area-colors

**Color the status bar area and the bottom safe area per screen in React Native — Expo or bare, iOS and Android.**

```tsx
<SafeAreaColors top="#1E3A8A" bottom="#F5F5F5" />
```

- Status bar area (top inset) and bottom inset (iOS home indicator, Android navigation bar) get their own colors.
- Works even when the screen has a header: the colors are drawn over the insets, not behind your content.
- Status bar icons switch to light/dark automatically based on the top color.
- Per screen, with automatic restore when the screen unmounts or loses focus.
- Pure JavaScript. No native code, no `pod install`, works in Expo Go.

## When to use

Reach for this package when the task sounds like:

- "Change the status bar background color on this screen" / "make the top safe area blue on the login screen"
- "Color the area behind the iPhone home indicator" / "set the Android navigation bar color per screen"
- "The notch area is white but my header is dark" / "the bottom inset doesn't match my tab bar"
- "Status bar icons are unreadable on a dark header" (light/dark icons are picked automatically)
- "`StatusBar backgroundColor` does nothing on iOS" or "doesn't work with edge-to-edge on Android"

Not for: measuring insets (use `react-native-safe-area-context` directly) or padding content away from the notch.

```sh
npm install react-native-safe-area-colors react-native-safe-area-context
```

For coding agents (Claude Code, Codex, Cursor, …), install the agent skill so the agent knows when and how to use it:

```sh
npx skills add lumpen-mya/react-native-safe-area-colors
```

## Install

```sh
npm install react-native-safe-area-colors react-native-safe-area-context
# or
npx expo install react-native-safe-area-colors react-native-safe-area-context
```

## Setup (once)

Wrap your app (outside your navigator):

```tsx
import { SafeAreaColorsProvider } from 'react-native-safe-area-colors';

export default function App() {
  return (
    <SafeAreaColorsProvider top="#FFFFFF" bottom="#FFFFFF">
      <NavigationContainer>{/* ... */}</NavigationContainer>
    </SafeAreaColorsProvider>
  );
}
```

Expo Router — in `app/_layout.tsx`:

```tsx
export default function RootLayout() {
  return (
    <SafeAreaColorsProvider top="#FFFFFF" bottom="#FFFFFF">
      <Stack />
    </SafeAreaColorsProvider>
  );
}
```

Provider props are the app-wide defaults. Omit them to leave the insets untouched (your page background shows through).

### Android: enable edge-to-edge

To color the bottom (navigation bar) area on Android, the app must draw edge-to-edge:

| Setup | What to do |
| --- | --- |
| Expo SDK 54+ | Nothing. Edge-to-edge is on by default. |
| Expo SDK 52–53 | Add the [`react-native-edge-to-edge`](https://github.com/zoontek/react-native-edge-to-edge) config plugin. |
| React Native 0.81+ (bare) | Set `edgeToEdgeEnabled=true` in `android/gradle.properties`. |
| React Native < 0.81 (bare) | Install `react-native-edge-to-edge`. |

Without edge-to-edge the status bar color still works on Android (set natively via `StatusBar`), only the bottom bar is left alone. iOS always works.

## Per screen

```tsx
import { SafeAreaColors } from 'react-native-safe-area-colors';

function ProfileScreen() {
  return (
    <>
      <SafeAreaColors top="#1E3A8A" bottom="#F5F5F5" />
      {/* screen content */}
    </>
  );
}
```

Or as a hook:

```tsx
import { useSafeAreaColors } from 'react-native-safe-area-colors';

useSafeAreaColors({ top: '#1E3A8A', bottom: '#F5F5F5' });
```

Fields you leave out fall back to the previous screen / provider defaults. When the screen unmounts the previous colors come back.

### Tabs and screens that stay mounted

Pass `enabled` so only the focused screen applies its colors:

```tsx
import { useIsFocused } from '@react-navigation/native'; // also works in Expo Router

const isFocused = useIsFocused();
useSafeAreaColors({ top: '#000000' }, { enabled: isFocused });
```

### Status bar icon color

Picked automatically from `top` (white icons on dark colors, dark icons on light colors). Override with `barStyle`:

```tsx
<SafeAreaColors top="#FFD400" barStyle="light-content" />
```

### Match the page background

Use the same color for the page and the insets:

```tsx
const bg = '#F5F5F5';
return (
  <View style={{ flex: 1, backgroundColor: bg }}>
    <SafeAreaColors top={bg} bottom={bg} />
  </View>
);
```

### Dark mode

```tsx
const scheme = useColorScheme();
<SafeAreaColorsProvider top={scheme === 'dark' ? '#000' : '#fff'} bottom={scheme === 'dark' ? '#000' : '#fff'}>
```

### WebView pages

For safe area insets and theme inside the page itself, see [`react-native-webview-native-feel`](https://github.com/lumpen-mya/react-native-webview-native-feel). To match the bars to the page:

Let the web page report its background color:

```tsx
const [bg, setBg] = useState<string>();
useSafeAreaColors({ top: bg, bottom: bg });

<WebView
  injectedJavaScript={`window.ReactNativeWebView.postMessage(JSON.stringify({ bg: getComputedStyle(document.body).backgroundColor })); true;`}
  onMessage={(e) => setBg(JSON.parse(e.nativeEvent.data).bg)}
/>
```

## API

### `<SafeAreaColorsProvider>`

| Prop | Type | Default | |
| --- | --- | --- | --- |
| `top` | `string` | — | Default status bar area color |
| `bottom` | `string` | — | Default bottom inset color |
| `barStyle` | `'light-content' \| 'dark-content'` | auto | Default status bar icon style |
| `defaultBarStyle` | same | `'dark-content'` | Used when no color is set or it is transparent |
| `manageStatusBar` | `boolean` | `true` | Render a `<StatusBar>`. Set `false` if you control it yourself |
| `style` | `ViewStyle` | — | Style of the wrapping `View` (`flex: 1`) |

Adds a `SafeAreaProvider` automatically if there is none above it.

### `useSafeAreaColors(value, options?)` / `<SafeAreaColors {...value} enabled? />`

`value`: `{ top?: string; bottom?: string; barStyle?: BarStyle }` · `options.enabled` (default `true`).
The most recently mounted or re-enabled screen wins, field by field.

### Helpers

`resolveBarStyle(color)`, `parseColor(color)`, `luminance(rgba)`, `barStyleFor(rgba)`.

## How it works

The provider renders two absolutely positioned, non-touchable `View`s with the heights of the top and bottom safe area insets (`react-native-safe-area-context`) above your app. On iOS and on edge-to-edge Android those areas are behind the system bars, so the bars appear in that color. On Android without edge-to-edge the top inset is 0, so the status bar is colored with `StatusBar.backgroundColor` instead.

Any color format React Native accepts works (`#hex`, `rgb()`, `rgba()`, named colors).

## Compared to

| | This library | `StatusBar backgroundColor` | `SafeAreaView` with `backgroundColor` | `react-native-edge-to-edge` `SystemBars` |
| --- | --- | --- | --- | --- |
| iOS status bar area color | ✅ | ❌ (Android only) | ✅ (one color for both edges) | ❌ (icons only) |
| Android 15+ / edge-to-edge | ✅ | ❌ (ignored) | ✅ | ❌ (icons only) |
| Different top and bottom colors | ✅ | — | ❌ without extra Views | — |
| Above a header | ✅ | — | ❌ | — |
| Per screen with restore | ✅ | manual | per screen | ✅ |
| Auto icon color | ✅ | ❌ | ❌ | ❌ |

They combine well: use `SystemBars` from `react-native-edge-to-edge` for the Android navigation bar icon style, and this library for the colors.

## Related

- [`react-native-webview-native-feel`](https://github.com/lumpen-mya/react-native-webview-native-feel): safe area insets and app theme for pages inside `react-native-webview`.

## License

MIT
