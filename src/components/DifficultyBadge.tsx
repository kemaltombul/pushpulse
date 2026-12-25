import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DifficultyLevel, Language } from '../types/models';
import { FONTS, ThemePalette } from '../theme/tokens';
import { getTranslations } from '../i18n/translations';

interface Props {
  level: DifficultyLevel;
  palette: ThemePalette;
  language: Language;
}

export function DifficultyBadge({ level, palette, language }: Props) {
  const t = getTranslations(language);
  const cfg =
    level === 'beginner'
      ? { fg: palette.emerald, bg: palette.emeraldSoft, label: t.common.beginner }
      : level === 'intermediate'
        ? { fg: palette.amber, bg: palette.amberSoft, label: t.common.intermediate }
        : { fg: palette.violet, bg: palette.violetSoft, label: t.common.advanced };

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: cfg.bg, borderColor: `${cfg.fg}66` },
      ]}
    >
      <Text style={[styles.text, { color: cfg.fg }]}>
        {cfg.label.toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 999,
    borderWidth: 1,
    paddingVertical: 3,
    paddingHorizontal: 9,
  },
  text: {
    fontFamily: FONTS.monoBold,
    fontSize: 9.5,
    letterSpacing: 0.4,
  },
});
