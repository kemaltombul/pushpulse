import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Polygon, Text as SvgText } from 'react-native-svg';
import { Language, MuscleActivation, MuscleGroupKey } from '../types/models';
import { FONTS, ThemePalette } from '../theme/tokens';
import { getTranslations } from '../i18n/translations';

interface Props {
  muscles: MuscleActivation;
  palette: ThemePalette;
  language: Language;
}

const AXES: { key: MuscleGroupKey; colorKey: keyof ThemePalette }[] = [
  { key: 'triceps', colorKey: 'volt' },
  { key: 'midLowerChest', colorKey: 'cyan' },
  { key: 'core', colorKey: 'violet' },
  { key: 'frontDelts', colorKey: 'amber' },
  { key: 'upperChest', colorKey: 'emerald' },
];

function polar(cx: number, cy: number, radius: number, index: number): [number, number] {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / 5;
  return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
}

export function MuscleActivationCharts({ muscles, palette, language }: Props) {
  const t = getTranslations(language);
  const cx = 64;
  const cy = 64;
  const maxR = 44;

  const ringPoints = (fraction: number) =>
    AXES.map((_, idx) => polar(cx, cy, maxR * fraction, idx).map((v) => v.toFixed(1)).join(',')).join(' ');

  const dataCoords = AXES.map((axis, idx) => {
    const val = Math.max(8, Math.min(100, muscles[axis.key])) / 100;
    return polar(cx, cy, maxR * val, idx);
  });

  const dataPolygon = dataCoords
    .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
    .join(' ');

  const labelOffsets: [number, number][] = [
    [0, -10],
    [13, 3],
    [10, 12],
    [-12, 12],
    [-14, 3],
  ];

  // Sort bars descending by load percentage for clean scanning
  const sortedBars = [...AXES].sort((a, b) => muscles[b.key] - muscles[a.key]);

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: palette.bgSurface, borderColor: palette.borderSubtle },
      ]}
    >
      <Text style={[styles.sectionTag, { color: palette.textSecondary }]}>
        {t.library.muscleTitle}
      </Text>

      <View style={styles.row}>
        {/* 5-Axis Radar Chart */}
        <View style={styles.radarWrap}>
          <Svg width={128} height={128} viewBox="0 0 128 128">
            <Polygon
              points={ringPoints(1)}
              fill={palette.isDark ? '#0B0F15' : '#F8FAFC'}
              stroke={palette.borderSubtle}
              strokeWidth={1}
            />
            <Polygon
              points={ringPoints(0.66)}
              fill="none"
              stroke={palette.borderSubtle}
              strokeWidth={1}
            />
            <Polygon
              points={ringPoints(0.33)}
              fill="none"
              stroke={palette.borderSubtle}
              strokeWidth={1}
            />

            {AXES.map((_, idx) => {
              const [x, y] = polar(cx, cy, maxR, idx);
              return (
                <Line
                  key={idx}
                  x1={cx}
                  y1={cy}
                  x2={x}
                  y2={y}
                  stroke={palette.borderSubtle}
                  strokeWidth={0.8}
                />
              );
            })}

            <Polygon
              points={dataPolygon}
              fill={palette.cyan}
              fillOpacity={0.22}
              stroke={palette.cyan}
              strokeWidth={2}
            />

            {dataCoords.map(([x, y], idx) => (
              <Circle
                key={AXES[idx].key}
                cx={x}
                cy={y}
                r={3}
                fill={String(palette[AXES[idx].colorKey])}
              />
            ))}

            {AXES.map((axis, idx) => {
              const [px, py] = polar(cx, cy, maxR, idx);
              const [dx, dy] = labelOffsets[idx];
              return (
                <SvgText
                  key={axis.key}
                  x={px + dx}
                  y={py + dy}
                  textAnchor="middle"
                  fill={palette.textSecondary}
                  fontSize={7.5}
                  fontWeight="700"
                >
                  {t.muscles.short[axis.key]}
                </SvgText>
              );
            })}
          </Svg>
        </View>

        {/* Horizontal Percentage Bars */}
        <View style={styles.barsCol}>
          {sortedBars.map((axis) => {
            const pct = muscles[axis.key];
            const barColor = String(palette[axis.colorKey]);
            return (
              <View key={axis.key} style={styles.barItem}>
                <View style={styles.barHeader}>
                  <Text
                    style={[styles.muscleName, { color: palette.textPrimary }]}
                    numberOfLines={1}
                  >
                    {t.muscles[axis.key]}
                  </Text>
                  <Text style={[styles.pctText, { color: barColor }]}>
                    {pct}%
                  </Text>
                </View>
                <View
                  style={[
                    styles.track,
                    { backgroundColor: palette.bgSurfaceAlt },
                  ]}
                >
                  <View
                    style={[
                      styles.fill,
                      {
                        width: `${pct}%`,
                        backgroundColor: barColor,
                      },
                    ]}
                  />
                </View>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  sectionTag: {
    fontFamily: FONTS.monoBold,
    fontSize: 10,
    letterSpacing: 0.8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  radarWrap: {
    width: 128,
    height: 128,
    alignItems: 'center',
    justifyContent: 'center',
  },
  barsCol: {
    flex: 1,
    gap: 8,
  },
  barItem: {
    gap: 4,
  },
  barHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  muscleName: {
    fontFamily: FONTS.sansMedium,
    fontSize: 11,
  },
  pctText: {
    fontFamily: FONTS.monoBold,
    fontSize: 10.5,
  },
  track: {
    height: 5,
    borderRadius: 99,
    overflow: 'hidden',
  },
  fill: {
    height: 5,
    borderRadius: 99,
  },
});
