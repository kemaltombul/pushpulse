import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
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
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import Svg, { Circle } from 'react-native-svg';
import {
  Check,
  ChevronDown,
  RotateCcw,
  Settings,
  Volume2,
  VolumeX,
} from 'lucide-react-native';
import { useApp } from '../../store/AppContext';
import { EXERCISES, getExerciseById } from '../../data/exercises';
import { FONTS, getAccentColors } from '../../theme/tokens';
import { useRepFeedback } from '../../hooks/useRepFeedback';
import { getTodayReps } from '../../services/statsEngine';
import { WorkoutSet } from '../../types/models';
import { DifficultyBadge } from '../../components/DifficultyBadge';

const KEEP_AWAKE_TAG = 'pushpulse-train-counter';

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function TrainScreen() {
  const {
    settings,
    sessions,
    palette,
    t,
    activeExerciseId,
    setActiveExerciseId,
    updateSettings,
    addSession,
  } = useApp();

  const exercise = getExerciseById(activeExerciseId);
  const { fg: exAccent } = getAccentColors(palette, exercise.accentKey);
  const { playRepTick, playSuccessChime } = useRepFeedback(
    settings.hapticsEnabled,
    settings.soundEnabled
  );

  // Live session state
  const [currentReps, setCurrentReps] = useState(0);
  const [completedSets, setCompletedSets] = useState<WorkoutSet[]>([]);
  const [sessionStartIso, setSessionStartIso] = useState<string | null>(null);
  const [restRemaining, setRestRemaining] = useState(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Modals
  const [pickerOpen, setPickerOpen] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [manualExId, setManualExId] = useState(activeExerciseId);
  const [manualRepsText, setManualRepsText] = useState('25');
  const [manualSetsText, setManualSetsText] = useState('3');
  const [manualNote, setManualNote] = useState('');

  // Anti-double-tap debounce timestamp
  const lastTapRef = useRef<number>(0);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Keep screen awake on Train screen if enabled
  useEffect(() => {
    if (Platform.OS === 'web') return;
    if (settings.keepAwakeEnabled) {
      activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => {});
    } else {
      deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => {});
    }
    return () => {
      deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => {});
    };
  }, [settings.keepAwakeEnabled]);

  // Rest timer countdown
  useEffect(() => {
    if (restRemaining <= 0) return;
    const id = setInterval(() => {
      setRestRemaining((prev) => {
        if (prev <= 1) {
          playSuccessChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [restRemaining > 0, playSuccessChime]);

  // Toast auto-hide
  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((cur) => (cur === msg ? null : cur));
    }, 2400);
  }, []);

  const savedTodayReps = useMemo(() => getTodayReps(sessions), [sessions]);
  const liveSessionReps =
    completedSets.reduce((acc, s) => acc + s.reps, 0) + currentReps;
  const displayTodayReps = savedTodayReps + liveSessionReps;
  const dailyRatio = Math.min(
    1,
    displayTodayReps / Math.max(1, settings.dailyTarget)
  );

  const setTarget = Math.max(5, settings.defaultSetTarget);
  const setRatio = Math.min(1, currentReps / setTarget);

  // Full-screen tap / nose-touch handler with anti-double-tap debounce
  const handleRepTap = useCallback(() => {
    if (restRemaining > 0) return;
    const now = Date.now();
    if (now - lastTapRef.current < settings.debounceMs) {
      return; // Debounced accidental double-tap
    }
    lastTapRef.current = now;

    if (!sessionStartIso) {
      setSessionStartIso(new Date().toISOString());
    }

    setCurrentReps((prev) => {
      const next = prev + 1;
      if (next === setTarget) {
        playSuccessChime();
      } else {
        playRepTick();
      }
      return next;
    });

    // Crisp kinetic pulse animation
    pulseAnim.setValue(0.95);
    Animated.spring(pulseAnim, {
      toValue: 1,
      friction: 5,
      tension: 240,
      useNativeDriver: true,
    }).start();
  }, [
    restRemaining,
    settings.debounceMs,
    sessionStartIso,
    setTarget,
    playRepTick,
    playSuccessChime,
    pulseAnim,
  ]);

  const handleFinishSetAndRest = () => {
    if (currentReps <= 0) {
      showToast(t.train.noRepsYet);
      return;
    }
    const newSet: WorkoutSet = {
      id: `set-${Date.now()}`,
      reps: currentReps,
      restSec: settings.restTimerSec,
      completedAt: new Date().toISOString(),
    };
    setCompletedSets((prev) => [...prev, newSet]);
    setCurrentReps(0);
    setRestRemaining(settings.restTimerSec);
    playSuccessChime();
    showToast(t.train.setLogged);
  };

  const handleSaveSession = () => {
    const finalSets = [...completedSets];
    if (currentReps > 0) {
      finalSets.push({
        id: `set-${Date.now()}`,
        reps: currentReps,
        completedAt: new Date().toISOString(),
      });
    }
    if (finalSets.length === 0) {
      showToast(t.train.noRepsYet);
      return;
    }

    const totalReps = finalSets.reduce((sum, s) => sum + s.reps, 0);
    const nowIso = new Date().toISOString();

    addSession({
      id: `session-${Date.now()}`,
      exerciseId: activeExerciseId,
      totalReps,
      sets: finalSets,
      startedAt: sessionStartIso ?? nowIso,
      completedAt: nowIso,
      source: 'live',
    });

    setCompletedSets([]);
    setCurrentReps(0);
    setRestRemaining(0);
    setSessionStartIso(null);
    playSuccessChime();
    showToast(t.train.sessionSaved);
  };

  const handleSaveManualSet = () => {
    const repsPerSet = Math.max(1, parseInt(manualRepsText, 10) || 0);
    const setCount = Math.max(1, Math.min(20, parseInt(manualSetsText, 10) || 1));
    if (repsPerSet <= 0) return;

    const nowIso = new Date().toISOString();
    const sets: WorkoutSet[] = Array.from({ length: setCount }, (_, i) => ({
      id: `manual-set-${Date.now()}-${i}`,
      reps: repsPerSet,
      completedAt: nowIso,
    }));

    addSession({
      id: `manual-${Date.now()}`,
      exerciseId: manualExId,
      totalReps: repsPerSet * setCount,
      sets,
      startedAt: nowIso,
      completedAt: nowIso,
      source: 'manual',
      note: manualNote.trim() || undefined,
    });

    setManualOpen(false);
    setManualNote('');
    playSuccessChime();
    showToast(t.train.sessionSaved);
  };

  // Ring SVG metrics
  const ringSize = 230;
  const strokeW = 10;
  const radius = (ringSize - strokeW) / 2 - 4;
  const circumference = 2 * Math.PI * radius;
  const ringProgress =
    restRemaining > 0
      ? restRemaining / Math.max(1, settings.restTimerSec)
      : setRatio;
  const strokeDashoffset = circumference * (1 - ringProgress);
  const ringColor = restRemaining > 0 ? palette.amber : palette.volt;

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: palette.bgCanvas }]}
      edges={['top']}
    >
      <View style={styles.container}>
        {/* Top Bar: Variation Picker + Audio Toggle + Settings */}
        <View style={styles.topBar}>
          <Pressable
            onPress={() => setPickerOpen(true)}
            style={[
              styles.variationPill,
              {
                backgroundColor: palette.bgSurface,
                borderColor: palette.borderSubtle,
              },
            ]}
          >
            <View style={[styles.dot, { backgroundColor: exAccent }]} />
            <Text
              style={[styles.variationText, { color: palette.textPrimary }]}
              numberOfLines={1}
            >
              {exercise.name[settings.language]}
            </Text>
            <ChevronDown size={15} color={palette.textSecondary} />
          </Pressable>

          <View style={styles.topTools}>
            <Pressable
              onPress={() =>
                updateSettings({ soundEnabled: !settings.soundEnabled })
              }
              style={[
                styles.soundChip,
                {
                  backgroundColor: settings.soundEnabled
                    ? palette.voltSoft
                    : palette.bgSurface,
                  borderColor: settings.soundEnabled
                    ? palette.volt
                    : palette.borderSubtle,
                },
              ]}
            >
              {settings.soundEnabled ? (
                <Volume2 size={14} color={palette.voltText} />
              ) : (
                <VolumeX size={14} color={palette.textMuted} />
              )}
              <Text
                style={[
                  styles.soundChipText,
                  {
                    color: settings.soundEnabled
                      ? palette.voltText
                      : palette.textMuted,
                  },
                ]}
              >
                {settings.soundEnabled ? t.train.tickOn : t.train.tickOff}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => router.push('/settings')}
              style={[
                styles.iconBtn,
                {
                  backgroundColor: palette.bgSurface,
                  borderColor: palette.borderSubtle,
                },
              ]}
              accessibilityLabel={t.common.settings}
            >
              <Settings size={18} color={palette.textSecondary} />
            </Pressable>
          </View>
        </View>

        {/* Daily Goal & Multi-Set Progress Strip */}
        <View
          style={[
            styles.progressCard,
            {
              backgroundColor: palette.bgSurface,
              borderColor: palette.borderSubtle,
            },
          ]}
        >
          <View style={styles.progressHead}>
            <Text style={[styles.monoSmall, { color: palette.cyan }]}>
              {`${t.train.setOf} ${completedSets.length + 1}  •  ${t.train.multiSetTag}`}
            </Text>
            <Text style={[styles.monoSmall, { color: palette.voltText }]}>
              {`${t.train.todayProgress} ${displayTodayReps} / ${settings.dailyTarget}`}
            </Text>
          </View>
          <View
            style={[
              styles.progressTrack,
              { backgroundColor: palette.bgSurfaceAlt },
            ]}
          >
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.round(dailyRatio * 100)}%`,
                  backgroundColor: palette.volt,
                },
              ]}
            />
          </View>
        </View>

        {/* Toast feedback banner */}
        {toastMsg && (
          <View
            style={[
              styles.toastBanner,
              {
                backgroundColor: palette.emeraldSoft,
                borderColor: `${palette.emerald}66`,
              },
            ]}
          >
            <Check size={14} color={palette.emerald} />
            <Text style={[styles.toastText, { color: palette.emerald }]}>
              {toastMsg}
            </Text>
          </View>
        )}

        {/* HERO FULL-SCREEN TAP / NOSE-TOUCH COUNTER ZONE */}
        <Pressable
          onPress={handleRepTap}
          style={[
            styles.tapZone,
            {
              backgroundColor: palette.isDark ? '#10151D' : palette.bgSurface,
              borderColor:
                restRemaining > 0
                  ? `${palette.amber}88`
                  : `${palette.volt}66`,
            },
          ]}
        >
          <View
            style={[
              styles.telemetryPill,
              { backgroundColor: palette.bgSurfaceAlt },
            ]}
          >
            <Text
              style={[styles.telemetryText, { color: palette.textSecondary }]}
            >
              {`${settings.keepAwakeEnabled ? t.train.keepAwakeOn : t.train.keepAwakeOff}  •  ${t.train.debounce} ${settings.debounceMs}ms`}
            </Text>
          </View>

          <Animated.View
            style={[styles.ringContainer, { transform: [{ scale: pulseAnim }] }]}
          >
            <Svg width={ringSize} height={ringSize}>
              <Circle
                cx={ringSize / 2}
                cy={ringSize / 2}
                r={radius}
                stroke={palette.bgSurfaceAlt}
                strokeWidth={strokeW}
                fill="none"
              />
              <Circle
                cx={ringSize / 2}
                cy={ringSize / 2}
                r={radius}
                stroke={ringColor}
                strokeWidth={strokeW}
                strokeLinecap="round"
                fill="none"
                strokeDasharray={`${circumference} ${circumference}`}
                strokeDashoffset={strokeDashoffset}
                transform={`rotate(-90 ${ringSize / 2} ${ringSize / 2})`}
              />
              <Circle
                cx={ringSize / 2}
                cy={ringSize / 2}
                r={radius - 16}
                fill={palette.isDark ? '#0B0F15' : '#F8FAFC'}
                stroke={palette.borderSubtle}
                strokeWidth={1.2}
              />
            </Svg>

            <View style={styles.ringCenter} pointerEvents="none">
              {restRemaining > 0 ? (
                <>
                  <Text
                    style={[styles.counterDigits, { color: palette.amber }]}
                  >
                    {formatTimer(restRemaining)}
                  </Text>
                  <Text
                    style={[
                      styles.targetLabel,
                      { color: palette.textSecondary },
                    ]}
                  >
                    {t.train.restTimer}
                  </Text>
                </>
              ) : (
                <>
                  <Text
                    style={[
                      styles.counterDigits,
                      {
                        color: palette.isDark
                          ? palette.volt
                          : palette.textPrimary,
                      },
                    ]}
                  >
                    {currentReps}
                  </Text>
                  <Text
                    style={[
                      styles.targetLabel,
                      { color: palette.textSecondary },
                    ]}
                  >
                    {`${t.train.ofTarget} ${setTarget} ${t.common.repsUpper}`}
                  </Text>
                </>
              )}
            </View>
          </Animated.View>

          {restRemaining > 0 ? (
            <View style={styles.restControls}>
              <Pressable
                onPress={() => setRestRemaining((s) => s + 15)}
                style={[
                  styles.restMiniBtn,
                  {
                    backgroundColor: palette.bgSurfaceAlt,
                    borderColor: palette.borderSubtle,
                  },
                ]}
              >
                <Text
                  style={[styles.restMiniText, { color: palette.textPrimary }]}
                >
                  {t.train.add15s}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setRestRemaining(0)}
                style={[
                  styles.restMiniBtn,
                  {
                    backgroundColor: palette.amberSoft,
                    borderColor: palette.amber,
                  },
                ]}
              >
                <Text style={[styles.restMiniText, { color: palette.amber }]}>
                  {t.train.skipRest}
                </Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.tapBottomRow}>
              <Text
                style={[styles.tapPromptText, { color: palette.textPrimary }]}
              >
                {t.train.tapPrompt}
              </Text>
              {currentReps > 0 && (
                <Pressable
                  onPress={() => setCurrentReps((r) => Math.max(0, r - 1))}
                  style={[
                    styles.undoPill,
                    {
                      backgroundColor: palette.bgSurfaceAlt,
                      borderColor: palette.borderSubtle,
                    },
                  ]}
                >
                  <RotateCcw size={12} color={palette.textSecondary} />
                  <Text
                    style={[styles.undoText, { color: palette.textSecondary }]}
                  >
                    {t.train.undoRep}
                  </Text>
                </Pressable>
              )}
            </View>
          )}
        </Pressable>

        {/* Sets & Rest Summary Strip */}
        <View style={styles.setsRow}>
          <View
            style={[
              styles.setBox,
              {
                backgroundColor: palette.emeraldSoft,
                borderColor: `${palette.emerald}55`,
              },
            ]}
          >
            <Text style={[styles.setBoxTag, { color: palette.emerald }]}>
              {`${t.common.sets.toUpperCase()} (${completedSets.length})`}
            </Text>
            <Text style={[styles.setBoxVal, { color: palette.textPrimary }]}>
              {completedSets.length > 0
                ? completedSets.map((s) => s.reps).slice(-3).join(' + ')
                : '—'}
            </Text>
          </View>

          <View
            style={[
              styles.setBox,
              {
                backgroundColor: palette.voltSoft,
                borderColor: `${palette.volt}55`,
              },
            ]}
          >
            <Text style={[styles.setBoxTag, { color: palette.voltText }]}>
              {`${t.train.setOf} ${completedSets.length + 1}`}
            </Text>
            <Text style={[styles.setBoxVal, { color: palette.textPrimary }]}>
              {currentReps} •
            </Text>
          </View>

          <Pressable
            onPress={() =>
              updateSettings({
                restTimerSec:
                  settings.restTimerSec >= 120 ? 30 : settings.restTimerSec + 15,
              })
            }
            style={[
              styles.setBox,
              {
                backgroundColor: palette.amberSoft,
                borderColor: `${palette.amber}55`,
              },
            ]}
          >
            <Text style={[styles.setBoxTag, { color: palette.amber }]}>
              {t.train.restTimer}
            </Text>
            <Text style={[styles.setBoxVal, { color: palette.textPrimary }]}>
              {formatTimer(settings.restTimerSec)}
            </Text>
          </Pressable>
        </View>

        {/* Action Buttons Row */}
        <View style={styles.actionsRow}>
          <Pressable
            onPress={() => {
              setManualExId(activeExerciseId);
              setManualOpen(true);
            }}
            style={[
              styles.secondaryBtn,
              {
                backgroundColor: palette.bgSurfaceAlt,
                borderColor: palette.borderSubtle,
              },
            ]}
          >
            <Text
              style={[styles.secondaryBtnText, { color: palette.textPrimary }]}
            >
              {t.train.manualSet}
            </Text>
          </Pressable>

          <Pressable
            onPress={handleFinishSetAndRest}
            style={[
              styles.primaryBtn,
              { backgroundColor: palette.primaryCtaBg },
            ]}
          >
            <Text
              style={[styles.primaryBtnText, { color: palette.primaryCtaText }]}
            >
              {t.train.finishSetRest}
            </Text>
          </Pressable>
        </View>

        {/* Finish & Save Multi-Set Session button when at least 1 rep/set is recorded */}
        {liveSessionReps > 0 && (
          <Pressable
            onPress={handleSaveSession}
            style={[
              styles.saveSessionBtn,
              {
                backgroundColor: palette.emeraldSoft,
                borderColor: palette.emerald,
              },
            ]}
          >
            <Check size={15} color={palette.emerald} />
            <Text style={[styles.saveSessionText, { color: palette.emerald }]}>
              {`${t.train.finishSession} (${liveSessionReps} ${t.common.reps})`}
            </Text>
          </Pressable>
        )}
      </View>

      {/* VARIATION PICKER MODAL */}
      <Modal
        visible={pickerOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setPickerOpen(false)}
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
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: palette.textPrimary }]}>
                {t.train.selectVariation}
              </Text>
              <Pressable onPress={() => setPickerOpen(false)}>
                <Text style={[styles.modalClose, { color: palette.voltText }]}>
                  {t.common.close}
                </Text>
              </Pressable>
            </View>
            <ScrollView style={{ maxHeight: 440 }}>
              {EXERCISES.map((ex) => {
                const selected = ex.id === activeExerciseId;
                return (
                  <Pressable
                    key={ex.id}
                    onPress={() => {
                      setActiveExerciseId(ex.id);
                      updateSettings({ defaultExerciseId: ex.id });
                      setPickerOpen(false);
                    }}
                    style={[
                      styles.pickerItem,
                      {
                        backgroundColor: selected
                          ? palette.voltSoft
                          : palette.bgSurfaceAlt,
                        borderColor: selected
                          ? palette.volt
                          : palette.borderSubtle,
                      },
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          styles.pickerName,
                          {
                            color: selected
                              ? palette.voltText
                              : palette.textPrimary,
                          },
                        ]}
                      >
                        {ex.name[settings.language]}
                      </Text>
                      <Text
                        style={[
                          styles.pickerSub,
                          { color: palette.textSecondary },
                        ]}
                      >
                        {`${ex.biomechanics.inclineLabel[settings.language]} • ${ex.biomechanics.spacingLabel[settings.language]}`}
                      </Text>
                    </View>
                    <DifficultyBadge
                      level={ex.difficulty}
                      palette={palette}
                      language={settings.language}
                    />
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* QUICK MANUAL SET ENTRY MODAL */}
      <Modal
        visible={manualOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setManualOpen(false)}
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
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: palette.textPrimary }]}>
                {t.train.manualModalTitle}
              </Text>
              <Pressable onPress={() => setManualOpen(false)}>
                <Text style={[styles.modalClose, { color: palette.textSecondary }]}>
                  {t.common.cancel}
                </Text>
              </Pressable>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.exScroll}>
              {EXERCISES.map((ex) => {
                const act = ex.id === manualExId;
                return (
                  <Pressable
                    key={ex.id}
                    onPress={() => setManualExId(ex.id)}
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
                      style={[
                        styles.exChipText,
                        {
                          color: act
                            ? palette.primaryCtaText
                            : palette.textSecondary,
                        },
                      ]}
                    >
                      {ex.shortName[settings.language]}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.manualRow}>
              <View style={{ flex: 1, gap: 6 }}>
                <Text style={[styles.inputLabel, { color: palette.textSecondary }]}>
                  {t.train.manualRepsLabel}
                </Text>
                <TextInput
                  value={manualRepsText}
                  onChangeText={setManualRepsText}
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
              <View style={{ flex: 1, gap: 6 }}>
                <Text style={[styles.inputLabel, { color: palette.textSecondary }]}>
                  {t.train.manualSetsLabel}
                </Text>
                <TextInput
                  value={manualSetsText}
                  onChangeText={setManualSetsText}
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
            </View>

            <View style={{ gap: 6 }}>
              <Text style={[styles.inputLabel, { color: palette.textSecondary }]}>
                {t.train.manualNoteLabel}
              </Text>
              <TextInput
                value={manualNote}
                onChangeText={setManualNote}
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

            <Pressable
              onPress={handleSaveManualSet}
              style={[
                styles.primaryBtn,
                { backgroundColor: palette.primaryCtaBg, marginTop: 6 },
              ]}
            >
              <Text
                style={[styles.primaryBtnText, { color: palette.primaryCtaText }]}
              >
                {t.train.saveManualBtn}
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 12,
    gap: 11,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  variationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 13,
    borderRadius: 999,
    borderWidth: 1,
    maxWidth: '62%',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 99,
  },
  variationText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
    flexShrink: 1,
  },
  topTools: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  soundChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
  },
  soundChipText: {
    fontFamily: FONTS.monoBold,
    fontSize: 10,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressCard: {
    borderRadius: 15,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 14,
    gap: 7,
  },
  progressHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  monoSmall: {
    fontFamily: FONTS.monoBold,
    fontSize: 10,
    letterSpacing: 0.4,
  },
  progressTrack: {
    height: 6,
    borderRadius: 99,
    overflow: 'hidden',
  },
  progressFill: {
    height: 6,
    borderRadius: 99,
  },
  toastBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 7,
    paddingHorizontal: 12,
  },
  toastText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
  },
  tapZone: {
    flex: 1,
    borderRadius: 26,
    borderWidth: 1.5,
    paddingVertical: 16,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  telemetryPill: {
    paddingVertical: 5,
    paddingHorizontal: 11,
    borderRadius: 999,
  },
  telemetryText: {
    fontFamily: FONTS.monoMedium,
    fontSize: 9.5,
    letterSpacing: 0.5,
  },
  ringContainer: {
    width: 230,
    height: 230,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCenter: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterDigits: {
    fontFamily: FONTS.displayExtraBold,
    fontSize: 92,
    lineHeight: 92,
    letterSpacing: -1,
  },
  targetLabel: {
    fontFamily: FONTS.monoBold,
    fontSize: 11,
    letterSpacing: 0.8,
    marginTop: 2,
  },
  tapBottomRow: {
    alignItems: 'center',
    gap: 8,
  },
  tapPromptText: {
    fontFamily: FONTS.monoBold,
    fontSize: 10,
    letterSpacing: 0.7,
    textAlign: 'center',
  },
  undoPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
  },
  undoText: {
    fontFamily: FONTS.monoMedium,
    fontSize: 10,
  },
  restControls: {
    flexDirection: 'row',
    gap: 10,
  },
  restMiniBtn: {
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  restMiniText: {
    fontFamily: FONTS.sansBold,
    fontSize: 12,
  },
  setsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  setBox: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 10,
    gap: 2,
  },
  setBoxTag: {
    fontFamily: FONTS.monoBold,
    fontSize: 9,
    letterSpacing: 0.5,
  },
  setBoxVal: {
    fontFamily: FONTS.displayBold,
    fontSize: 20,
    lineHeight: 23,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  secondaryBtn: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontFamily: FONTS.sansBold,
    fontSize: 13.5,
  },
  primaryBtn: {
    flex: 1.2,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    fontFamily: FONTS.sansBold,
    fontSize: 13.5,
  },
  saveSessionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 10,
  },
  saveSessionText: {
    fontFamily: FONTS.sansBold,
    fontSize: 13,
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
    gap: 14,
    paddingBottom: 30,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: {
    fontFamily: FONTS.sansBold,
    fontSize: 17,
  },
  modalClose: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
  },
  pickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 11,
    paddingHorizontal: 13,
    marginBottom: 8,
    gap: 8,
  },
  pickerName: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14,
  },
  pickerSub: {
    fontFamily: FONTS.monoMedium,
    fontSize: 10,
    marginTop: 2,
  },
  exScroll: {
    flexGrow: 0,
  },
  exChip: {
    borderRadius: 999,
    borderWidth: 1,
    paddingVertical: 7,
    paddingHorizontal: 12,
    marginRight: 7,
  },
  exChipText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
  },
  manualRow: {
    flexDirection: 'row',
    gap: 12,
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
});
