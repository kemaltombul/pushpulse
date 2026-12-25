import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ChevronRight, Search } from 'lucide-react-native';
import { useApp } from '../../store/AppContext';
import { EXERCISES } from '../../data/exercises';
import { DifficultyLevel, MuscleGroupKey } from '../../types/models';
import { FONTS, getAccentColors } from '../../theme/tokens';
import { MiniVariationIcon } from '../../components/MiniVariationIcon';
import { DifficultyBadge } from '../../components/DifficultyBadge';

type FilterType = 'all' | DifficultyLevel;

const MUSCLE_KEYS: MuscleGroupKey[] = [
  'upperChest',
  'midLowerChest',
  'triceps',
  'frontDelts',
  'core',
];

export default function LibraryScreen() {
  const { settings, palette, t } = useApp();
  const [filter, setFilter] = useState<FilterType>('all');
  const [query, setQuery] = useState('');

  const lang = settings.language;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EXERCISES.filter((ex) => {
      if (filter !== 'all' && ex.difficulty !== filter) return false;
      if (!q) return true;
      const inName =
        ex.name.en.toLowerCase().includes(q) ||
        ex.name.tr.toLowerCase().includes(q);
      const inSummary = ex.summary[lang].toLowerCase().includes(q);
      const inMuscles = MUSCLE_KEYS.some(
        (m) => ex.muscles[m] >= 75 && t.muscles[m].toLowerCase().includes(q)
      );
      return inName || inSummary || inMuscles;
    });
  }, [filter, query, lang, t]);

  const filterChips: { key: FilterType; label: string }[] = [
    { key: 'all', label: `${t.common.all} (12)` },
    { key: 'beginner', label: `${t.common.beginner} (3)` },
    { key: 'intermediate', label: `${t.common.intermediate} (5)` },
    { key: 'advanced', label: `${t.common.advanced} (4)` },
  ];

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: palette.bgCanvas }]}
      edges={['top']}
    >
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: palette.textPrimary }]}>
            {t.library.title}
          </Text>
          <Text style={[styles.subtitle, { color: palette.textSecondary }]}>
            {t.library.subtitle}
          </Text>
        </View>
        <View
          style={[
            styles.countBadge,
            { backgroundColor: palette.voltSoft, borderColor: palette.volt },
          ]}
        >
          <Text style={[styles.countText, { color: palette.voltText }]}>
            {t.library.typesCount}
          </Text>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchWrap}>
        <View
          style={[
            styles.searchBox,
            {
              backgroundColor: palette.bgSurface,
              borderColor: palette.borderSubtle,
            },
          ]}
        >
          <Search size={15} color={palette.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t.library.searchPlaceholder}
            placeholderTextColor={palette.textMuted}
            style={[styles.searchInput, { color: palette.textPrimary }]}
          />
        </View>
      </View>

      {/* Difficulty Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
        style={styles.filterScroll}
      >
        {filterChips.map((chip) => {
          const active = filter === chip.key;
          return (
            <Pressable
              key={chip.key}
              onPress={() => setFilter(chip.key)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: active
                    ? palette.primaryCtaBg
                    : palette.bgSurface,
                  borderColor: active
                    ? palette.primaryCtaBg
                    : palette.borderSubtle,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  {
                    color: active
                      ? palette.primaryCtaText
                      : palette.textSecondary,
                  },
                ]}
              >
                {chip.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* 12 Variation Cards */}
      <ScrollView
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      >
        {filtered.map((ex) => {
          const { fg: accent } = getAccentColors(palette, ex.accentKey);
          const topMuscles = [...MUSCLE_KEYS]
            .sort((a, b) => ex.muscles[b] - ex.muscles[a])
            .slice(0, 2)
            .map((k) => `${t.muscles[k]} ${ex.muscles[k]}%`)
            .join(' • ');

          return (
            <Pressable
              key={ex.id}
              onPress={() => router.push(`/exercise/${ex.id}`)}
              style={[
                styles.card,
                {
                  backgroundColor: palette.bgSurface,
                  borderColor: palette.borderSubtle,
                },
              ]}
            >
              <MiniVariationIcon exercise={ex} palette={palette} />
              <View style={styles.cardInfo}>
                <View style={styles.cardTop}>
                  <Text
                    style={[styles.exName, { color: palette.textPrimary }]}
                    numberOfLines={1}
                  >
                    {ex.name[lang]}
                  </Text>
                  <DifficultyBadge
                    level={ex.difficulty}
                    palette={palette}
                    language={lang}
                  />
                </View>
                <Text
                  style={[styles.specLine, { color: palette.textSecondary }]}
                  numberOfLines={1}
                >
                  {`${ex.biomechanics.inclineLabel[lang]} • ${ex.biomechanics.spacingLabel[lang]} • ${ex.biomechanics.elbowAngleDeg}°`}
                </Text>
                <Text
                  style={[styles.muscleLine, { color: accent }]}
                  numberOfLines={1}
                >
                  {topMuscles}
                </Text>
              </View>
              <ChevronRight size={17} color={palette.textMuted} />
            </Pressable>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 10,
    gap: 10,
  },
  title: {
    fontFamily: FONTS.sansBold,
    fontSize: 21,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    marginTop: 2,
  },
  countBadge: {
    borderRadius: 999,
    borderWidth: 1,
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  countText: {
    fontFamily: FONTS.monoBold,
    fontSize: 10,
  },
  searchWrap: {
    paddingHorizontal: 18,
    marginBottom: 10,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    height: 40,
  },
  searchInput: {
    flex: 1,
    fontFamily: FONTS.sansRegular,
    fontSize: 13.5,
  },
  filterScroll: {
    flexGrow: 0,
    marginBottom: 10,
  },
  filterRow: {
    paddingHorizontal: 18,
    gap: 7,
  },
  filterChip: {
    borderRadius: 999,
    borderWidth: 1,
    paddingVertical: 7,
    paddingHorizontal: 13,
  },
  filterText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11.5,
  },
  list: {
    paddingHorizontal: 18,
    paddingBottom: 24,
    gap: 10,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 11,
    paddingHorizontal: 12,
  },
  cardInfo: {
    flex: 1,
    gap: 3,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  exName: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14,
    flex: 1,
  },
  specLine: {
    fontFamily: FONTS.monoMedium,
    fontSize: 10,
  },
  muscleLine: {
    fontFamily: FONTS.sansMedium,
    fontSize: 11,
  },
});
