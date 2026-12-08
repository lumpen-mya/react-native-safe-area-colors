import React, { createContext, useContext } from 'react';
export const mockInsets = { top: 47, bottom: 34, left: 0, right: 0 };
export const SafeAreaInsetsContext = createContext<typeof mockInsets | null>(null);
export const SafeAreaProvider = ({ children }: any) =>
  React.createElement(SafeAreaInsetsContext.Provider, { value: mockInsets }, children);
export const useSafeAreaInsets = () => {
  const v = useContext(SafeAreaInsetsContext);
  if (!v) throw new Error('no provider');
  return v;
};
