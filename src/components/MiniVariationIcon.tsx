import React from 'react';
import Svg, { Circle, Line, Rect } from 'react-native-svg';
import { ExerciseVariation } from '../types/models';
import { getAccentColors, ThemePalette } from '../theme/tokens';

interface Props {
  exercise: ExerciseVariation;
  palette: ThemePalette;
  size?: number;
}

export function MiniVariationIcon({ exercise, palette, size = 46 }: Props) {
  const { fg: accent } = getAccentColors(palette, exercise.accentKey);
  const deg = exercise.biomechanics.inclineDeg;
  const isPike = exercise.biomechanics.animationType === 'pike';
  const y1 = isPike ? 24 : deg > 20 ? 11 : deg < 0 ? 29 : 20;
  const y2 = isPike ? 13 : deg > 20 ? 31 : deg < 0 ? 15 : 27;

  return (
    <Svg width={size} height={size} viewBox="0 0 46 46">
      <Rect
        x={0.75}
        y={0.75}
        width={44.5}
        height={44.5}
        rx={11}
        fill={palette.bgSurfaceAlt}
        stroke={palette.borderSubtle}
        strokeWidth={1.2}
      />
      <Line
        x1={6}
        y1={36}
        x2={40}
        y2={36}
        stroke={palette.borderStrong}
        strokeWidth={1.5}
        strokeLinecap="round"
      />
      <Circle cx={12.5} cy={y1 - 3.5} r={3.2} fill={accent} />
      {isPike ? (
        <>
          <Line
            x1={14}
            y1={25}
            x2={25}
            y2={13}
            stroke={palette.textPrimary}
            strokeWidth={2.4}
            strokeLinecap="round"
          />
          <Line
            x1={25}
            y1={13}
            x2={36}
            y2={35}
            stroke={palette.textSecondary}
            strokeWidth={2.2}
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <Line
            x1={15}
            y1={y1}
            x2={35}
            y2={y2}
            stroke={palette.textPrimary}
            strokeWidth={2.5}
            strokeLinecap="round"
          />
          <Line
            x1={35}
            y1={y2}
            x2={37}
            y2={35}
            stroke={palette.textSecondary}
            strokeWidth={2}
            strokeLinecap="round"
          />
        </>
      )}
      <Line
        x1={16}
        y1={y1 + 2}
        x2={15}
        y2={35}
        stroke={accent}
        strokeWidth={2.3}
        strokeLinecap="round"
      />
    </Svg>
  );
}
