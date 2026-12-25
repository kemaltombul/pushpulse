import React, { useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Pencil, Settings, Trash2 } from 'lucide-react-native';
import { useApp } from '../../store/AppContext';
import { EXERCISES, getExerciseById } from '../../data/exercises';
import { FONTS } from '../../theme/tokens';
import {
  computeStreaks,
  getHeatmapGrid,
  getLast7DaysSeries,
  getLast8WeeksSeries,
  getLifetimeReps,
  getTodayReps,
  toDateKey,
} from '../../services/statsEngine';
import { VolumeChart } from '../../components/VolumeChart';
import { StreakHeatmap } from '../../components/StreakHeatmap';
import { WorkoutSession } from '../../types/models';

export default function StatsScreen() {
  const {
    settings,
    sessions,
    palette,
    t,
    updateSession,
    deleteSession,
  } = useApp();

  const [mode, setMode] = useState<'daily' | 'weekly'>('daily');
  const [editing, setEditing] = useState<WorkoutSession | null>(null);
  const [editReps, setEditReps] = useState('');
  const [editExId, setEditExId] = useState('standard');
  const [editNote, setEditNote] = useState('');

  const lang = settings.language;

  const todayReps = useMemo(() => getTodayReps(sessions), [sessions]);
  const lifetimeReps = useMemo(() => getLifetimeReps(sessions), [sessions]);
  const { currentStreak, bestStreak } = useMemo(
    () => computeStreaks(sessions),
    [sessions]
  );

  const dailySeries = useMemo(
    () => getLast7DaysSeries(sessions, lang),
    [sessions, lang]
  );
  const weeklySeries = useMemo(
    () => getLast8WeeksSeries(sessions, lang),
    [sessions, lang]
  );
  const heatmapCols = useMemo(
    () => getHeatmapGrid(sessions, settings.dailyTarget, 12),
    [sessions, settings.dailyTarget]
  );

  const sortedSessions = useMemo(
    () =>
      [...sessions].sort(
        (a, b) =>
          new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
      ),
    [sessions]
  );

  const openEditor = (s: WorkoutSession) => {
    setEditing(s);
    setEditReps(String(s.totalReps));
    setEditExId(s.exerciseId);
    setEditNote(s.note ?? '');
  };

  const handleSaveEdit = () => {
    if (!editing) return;
    const newTotal = Math.max(1, parseInt(editReps, 10) || editing.totalReps);
    const setCount = Math.max(1, editing.sets.length);
    const perSet = Math.max(1, Math.floor(newTotal / setCount));
    const rem = newTotal - perSet * setCount;

    const updatedSets = editing.sets.map((st, idx) => ({
      ...st,
      reps: perSet + (idx === 0 ? rem : 0),
    }));

    updateSession(editing.id, {
      exerciseId: editExId,
      totalReps: newTotal,
      sets:
        updatedSets.length > 0
          ? updatedSets
          : [
              {
                id: `edit-set-${Date.now()}`,
                reps: newTotal,
                completedAt: editing.completedAt,
              },
            ],
      note: editNote.trim() || undefined,
    });
    setEditing(null);
  };

  const handleDeleteEdit = () => {
    if (!editing) return;
    const idToRemove = editing.id;
    if (Platform.OS === 'web') {
      deleteSession(idToRemove);
      setEditing(null);
      return;
    }
    Alert.alert(t.stats.deleteConfirmTitle, t.stats.deleteConfirmBody, [
      { text: t.common.cancel, style: 'cancel' },
      {
        text: t.common.delete,
        style: 'destructive',
        onPress: () => {
          deleteSession(idToRemove);
          setEditing(null);
        },
      },
    ]);
  };

  const formatSessionDate = (iso: string) => {
    const d = new Date(iso);
    const todayKey = toDateKey(new Date());
    const dKey = toDateKey(d);
    const timeStr = `${String(d.getHours()).padStart(2, '0')}:${String(
      d.getMinutes()
    ).padStart(2, '0')}`;
    if (dKey === todayKey) return `${t.common.today} • ${timeStr}`;
    return `${dKey} • ${timeStr}`;
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: palette.bgCanvas }]}
      edges={['top']}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: palette.textPrimary }]}>
          {t.stats.title}
        </Text>
        <View style={styles.headerRight}>
          <View
            style={[
              styles.segWrap,
              {
                backgroundColor: palette.bgSurface,
                borderColor: palette.borderSubtle,
              },
            ]}
          >
            {(
              [
                ['daily', t.stats.daily],
                ['weekly', t.stats.weekly],
              ] as const
            ).map(([k, lbl]) => {
              const act = mode === k;
              return (
                <Pressable
                  key={k}
                  onPress={() => setMode(k)}
                  style={[
                    styles.segPill,
                    act && { backgroundColor: palette.primaryCtaBg },
                  ]}
                >
                  <Text
                    style={[
                      styles.segText,
                      {
                        color: act
                          ? palette.primaryCtaText
                          : palette.textSecondary,
                      },
                    ]}
                  >
                    {lbl}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Pressable
            onPress={() => router.push('/settings')}
            style={[
              styles.iconBtn,
              {
                backgroundColor: palette.bgSurface,
                borderColor: palette.borderSubtle,
              },
            ]}
          >
            <Settings size={17} color={palette.textSecondary} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* KPI Strip */}
        <View style={styles.kpiRow}>
          <View
            style={[
              styles.kpiCard,
              {
                backgroundColor: palette.bgSurface,
                borderColor: palette.borderSubtle,
              },
            ]}
          >
            <Text style={[styles.kpiTag, { color: palette.textSecondary }]}>
              {t.stats.todayLabel}
            </Text>
            <Text style={[styles.kpiNum, { color: palette.voltText }]}>
              {todayReps}
            </Text>
            <Text style={[styles.kpiSub, { color: palette.textMuted }]}>
              {`/${settings.dailyTarget} ${t.common.repsUpper}`}
            </Text>
          </View>

          <View
            style={[
              styles.kpiCard,
              {
                backgroundColor: palette.bgSurface,
                borderColor: palette.borderSubtle,
              },
            ]}
          >
            <Text style={[styles.kpiTag, { color: palette.textSecondary }]}>
              {t.stats.streakLabel}
            </Text>
            <Text style={[styles.kpiNum, { color: palette.coral }]}>
              {`${currentStreak}${t.common.daysShort.toUpperCase()}`}
            </Text>
            <Text style={[styles.kpiSub, { color: palette.textMuted }]}>
              {currentStreak > 0 ? t.stats.activeStreak : t.stats.noStreak}
            </Text>
          </View>

          <View
            style={[
              styles.kpiCard,
              {
                backgroundColor: palette.bgSurface,
                borderColor: palette.borderSubtle,
              },
            ]}
          >
            <Text style={[styles.kpiTag, { color: palette.textSecondary }]}>
              {t.stats.bestLabel}
            </Text>
            <Text style={[styles.kpiNum, { color: palette.cyan }]}>
              {`${bestStreak}${t.common.daysShort.toUpperCase()}`}
            </Text>
            <Text style={[styles.kpiSub, { color: palette.textMuted }]}>
              {`${lifetimeReps} ${t.common.repsUpper}`}
            </Text>
          </View>
        </View>

        {/* Daily / Weekly Volume Bar Chart */}
        <VolumeChart
          title={
            mode === 'daily'
              ? t.stats.dailyVolumeTitle
              : t.stats.weeklyVolumeTitle
          }
          goalLabel={t.stats.goalLabel}
          goalValue={
            mode === 'daily' ? settings.dailyTarget : settings.weeklyTarget
          }
          points={mode === 'daily' ? dailySeries : weeklySeries}
          palette={palette}
          repsUnit={t.common.reps}
        />

        {/* GitHub-Style 12-Week Activity Streak Heatmap */}
        <StreakHeatmap
          title={t.stats.heatmapTitle}
          lessLabel={t.stats.less}
          moreLabel={t.stats.more}
          repsUnit={t.common.reps}
          columns={heatmapCols}
          palette={palette}
        />

        {/* Editable Workout Log */}
        <View
          style={[
            styles.logCard,
            {
              backgroundColor: palette.bgSurface,
              borderColor: palette.borderSubtle,
            },
          ]}
        >
          <View style={styles.logHeader}>
            <Text style={[styles.kpiTag, { color: palette.textSecondary }]}>
              {t.stats.recentLogsTitle}
            </Text>
            <Text style={[styles.kpiTag, { color: palette.voltText }]}>
              {`${sortedSessions.length}`}
            </Text>
          </View>

          {sortedSessions.length === 0 ? (
            <Text style={[styles.emptyText, { color: palette.textSecondary }]}>
              {t.stats.emptyLogs}
            </Text>
          ) : (
            sortedSessions.slice(0, 25).map((s) => {
              const ex = getExerciseById(s.exerciseId);
              return (
                <Pressable
                  key={s.id}
                  onPress={() => openEditor(s)}
                  style={[
                    styles.logRow,
                    { backgroundColor: palette.bgSurfaceAlt },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[styles.logName, { color: palette.textPrimary }]}
                    >
                      {ex.name[lang]}
                    </Text>
                    <Text
                      style={[styles.logMeta, { color: palette.textSecondary }]}
                    >
                      {`${formatSessionDate(s.completedAt)} • ${s.sets.length} ${t.common.sets}`}
                    </Text>
                  </View>
                  <View style={styles.logRight}>
                    <Text
                      style={[styles.logReps, { color: palette.voltText }]}
                    >
                      {`${s.totalReps} ${t.common.reps}`}
                    </Text>
                    <Pencil size={13} color={palette.textMuted} />
                  </View>
                </Pressable>
              );
            })
          )}
        </View>
      </ScrollView>

      {/* EDIT WORKOUT LOG MODAL */}
      <Modal
        visible={Boolean(editing)}
        transparent
        animationType="slide"
        onRequestClose={() => setEditing(null)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalSheet,
              {
                backgroundColor: palette.bgSurface,
                borderColor: palette.borderSubtle,
              },
            ]}
          >
            <View style={styles.logHeader}>
              <Text style={[styles.modalTitle, { color: palette.textPrimary }]}>
                {t.stats.editModalTitle}
              </Text>
              <Pressable onPress={() => setEditing(null)}>
                <Text style={{ color: palette.textSecondary }}>
                  {t.common.cancel}
                </Text>
              </Pressable>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {EXERCISES.map((ex) => {
                const act = ex.id === editExId;
                return (
                  <Pressable
                    key={ex.id}
                    onPress={() => setEditExId(ex.id)}
                    style={[
                      styles.exChip,
                      {
                        backgroundColor: act
                          ? palette.primaryCtaBg
                          : palette.bgSurfaceAlt,
                        borderColor: act
                          ? palette.volt
                          : palette.borderSubtle,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        fontFamily: FONTS.sansSemiBold,
                        fontSize: 12,
                        color: act
                          ? palette.primaryCtaText
                          : palette.textSecondary,
                      }}
                    >
                      {ex.shortName[lang]}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={{ gap: 6 }}>
              <Text
                style={[styles.inputLabel, { color: palette.textSecondary }]}
              >
                {t.train.manualRepsLabel}
              </Text>
              <TextInput
                value={editReps}
                onChangeText={setEditReps}
                keyboardType="number-pad"
                style={[
                  styles.textInput,
                  {
                    backgroundColor: palette.bgSurfaceAlt,
                    borderColor: palette.borderSubtle,
                    color: palette.textPrimary,
                  },
                ]}
              />
            </View>

            <View style={{ gap: 6 }}>
              <Text
                style={[styles.inputLabel, { color: palette.textSecondary }]}
              >
                {t.train.manualNoteLabel}
              </Text>
              <TextInput
                value={editNote}
                onChangeText={setEditNote}
                placeholder={t.train.manualNotePlaceholder}
                placeholderTextColor={palette.textMuted}
                style={[
                  styles.textInput,
                  {
                    backgroundColor: palette.bgSurfaceAlt,
                    borderColor: palette.borderSubtle,
                    color: palette.textPrimary,
                  },
                ]}
              />
            </View>

            <View style={styles.editActions}>
              <Pressable
                onPress={handleDeleteEdit}
                style={[
                  styles.delBtn,
                  {
                    backgroundColor: palette.coralSoft,
                    borderColor: palette.coral,
                  },
                ]}
              >
                <Trash2 size={15} color={palette.coral} />
                <Text
                  style={{
                    fontFamily: FONTS.sansBold,
                    color: palette.coral,
                    fontSize: 13,
                  }}
                >
                  {t.common.delete}
                </Text>
              </Pressable>

              <Pressable
                onPress={handleSaveEdit}
                style={[
                  styles.saveBtn,
                  { backgroundColor: palette.primaryCtaBg },
                ]}
              >
                <Text
                  style={{
                    fontFamily: FONTS.sansBold,
                    color: palette.primaryCtaText,
                    fontSize: 14,
                  }}
                >
                  {t.common.save}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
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
    paddingVertical: 10,
  },
  title: {
    fontFamily: FONTS.sansBold,
    fontSize: 22,
    letterSpacing: -0.3,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  segWrap: {
    flexDirection: 'row',
    borderRadius: 10,
    borderWidth: 1,
    padding: 3,
    gap: 3,
  },
  segPill: {
    borderRadius: 7,
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  segText: {
    fontFamily: FONTS.sansBold,
    fontSize: 11.5,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    paddingHorizontal: 18,
    paddingBottom: 26,
    gap: 12,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 8,
  },
  kpiCard: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 2,
  },
  kpiTag: {
    fontFamily: FONTS.monoBold,
    fontSize: 9.5,
    letterSpacing: 0.8,
  },
  kpiNum: {
    fontFamily: FONTS.displayExtraBold,
    fontSize: 32,
    lineHeight: 34,
  },
  kpiSub: {
    fontFamily: FONTS.monoMedium,
    fontSize: 9,
  },
  logCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 9,
  },
  logHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  emptyText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12.5,
    lineHeight: 19,
  },
  logRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 11,
    paddingVertical: 9,
    paddingHorizontal: 11,
    gap: 10,
  },
  logName: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
  },
  logMeta: {
    fontFamily: FONTS.monoMedium,
    fontSize: 9.5,
    marginTop: 2,
  },
  logRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logReps: {
    fontFamily: FONTS.displayBold,
    fontSize: 19,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.68)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    padding: 20,
    paddingBottom: 32,
    gap: 14,
  },
  modalTitle: {
    fontFamily: FONTS.sansBold,
    fontSize: 17,
  },
  exChip: {
    borderRadius: 999,
    borderWidth: 1,
    paddingVertical: 7,
    paddingHorizontal: 12,
    marginRight: 7,
  },
  inputLabel: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
  },
  textInput: {
    borderRadius: 11,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    fontFamily: FONTS.sansSemiBold,
    fontSize: 15,
  },
  editActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  delBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 13,
    paddingHorizontal: 16,
  },
  saveBtn: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
