import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Line, Rect, Text as SvgText } from 'react-native-svg';
import { FONTS, ThemePalette } from '../theme/tokens';
import { VolumePoint } from '../services/statsEngine';

interface Props {
  title: string;
  goalLabel: string;
  goalValue: number;
  points: VolumePoint[];
  palette: ThemePalette;
  repsUnit: string;
}

export function VolumeChart({
  title,
  goalLabel,
  goalValue,
  points,
  palette,
  repsUnit,
}: Props) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const chartW = 328;
  const chartH = 134;
  const plotBottom = 108;
  const plotTop = 18;
  const plotH = plotBottom - plotTop;

  const maxData = Math.max(goalValue * 1.15, ...points.map((p) => p.reps), 20);
  const goalY = plotBottom - (goalValue / maxData) * plotH;

  const slotW = chartW / Math.max(1, points.length);
  const barW = Math.min(28, slotW * 0.56);

  const selectedPoint = selectedIdx !== null ? points[selectedIdx] : null;

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: palette.bgSurface, borderColor: palette.borderSubtle },
      ]}
    >
      <View style={styles.headRow}>
        <Text style={[styles.title, { color: palette.textSecondary }]}>
          {title}
        </Text>
        <Text style={[styles.goalText, { color: palette.voltText }]}>
          {selectedPoint
            ? `${selectedPoint.label}: ${selectedPoint.reps} ${repsUnit}`
            : `${goalLabel}: ${goalValue}`}
        </Text>
      </View>

      <Svg width="100%" height={chartH} viewBox={`0 0 ${chartW} ${chartH}`}>
        {/* Baseline and mid grid */}
        <Line
          x1={0}
          y1={plotBottom}
          x2={chartW}
          y2={plotBottom}
          stroke={palette.borderSubtle}
          strokeWidth={1}
        />
        <Line
          x1={0}
          y1={plotTop + plotH * 0.5}
          x2={chartW}
          y2={plotTop + plotH * 0.5}
          stroke={palette.borderSubtle}
          strokeWidth={1}
          strokeDasharray="2 3"
        />

        {/* Dashed Goal Line */}
        <Line
          x1={0}
          y1={goalY}
          x2={chartW}
          y2={goalY}
          stroke={palette.volt}
          strokeWidth={1.3}
          strokeDasharray="5 4"
        />
        <Rect
          x={chartW - 44}
          y={Math.max(2, goalY - 16)}
          width={42}
          height={14}
          rx={4}
          fill={palette.voltSoft}
        />
        <SvgText
          x={chartW - 23}
          y={Math.max(12, goalY - 6)}
          textAnchor="middle"
          fill={palette.voltText}
          fontSize={8.5}
          fontWeight="700"
        >
          {goalValue}
        </SvgText>

        {/* Bars */}
        {points.map((pt, idx) => {
          const barH = pt.reps > 0 ? Math.max(5, (pt.reps / maxData) * plotH) : 3;
          const x = idx * slotW + (slotW - barW) / 2;
          const y = plotBottom - barH;
          const hitGoal = pt.reps >= goalValue;
          const isPeak = pt.reps >= goalValue * 1.2;
          const isSelected = selectedIdx === idx;

          const fillColor =
            pt.reps === 0
              ? palette.bgSurfaceAlt
              : isPeak
                ? palette.cyan
                : hitGoal
                  ? palette.volt
                  : pt.isCurrent
                    ? palette.volt
                    : palette.borderStrong;

          return (
            <React.Fragment key={pt.key}>
              <Rect
                x={x}
                y={y}
                width={barW}
                height={barH}
                rx={6}
                fill={fillColor}
                fillOpacity={
                  pt.isCurrent && !hitGoal && pt.reps > 0 ? 0.55 : 1
                }
                stroke={
                  isSelected
                    ? palette.textPrimary
                    : pt.isCurrent
                      ? palette.volt
                      : 'none'
                }
                strokeWidth={isSelected ? 1.5 : pt.isCurrent ? 1.2 : 0}
              />
              <SvgText
                x={x + barW / 2}
                y={chartH - 6}
                textAnchor="middle"
                fill={
                  pt.isCurrent
                    ? palette.voltText
                    : isPeak
                      ? palette.cyan
                      : palette.textSecondary
                }
                fontSize={9}
                fontWeight={pt.isCurrent || isPeak ? '700' : '500'}
              >
                {pt.label}
              </SvgText>
            </React.Fragment>
          );
        })}
      </Svg>

      {/* Interactive bar tap overlay row */}
      <View style={styles.tapRow}>
        {points.map((pt, idx) => (
          <Pressable
            key={pt.key}
            style={styles.tapSlot}
            onPress={() => setSelectedIdx((cur) => (cur === idx ? null : idx))}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 8,
    position: 'relative',
  },
  headRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontFamily: FONTS.monoBold,
    fontSize: 10,
    letterSpacing: 0.8,
  },
  goalText: {
    fontFamily: FONTS.monoBold,
    fontSize: 10,
  },
  tapRow: {
    position: 'absolute',
    left: 14,
    right: 14,
    top: 34,
    bottom: 14,
    flexDirection: 'row',
  },
  tapSlot: {
    flex: 1,
  },
});
