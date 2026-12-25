import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useApp } from '../../store/AppContext';
import { getExerciseById } from '../../data/exercises';
import { FONTS } from '../../theme/tokens';
import { BiomechanicalDiagram } from '../../components/BiomechanicalDiagram';
import { MuscleActivationCharts } from '../../components/MuscleActivationCharts';
import { DifficultyBadge } from '../../components/DifficultyBadge';

export default function ExerciseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { settings, palette, t, setActiveExerciseId, updateSettings } =
    useApp();

  const lang = settings.language;
  const exercise = getExerciseById(String(id ?? 'standard'));

  const handleTrainNow = () => {
    setActiveExerciseId(exercise.id);
    updateSettings({ defaultExerciseId: exercise.id });
    router.navigate('/(tabs)/train');
  };

  const easierExercises = exercise.easierIds.map((eid) => getExerciseById(eid));
  const harderExercises = exercise.harderIds.map((hid) => getExerciseById(hid));

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: palette.bgCanvas }]}
      edges={['top', 'bottom']}
    >
      {/* Top Bar */}
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backRow}
          accessibilityRole="button"
        >
          <ChevronLeft size={22} color={palette.textPrimary} />
          <Text
            style={[styles.title, { color: palette.textPrimary }]}
            numberOfLines={1}
          >
            {exercise.name[lang]}
          </Text>
        </Pressable>

        <Pressable
          onPress={handleTrainNow}
          style={[
            styles.trainBtn,
            { backgroundColor: palette.primaryCtaBg },
          ]}
        >
          <Text
            style={[styles.trainBtnText, { color: palette.primaryCtaText }]}
          >
            {t.library.trainNow}
          </Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Summary & Difficulty */}
        <View style={styles.metaRow}>
          <DifficultyBadge
            level={exercise.difficulty}
            palette={palette}
            language={lang}
          />
          <Text style={[styles.metaSpec, { color: palette.textSecondary }]}>
            {`${exercise.biomechanics.inclineLabel[lang]}  •  ${exercise.biomechanics.spacingLabel[lang]}`}
          </Text>
        </View>
        <Text style={[styles.summary, { color: palette.textSecondary }]}>
          {exercise.summary[lang]}
        </Text>

        {/* Dual-View Animated Biomechanical SVGs */}
        <BiomechanicalDiagram
          exercise={exercise}
          palette={palette}
          language={lang}
        />

        {/* Muscle Activation Radar + Horizontal Bars */}
        <MuscleActivationCharts
          muscles={exercise.muscles}
          palette={palette}
          language={lang}
        />

        {/* Form Cues & Common Mistakes */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: palette.bgSurface,
              borderColor: palette.borderSubtle,
            },
          ]}
        >
          <Text style={[styles.sectionTag, { color: palette.emerald }]}>
            {t.library.cuesTitle}
          </Text>
          {exercise.formCues[lang].map((cue, idx) => (
            <View key={idx} style={styles.bulletRow}>
              <Text style={[styles.bulletMark, { color: palette.emerald }]}>
                ✓
              </Text>
              <Text style={[styles.bulletText, { color: palette.textPrimary }]}>
                {cue}
              </Text>
            </View>
          ))}

          <View
            style={[styles.divider, { backgroundColor: palette.borderSubtle }]}
          />

          <Text style={[styles.sectionTag, { color: palette.coral }]}>
            {t.library.mistakesTitle}
          </Text>
          {exercise.commonMistakes[lang].map((m, idx) => (
            <View key={idx} style={styles.bulletRow}>
              <Text style={[styles.bulletMark, { color: palette.coral }]}>
                ✕
              </Text>
              <Text
                style={[styles.bulletText, { color: palette.textSecondary }]}
              >
                {m}
              </Text>
            </View>
          ))}
        </View>

        {/* Progression Links */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: palette.bgSurface,
              borderColor: palette.borderSubtle,
            },
          ]}
        >
          <Text style={[styles.sectionTag, { color: palette.textSecondary }]}>
            {t.library.progressionTitle}
          </Text>
          <View style={styles.progRow}>
            {easierExercises.map((prevEx) => (
              <Pressable
                key={prevEx.id}
                onPress={() => router.replace(`/exercise/${prevEx.id}`)}
                style={[
                  styles.progPill,
                  {
                    backgroundColor: palette.bgSurfaceAlt,
                    borderColor: palette.borderSubtle,
                  },
                ]}
              >
                <Text style={[styles.progMicro, { color: palette.textMuted }]}>
                  ← {t.library.easier}
                </Text>
                <Text
                  style={[styles.progName, { color: palette.textPrimary }]}
                  numberOfLines={1}
                >
                  {prevEx.shortName[lang]}
                </Text>
              </Pressable>
            ))}

            <View
              style={[
                styles.progPill,
                {
                  backgroundColor: palette.voltSoft,
                  borderColor: palette.volt,
                },
              ]}
            >
              <Text style={[styles.progMicro, { color: palette.voltText }]}>
                {t.library.current}
              </Text>
              <Text
                style={[styles.progName, { color: palette.voltText }]}
                numberOfLines={1}
              >
                {exercise.shortName[lang]}
              </Text>
            </View>

            {harderExercises.map((nextEx) => (
              <Pressable
                key={nextEx.id}
                onPress={() => router.replace(`/exercise/${nextEx.id}`)}
                style={[
                  styles.progPill,
                  {
                    backgroundColor: palette.bgSurfaceAlt,
                    borderColor: palette.borderSubtle,
                  },
                ]}
              >
                <Text style={[styles.progMicro, { color: palette.cyan }]}>
                  {t.library.harder} →
                </Text>
                <Text
                  style={[styles.progName, { color: palette.textPrimary }]}
                  numberOfLines={1}
                >
                  {nextEx.shortName[lang]}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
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
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 10,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  title: {
    fontFamily: FONTS.sansBold,
    fontSize: 18,
    letterSpacing: -0.3,
    flexShrink: 1,
  },
  trainBtn: {
    borderRadius: 999,
    paddingVertical: 7,
    paddingHorizontal: 14,
  },
  trainBtnText: {
    fontFamily: FONTS.sansBold,
    fontSize: 12,
  },
  scroll: {
    paddingHorizontal: 18,
    paddingBottom: 28,
    gap: 12,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  metaSpec: {
    fontFamily: FONTS.monoMedium,
    fontSize: 10.5,
  },
  summary: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13,
    lineHeight: 19,
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    gap: 9,
  },
  sectionTag: {
    fontFamily: FONTS.monoBold,
    fontSize: 10,
    letterSpacing: 0.8,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  bulletMark: {
    fontFamily: FONTS.sansBold,
    fontSize: 13,
    lineHeight: 19,
  },
  bulletText: {
    flex: 1,
    fontFamily: FONTS.sansRegular,
    fontSize: 12.5,
    lineHeight: 18.5,
  },
  divider: {
    height: 1,
    marginVertical: 4,
  },
  progRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  progPill: {
    flexGrow: 1,
    minWidth: '28%',
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 10,
    alignItems: 'center',
    gap: 2,
  },
  progMicro: {
    fontFamily: FONTS.monoBold,
    fontSize: 9,
  },
  progName: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
  },
});
