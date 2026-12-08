import { describe, expect, it } from 'vitest';
import { barStyleFor, parseColor } from '../src/color';

describe('parseColor', () => {
  it('parses hex and rgb', () => {
    expect(parseColor('#fff')).toEqual([255, 255, 255, 1]);
    expect(parseColor('#00000080')).toEqual([0, 0, 0, 128 / 255]);
    expect(parseColor('rgb(10, 20, 30)')).toEqual([10, 20, 30, 1]);
    expect(parseColor('rgba(10,20,30,0.5)')).toEqual([10, 20, 30, 0.5]);
    expect(parseColor('transparent')).toEqual([0, 0, 0, 0]);
    expect(parseColor('hsl(0,0%,0%)')).toBeNull();
  });
});

describe('barStyleFor', () => {
  it('uses dark icons on light backgrounds and light icons on dark ones', () => {
    expect(barStyleFor(parseColor('#ffffff'))).toBe('dark-content');
    expect(barStyleFor(parseColor('#F5F5F5'))).toBe('dark-content');
    expect(barStyleFor(parseColor('#FFD400'))).toBe('dark-content');
    expect(barStyleFor(parseColor('#000000'))).toBe('light-content');
    expect(barStyleFor(parseColor('#1E3A8A'))).toBe('light-content');
    expect(barStyleFor(parseColor('transparent'))).toBeNull();
  });
});
