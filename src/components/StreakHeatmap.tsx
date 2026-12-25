import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FONTS, ThemePalette } from '../theme/tokens';
import { HeatmapCell } from '../services/statsEngine';

interface Props {
  title: string;
  lessLabel: string;
  moreLabel: string;
  repsUnit: string;
  columns: HeatmapCell[][];
  palette: ThemePalette;
}

export function StreakHeatmap({
  title,
  lessLabel,
  moreLabel,
  repsUnit,
  columns,
  palette,
}: Props) {
  const [selected, setSelected] = useState<HeatmapCell | null>(null);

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
        {selected ? (
          <Text style={[styles.selectedText, { color: palette.voltText }]}>
            {selected.dateKey} • {selected.reps} {repsUnit}
          </Text>
        ) : (
          <View style={styles.legendRow}>
            <Text style={[styles.legendLabel, { color: palette.textMuted }]}>
              {lessLabel}
            </Text>
            {palette.heatmapLevels.map((color, idx) => (
              <View
                key={idx}
                style={[styles.legendBox, { backgroundColor: color }]}
              />
            ))}
            <Text style={[styles.legendLabel, { color: palette.textMuted }]}>
              {moreLabel}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.grid}>
        {columns.map((col, cIdx) => (
          <View key={cIdx} style={styles.col}>
            {col.map((cell) => {
              const isSelected = selected?.dateKey === cell.dateKey;
              return (
                <Pressable
                  key={cell.dateKey}
                  onPress={() =>
                    setSelected((cur) =>
                      cur?.dateKey === cell.dateKey ? null : cell
                    )
                  }
                  style={[
                    styles.cell,
                    {
                      backgroundColor: palette.heatmapLevels[cell.level],
                      borderColor: isSelected
                        ? palette.textPrimary
                        : 'transparent',
                      borderWidth: isSelected ? 1.2 : 0,
                    },
                  ]}
                />
              );
            })}
          </View>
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
    gap: 10,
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
  selectedText: {
    fontFamily: FONTS.monoBold,
    fontSize: 9.5,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  legendLabel: {
    fontFamily: FONTS.monoMedium,
    fontSize: 8.5,
    marginHorizontal: 2,
  },
  legendBox: {
    width: 8,
    height: 8,
    borderRadius: 2,
  },
  grid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 4,
  },
  col: {
    flex: 1,
    gap: 4,
  },
  cell: {
    width: '100%',
    aspectRatio: 1.25,
    borderRadius: 3.5,
  },
});
