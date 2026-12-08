import React, { createContext, useContext, useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import { Platform, processColor, StatusBar, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaInsetsContext, SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { barStyleFor, decodeProcessedColor, parseColor, type BarStyle } from './color';
import { createSafeAreaColorsStore, type SafeAreaColorsStore, type SafeAreaColorsValue } from './store';

const StoreContext = createContext<SafeAreaColorsStore | null>(null);

export type SafeAreaColorsProviderProps = SafeAreaColorsValue & {
  children?: React.ReactNode;
  /** Status bar icon style when it cannot be derived from the top color. Default `'dark-content'`. */
  defaultBarStyle?: BarStyle;
  /** Render a `<StatusBar>` that follows the colors. Set false if you manage the status bar yourself. Default true. */
  manageStatusBar?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Resolves any React Native color string (hex, rgb, named, ...) to a bar style. */
export function resolveBarStyle(color: string | undefined): BarStyle | null {
  if (!color) return null;
  return barStyleFor(parseColor(color) ?? decodeProcessedColor(processColor(color)));
}

function Overlay({
  value,
  defaultBarStyle,
  manageStatusBar,
}: {
  value: SafeAreaColorsValue;
  defaultBarStyle: BarStyle;
  manageStatusBar: boolean;
}) {
  const insets = useSafeAreaInsets();
  const barStyle = value.barStyle ?? resolveBarStyle(value.top) ?? defaultBarStyle;

  return (
    <>
      {value.top != null && insets.top > 0 && (
        <View
          testID="safe-area-colors-top"
          style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top, backgroundColor: value.top, pointerEvents: 'none' }}
        />
      )}
      {value.bottom != null && insets.bottom > 0 && (
        <View
          testID="safe-area-colors-bottom"
          style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: insets.bottom, backgroundColor: value.bottom, pointerEvents: 'none' }}
        />
      )}
      {manageStatusBar && (
        <StatusBar
          barStyle={barStyle}
          // Android without edge-to-edge: the status bar is not drawn over the app (top inset is 0),
          // so color it natively. With edge-to-edge this prop is ignored and the overlay shows instead.
          {...(Platform.OS === 'android' && value.top != null ? { backgroundColor: value.top } : null)}
        />
      )}
    </>
  );
}

/**
 * Place once near the root of the app (around your navigator).
 * Props are the app-wide defaults; screens override them with `useSafeAreaColors` / `<SafeAreaColors />`.
 */
export function SafeAreaColorsProvider({
  children,
  top,
  bottom,
  barStyle,
  defaultBarStyle = 'dark-content',
  manageStatusBar = true,
  style,
}: SafeAreaColorsProviderProps) {
  const storeRef = useRef<SafeAreaColorsStore | null>(null);
  if (!storeRef.current) storeRef.current = createSafeAreaColorsStore();
  const store = storeRef.current;
  const registered = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  const value = useMemo(
    () => ({
      top: registered.top ?? top,
      bottom: registered.bottom ?? bottom,
      barStyle: registered.barStyle ?? barStyle,
    }),
    [registered, top, bottom, barStyle],
  );
  const hasInsetsProvider = useContext(SafeAreaInsetsContext) != null;

  const content = (
    <View style={[{ flex: 1 }, style]}>
      <StoreContext.Provider value={store}>{children}</StoreContext.Provider>
      <Overlay value={value} defaultBarStyle={defaultBarStyle} manageStatusBar={manageStatusBar} />
    </View>
  );
  return hasInsetsProvider ? content : <SafeAreaProvider>{content}</SafeAreaProvider>;
}

export type UseSafeAreaColorsOptions = {
  /**
   * Whether this screen's colors apply. Pass `useIsFocused()` (React Navigation / Expo Router) for screens
   * that stay mounted in the background, e.g. tabs. Default true.
   */
  enabled?: boolean;
};

/** Sets the status bar area / bottom inset colors while the calling component is mounted (and enabled). */
export function useSafeAreaColors(value: SafeAreaColorsValue, options: UseSafeAreaColorsOptions = {}) {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useSafeAreaColors must be used inside <SafeAreaColorsProvider>.');
  const idRef = useRef<number | null>(null);
  if (idRef.current == null) idRef.current = store.nextId();
  const id = idRef.current;
  const enabled = options.enabled ?? true;
  const { top, bottom, barStyle } = value;

  useEffect(() => {
    store.set(id, { top, bottom, barStyle }, enabled);
  }, [store, id, top, bottom, barStyle, enabled]);

  useEffect(() => () => store.remove(id), [store, id]);
}

export type SafeAreaColorsProps = SafeAreaColorsValue & UseSafeAreaColorsOptions;

/** Declarative version of `useSafeAreaColors`. Renders nothing. */
export function SafeAreaColors({ enabled, ...value }: SafeAreaColorsProps) {
  useSafeAreaColors(value, { enabled });
  return null;
}
