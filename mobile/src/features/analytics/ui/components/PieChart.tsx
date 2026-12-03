import Svg, { Circle } from 'react-native-svg';
import { colors } from '../../../../shared/theme';

type Slice = { value: number; color: string };

export const PieChart = ({ slices, size = 88 }: { slices: Slice[]; size?: number }) => {
  const positive = slices.filter(({ value }) => value > 0);
  const total = positive.reduce((sum, { value }) => sum + value, 0);
  const radius = 41;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" accessible={false}>
      <Circle cx={50} cy={50} r={radius} stroke={colors.soft} strokeWidth={13} fill="none" />
      {positive.map(({ value, color }) => {
        const length = (value / total) * circumference;
        const dashOffset = -offset;
        offset += length;
        return (
          <Circle
            key={color}
            cx={50}
            cy={50}
            r={radius}
            stroke={color}
            strokeWidth={13}
            fill="none"
            rotation={-90}
            origin="50, 50"
            strokeDasharray={positive.length === 1 ? undefined : [length, circumference - length]}
            strokeDashoffset={dashOffset}
          />
        );
      })}
    </Svg>
  );
};
