import React from 'react';
export const Platform = { OS: 'ios' as 'ios' | 'android', select: (o: any) => o.ios };
export const View = (props: any) => React.createElement('View', props, props.children);
export const StatusBar = (props: any) => React.createElement('StatusBar', props);
export const processColor = (c: string) => (c === 'navy' ? 0xff000080 : null);
