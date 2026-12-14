import Svg, { Path } from 'react-native-svg';
import { colors } from '../theme';

const paths = {
  car: 'M5 17v2m14-2v2M4 17h16v-5l-2-2-2-5H8l-2 5-2 2v5Zm2-7h12M7 14h2m6 0h2',
  home: 'm3 10 9-7 9 7M5 9v11h5v-6h4v6h5V9',
  logs: 'M5 3h14v18H5zM9 8h6m-6 4h6m-6 4h4',
  notebook: 'M7 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM3 8h4m-4 4h4m-4 4h4m3-8h6m-6 4h6',
  calendar: 'M4 6h16v15H4zM8 3v6m8-6v6M4 11h16m-11 4h2m3 0h2',
  chart: 'M4 4v16h16M8 16v-4m5 4V8m5 8V5',
  settings: 'M10 2.5h4l.5 2.5 1.5.6 2.1-1.3 1.6 1.6-1.3 2.1.6 1.5 2.5.5v4l-2.5.5-.6 1.5 1.3 2.1-1.6 1.6-2.1-1.3-1.5.6-.5 2.5h-4l-.5-2.5-1.5-.6-2.1 1.3-1.6-1.6 1.3-2.1-.6-1.5-2.5-.5v-4l2.5-.5.6-1.5-1.3-2.1 1.6-1.6L8 5.6l1.5-.6L10 2.5Z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  fuel: 'M3 21h12M5 21V4h8v17M5 11h8m0 3h2a2 2 0 0 1 2 2v1a2 2 0 0 0 4 0v-6l-4-4m4 4h-2V9',
  service: 'M14 6a5 5 0 0 0-6 6L3 17a2.8 2.8 0 0 0 4 4l5-5a5 5 0 0 0 6-6l-3 3-3-3 3-3-1-1Z',
  plus: 'M12 5v14M5 12h14',
  right: 'm9 5 7 7-7 7',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  shield: 'M12 3 4 6v5c0 5 3 8 8 10 5-2 8-5 8-10V6l-8-3Zm-3 9 2 2 4-4',
  tire: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
  bell: 'M9 19a3 3 0 0 0 6 0M5 16h14l-2-3V9A5 5 0 0 0 7 9v4l-2 3Z',
};

export type IconName = keyof typeof paths;

export const Icon = ({ name, color = colors.ink, size = 22 }: { name: IconName; color?: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
    <Path d={paths[name]} fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);
