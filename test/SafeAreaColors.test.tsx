import React, { useState } from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { describe, expect, it, vi } from 'vitest';
import { Platform } from 'react-native';
import { SafeAreaColors, SafeAreaColorsProvider } from '../src';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
vi.spyOn(console, 'error').mockImplementation(() => {});

function read(r: ReactTestRenderer) {
  const find = (id: string) => r.root.findAll((n) => n.props.testID === id && (n.type as any) === 'View')[0];
  const top = find('safe-area-colors-top');
  const bottom = find('safe-area-colors-bottom');
  const bar = r.root.findAll((n) => (n.type as any) === 'StatusBar')[0];
  return {
    top: top?.props.style.backgroundColor,
    topHeight: top?.props.style.height,
    bottom: bottom?.props.style.backgroundColor,
    barStyle: bar?.props.barStyle,
    barBg: bar?.props.backgroundColor,
  };
}

function render(el: React.ReactElement) {
  let r!: ReactTestRenderer;
  act(() => {
    r = create(el);
  });
  return r;
}

describe('SafeAreaColorsProvider', () => {
  it('draws nothing but the status bar when no colors are set', () => {
    const r = render(<SafeAreaColorsProvider />);
    expect(read(r)).toMatchObject({ top: undefined, bottom: undefined, barStyle: 'dark-content' });
  });

  it('uses provider defaults and sizes views to the insets', () => {
    const r = render(<SafeAreaColorsProvider top="#000" bottom="#eee" />);
    expect(read(r)).toMatchObject({ top: '#000', topHeight: 47, bottom: '#eee', barStyle: 'light-content' });
  });

  it('lets a screen override defaults per field and restores on unmount', () => {
    let setShow!: (v: boolean) => void;
    function App() {
      const [show, s] = useState(true);
      setShow = s;
      return (
        <SafeAreaColorsProvider top="#fff" bottom="#fff">
          {show && <SafeAreaColors top="#1E3A8A" />}
        </SafeAreaColorsProvider>
      );
    }
    const r = render(<App />);
    expect(read(r)).toMatchObject({ top: '#1E3A8A', bottom: '#fff', barStyle: 'light-content' });
    act(() => setShow(false));
    expect(read(r)).toMatchObject({ top: '#fff', bottom: '#fff', barStyle: 'dark-content' });
  });

  it('latest mounted / re-enabled screen wins (stack + tabs)', () => {
    let setFocus!: (v: 'a' | 'b') => void;
    function Tabs() {
      const [focus, s] = useState<'a' | 'b'>('a');
      setFocus = s;
      return (
        <SafeAreaColorsProvider>
          <SafeAreaColors top="#111111" enabled={focus === 'a'} />
          <SafeAreaColors top="#eeeeee" enabled={focus === 'b'} />
        </SafeAreaColorsProvider>
      );
    }
    const r = render(<Tabs />);
    expect(read(r).top).toBe('#111111');
    act(() => setFocus('b'));
    expect(read(r).top).toBe('#eeeeee');
    act(() => setFocus('a'));
    expect(read(r).top).toBe('#111111');
  });

  it('explicit barStyle wins; unknown formats fall back to processColor', () => {
    expect(read(render(<SafeAreaColorsProvider top="#000" barStyle="dark-content" />)).barStyle).toBe('dark-content');
    expect(read(render(<SafeAreaColorsProvider top="navy" />)).barStyle).toBe('light-content');
  });

  it('colors the Android status bar natively only when a top color is set', () => {
    Platform.OS = 'android';
    expect(read(render(<SafeAreaColorsProvider top="#123456" />)).barBg).toBe('#123456');
    expect(read(render(<SafeAreaColorsProvider />)).barBg).toBeUndefined();
    Platform.OS = 'ios';
  });

  it('throws a clear error without a provider', () => {
    expect(() => render(<SafeAreaColors top="#fff" />)).toThrow(/SafeAreaColorsProvider/);
  });
});
