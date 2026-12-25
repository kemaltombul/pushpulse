import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, {
  Circle,
  Ellipse,
  Line,
  Path,
  Polygon,
  Rect,
  Text as SvgText,
} from 'react-native-svg';
import { ExerciseVariation, Language } from '../types/models';
import { FONTS, getAccentColors, ThemePalette } from '../theme/tokens';
import { getTranslations } from '../i18n/translations';

interface Props {
  exercise: ExerciseVariation;
  palette: ThemePalette;
  language: Language;
}

type SpeedOption = 0.5 | 1.0 | 1.5;

export function BiomechanicalDiagram({ exercise, palette, language }: Props) {
  const t = getTranslations(language);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<SpeedOption>(1.0);
  const [progress, setProgress] = useState(0); // 0..1 loop

  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      lastTimeRef.current = null;
      return;
    }

    const cycleMs = 2600 / speed;
    const step = (now: number) => {
      if (lastTimeRef.current === null) lastTimeRef.current = now;
      const dt = now - lastTimeRef.current;
      lastTimeRef.current = now;
      setProgress((prev) => (prev + dt / cycleMs) % 1);
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, speed]);

  // Smooth depth 0 (top) -> 1 (bottom) -> 0 (top) with brief bottom hold
  const depth = (() => {
    if (progress < 0.42) {
      const p = progress / 0.42;
      return 0.5 - 0.5 * Math.cos(Math.PI * p);
    }
    if (progress < 0.55) return 1;
    const p = (progress - 0.55) / 0.45;
    return 0.5 + 0.5 * Math.cos(Math.PI * p);
  })();

  const phaseLabel =
    progress < 0.42
      ? t.library.phaseEccentric
      : progress < 0.55
        ? t.library.phaseBottom
        : t.library.phaseConcentric;

  const { fg: accentColor } = getAccentColors(palette, exercise.accentKey);
  const { animationType, elbowAngleDeg, handSpacingRatio, handRotationDeg } =
    exercise.biomechanics;

  // For clap push-up: explosive lift at end of concentric phase
  const airLift =
    animationType === 'clap' && progress > 0.78
      ? Math.sin(((progress - 0.78) / 0.22) * Math.PI) * 16
      : 0;

  // Archer side-to-side shift
  const archerShift =
    animationType === 'archer' ? Math.sin(progress * Math.PI) * 16 : 0;

  const panelBg = palette.isDark ? '#0B0F15' : '#F8FAFC';
  const gridStroke = palette.borderStrong;
  const bodyStroke = palette.textPrimary;
  const mutedStroke = palette.textSecondary;

  // Compute side-profile coordinates per variation
  const sideCoords = (() => {
    const floorY = 122;
    if (animationType === 'wall') {
      const wallX = 36;
      const footX = 148;
      const shoulderX = 58 - depth * 15;
      const shoulderY = 56 + depth * 6;
      const hipX = 104 - depth * 8;
      const hipY = 88 + depth * 3;
      const handX = wallX + 3;
      const handY = 62;
      const elbowX = (shoulderX + handX) / 2 + 6 + depth * 12;
      const elbowY = (shoulderY + handY) / 2 + 12 + depth * 4;
      return {
        mode: 'wall' as const,
        head: { x: shoulderX - 6, y: shoulderY - 14 },
        shoulder: { x: shoulderX, y: shoulderY },
        hip: { x: hipX, y: hipY },
        foot: { x: footX, y: floorY },
        elbow: { x: elbowX, y: elbowY },
        hand: { x: handX, y: handY },
        wallX,
        floorY,
      };
    }

    if (animationType === 'incline') {
      const benchTopY = 86;
      const shoulderX = 56 + depth * 6;
      const shoulderY = 52 + depth * 24;
      const hipX = 110 + depth * 2;
      const hipY = 86 + depth * 12;
      const footX = 166;
      const handX = 58;
      const handY = benchTopY;
      const elbowX = shoulderX + 12 + depth * 10;
      const elbowY = (shoulderY + handY) / 2 + depth * 6;
      return {
        mode: 'incline' as const,
        head: { x: shoulderX - 12, y: shoulderY - 11 },
        shoulder: { x: shoulderX, y: shoulderY },
        hip: { x: hipX, y: hipY },
        foot: { x: footX, y: floorY },
        elbow: { x: elbowX, y: elbowY },
        hand: { x: handX, y: handY },
        benchTopY,
        floorY,
      };
    }

    if (animationType === 'knee') {
      const shoulderX = 56;
      const shoulderY = 68 + depth * 30;
      const hipX = 106;
      const hipY = 92 + depth * 15;
      const kneeX = 148;
      const handX = 56;
      const handY = floorY;
      const elbowX = shoulderX + 8 + depth * 14;
      const elbowY = (shoulderY + handY) / 2 + depth * 4;
      return {
        mode: 'knee' as const,
        head: { x: shoulderX - 14, y: shoulderY - 7 },
        shoulder: { x: shoulderX, y: shoulderY },
        hip: { x: hipX, y: hipY },
        foot: { x: kneeX, y: floorY },
        elbow: { x: elbowX, y: elbowY },
        hand: { x: handX, y: handY },
        floorY,
      };
    }

    if (animationType === 'decline') {
      const boxY = 82;
      const shoulderX = 52;
      const shoulderY = 84 + depth * 24;
      const hipX = 110;
      const hipY = 78 + depth * 12;
      const footX = 166;
      const handX = 54;
      const handY = floorY;
      const elbowX = shoulderX + 10 + depth * 12;
      const elbowY = (shoulderY + handY) / 2 + depth * 4;
      return {
        mode: 'decline' as const,
        head: { x: shoulderX - 13, y: shoulderY - 2 },
        shoulder: { x: shoulderX, y: shoulderY },
        hip: { x: hipX, y: hipY },
        foot: { x: footX, y: boxY },
        elbow: { x: elbowX, y: elbowY },
        hand: { x: handX, y: handY },
        boxY,
        floorY,
      };
    }

    if (animationType === 'pike') {
      const hipX = 106 - depth * 6;
      const hipY = 42 + depth * 10;
      const shoulderX = 64 - depth * 12;
      const shoulderY = 76 + depth * 26;
      const footX = 160;
      const handX = 72;
      const handY = floorY;
      const elbowX = 82 + depth * 6;
      const elbowY = 98 + depth * 10;
      return {
        mode: 'pike' as const,
        head: { x: shoulderX - 11, y: shoulderY + 10 },
        shoulder: { x: shoulderX, y: shoulderY },
        hip: { x: hipX, y: hipY },
        foot: { x: footX, y: floorY },
        elbow: { x: elbowX, y: elbowY },
        hand: { x: handX, y: handY },
        floorY,
      };
    }

    // Flat variations (standard, wide, diamond, archer, clap, pseudoPlanche, oneArm)
    const leanX = animationType === 'pseudoPlanche' ? -18 : 0;
    const shoulderX = 56 + leanX;
    const shoulderY = 70 + depth * 32 - airLift;
    const hipX = 112 + leanX * 0.4;
    const hipY = 92 + depth * 17 - airLift * 0.55;
    const footX = 172;
    const handX = animationType === 'pseudoPlanche' ? 76 : 58;
    const handY = floorY - airLift;
    const elbowX = handX + 10 + depth * 15;
    const elbowY = (shoulderY + handY) / 2 + depth * 3;
    return {
      mode: 'flat' as const,
      head: { x: shoulderX - 14, y: shoulderY - 7 },
      shoulder: { x: shoulderX, y: shoulderY },
      hip: { x: hipX, y: hipY },
      foot: { x: footX, y: floorY },
      elbow: { x: elbowX, y: elbowY },
      hand: { x: handX, y: handY },
      floorY,
    };
  })();

  // Top-down hand placement coordinates (panel width 128, center x=64)
  const topDown = (() => {
    const cx = 64;
    const torsoY = 48;
    const shoulderHalf = 22;
    const handHalf = Math.max(8, Math.min(44, shoulderHalf * handSpacingRatio));
    const handY = animationType === 'pseudoPlanche' ? 92 : 76;
    const flareRad = ((90 - elbowAngleDeg) * Math.PI) / 180;
    const elbowOut = 10 + Math.cos(flareRad) * 18 * depth;
    const elbowBack = 8 + Math.sin(flareRad) * 14 * depth;

    return {
      cx,
      torsoY,
      shoulderHalf,
      handHalf,
      handY,
      leftHandX: animationType === 'oneArm' ? cx : cx - handHalf,
      rightHandX: animationType === 'oneArm' ? cx : cx + handHalf,
      leftElbowX: cx - shoulderHalf - elbowOut + archerShift * 0.4,
      rightElbowX: cx + shoulderHalf + elbowOut + archerShift * 0.4,
      elbowY: torsoY + 14 + elbowBack,
      torsoShiftX: archerShift * 0.5,
    };
  })();

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: palette.bgSurface, borderColor: palette.borderSubtle },
      ]}
    >
      {/* Card Header */}
      <View style={styles.headerRow}>
        <Text style={[styles.sectionTag, { color: palette.cyan }]}>
          {t.library.dualViewTitle}
        </Text>
        <View style={styles.telemetryChips}>
          <Text style={[styles.monoBadge, { color: palette.textSecondary }]}>
            {t.library.elbowAngle} {elbowAngleDeg}°
          </Text>
        </View>
      </View>

      {/* Dual View SVG Stage */}
      <View style={styles.stageWrap}>
        <Svg width="100%" height={152} viewBox="0 0 332 152">
          {/* LEFT PANEL: SIDE PROFILE */}
          <Rect
            x={1}
            y={1}
            width={194}
            height={150}
            rx={14}
            fill={panelBg}
            stroke={palette.borderSubtle}
            strokeWidth={1.2}
          />
          <SvgText
            x={12}
            y={19}
            fill={palette.textMuted}
            fontSize={8.5}
            fontWeight="700"
          >
            {`${t.library.sideProfile} • ${exercise.biomechanics.inclineLabel[language].toUpperCase()}`}
          </SvgText>

          {/* Ground / Wall / Bench geometry */}
          <Line
            x1={14}
            y1={sideCoords.floorY}
            x2={182}
            y2={sideCoords.floorY}
            stroke={gridStroke}
            strokeWidth={1.5}
            strokeDasharray="4 3"
          />
          {sideCoords.mode === 'wall' && (
            <Line
              x1={sideCoords.wallX}
              y1={28}
              x2={sideCoords.wallX}
              y2={sideCoords.floorY}
              stroke={palette.cyan}
              strokeWidth={3}
              strokeLinecap="round"
            />
          )}
          {sideCoords.mode === 'incline' && (
            <Rect
              x={22}
              y={sideCoords.benchTopY}
              width={48}
              height={sideCoords.floorY - sideCoords.benchTopY}
              rx={5}
              fill={palette.bgSurfaceAlt}
              stroke={palette.borderStrong}
              strokeWidth={1.2}
            />
          )}
          {sideCoords.mode === 'decline' && (
            <Rect
              x={146}
              y={sideCoords.boxY}
              width={36}
              height={sideCoords.floorY - sideCoords.boxY}
              rx={5}
              fill={palette.bgSurfaceAlt}
              stroke={palette.borderStrong}
              strokeWidth={1.2}
            />
          )}

          {/* Clap air-burst effect */}
          {airLift > 4 && (
            <>
              <Line
                x1={sideCoords.hand.x - 10}
                y1={sideCoords.hand.y + 8}
                x2={sideCoords.hand.x - 16}
                y2={sideCoords.hand.y + 13}
                stroke={palette.coral}
                strokeWidth={2}
                strokeLinecap="round"
              />
              <Line
                x1={sideCoords.hand.x + 10}
                y1={sideCoords.hand.y + 8}
                x2={sideCoords.hand.x + 16}
                y2={sideCoords.hand.y + 13}
                stroke={palette.coral}
                strokeWidth={2}
                strokeLinecap="round"
              />
            </>
          )}

          {/* Torso & Legs */}
          <Line
            x1={sideCoords.shoulder.x}
            y1={sideCoords.shoulder.y}
            x2={sideCoords.hip.x}
            y2={sideCoords.hip.y}
            stroke={bodyStroke}
            strokeWidth={4.2}
            strokeLinecap="round"
          />
          <Line
            x1={sideCoords.hip.x}
            y1={sideCoords.hip.y}
            x2={sideCoords.foot.x}
            y2={sideCoords.foot.y}
            stroke={mutedStroke}
            strokeWidth={3.6}
            strokeLinecap="round"
          />
          {sideCoords.mode === 'knee' && (
            <Line
              x1={sideCoords.foot.x}
              y1={sideCoords.foot.y}
              x2={sideCoords.foot.x + 22}
              y2={sideCoords.foot.y - 12}
              stroke={mutedStroke}
              strokeWidth={3}
              strokeLinecap="round"
            />
          )}

          {/* Upper arm & Forearm */}
          <Line
            x1={sideCoords.shoulder.x}
            y1={sideCoords.shoulder.y}
            x2={sideCoords.elbow.x}
            y2={sideCoords.elbow.y}
            stroke={accentColor}
            strokeWidth={3.6}
            strokeLinecap="round"
          />
          <Line
            x1={sideCoords.elbow.x}
            y1={sideCoords.elbow.y}
            x2={sideCoords.hand.x}
            y2={sideCoords.hand.y}
            stroke={palette.cyan}
            strokeWidth={3.6}
            strokeLinecap="round"
          />

          {/* Head & Joint Highlights */}
          <Circle
            cx={sideCoords.head.x}
            cy={sideCoords.head.y}
            r={8.5}
            fill={palette.bgSurfaceAlt}
            stroke={bodyStroke}
            strokeWidth={2.2}
          />
          <Circle
            cx={sideCoords.elbow.x}
            cy={sideCoords.elbow.y}
            r={4}
            fill={accentColor}
          />
          <Circle
            cx={sideCoords.hand.x}
            cy={sideCoords.hand.y}
            r={3.5}
            fill={palette.cyan}
          />

          {/* Dynamic Elbow Angle Callout */}
          <SvgText
            x={Math.min(156, sideCoords.elbow.x + 9)}
            y={Math.min(115, sideCoords.elbow.y + 4)}
            fill={palette.cyan}
            fontSize={9.5}
            fontWeight="700"
          >
            {`${elbowAngleDeg}°`}
          </SvgText>

          {/* Motion Vector Arrow */}
          <Line
            x1={22}
            y1={64}
            x2={22}
            y2={100}
            stroke={accentColor}
            strokeWidth={1.5}
            strokeDasharray="2 2"
          />
          <Path
            d={
              progress < 0.5
                ? 'M18 96 L22 102 L26 96'
                : 'M18 68 L22 62 L26 68'
            }
            stroke={accentColor}
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />

          {/* RIGHT PANEL: TOP-DOWN HAND PLACEMENT */}
          <Rect
            x={203}
            y={1}
            width={128}
            height={150}
            rx={14}
            fill={panelBg}
            stroke={palette.borderSubtle}
            strokeWidth={1.2}
          />
          <SvgText
            x={213}
            y={19}
            fill={palette.textMuted}
            fontSize={8.5}
            fontWeight="700"
          >
            {t.library.topDown}
          </SvgText>

          {/* Top-down shoulder & head guide */}
          <Ellipse
            cx={203 + topDown.cx + topDown.torsoShiftX}
            cy={topDown.torsoY}
            rx={topDown.shoulderHalf}
            ry={13}
            fill="none"
            stroke={gridStroke}
            strokeWidth={1.4}
            strokeDasharray="3 3"
          />
          <Circle
            cx={203 + topDown.cx + topDown.torsoShiftX}
            cy={topDown.torsoY - 14}
            r={6.5}
            fill={palette.bgSurfaceAlt}
            stroke={mutedStroke}
            strokeWidth={1.5}
          />

          {/* Top-down arms to hands */}
          {animationType === 'oneArm' ? (
            <>
              <Line
                x1={203 + topDown.cx - 16}
                y1={topDown.torsoY + 2}
                x2={203 + topDown.cx - 18 - depth * 12}
                y2={topDown.elbowY}
                stroke={accentColor}
                strokeWidth={3}
                strokeLinecap="round"
              />
              <Line
                x1={203 + topDown.cx - 18 - depth * 12}
                y1={topDown.elbowY}
                x2={203 + topDown.cx}
                y2={topDown.handY}
                stroke={palette.cyan}
                strokeWidth={3}
                strokeLinecap="round"
              />
              {/* Free arm tucked behind back */}
              <Path
                d={`M ${203 + topDown.cx + 16} ${topDown.torsoY + 2} Q ${203 + topDown.cx + 22} ${topDown.torsoY + 20} ${203 + topDown.cx + 4} ${topDown.torsoY + 18}`}
                stroke={palette.textMuted}
                strokeWidth={2}
                strokeDasharray="3 2"
                fill="none"
              />
            </>
          ) : (
            <>
              <Line
                x1={203 + topDown.cx - topDown.shoulderHalf + topDown.torsoShiftX}
                y1={topDown.torsoY + 2}
                x2={203 + topDown.leftElbowX}
                y2={topDown.elbowY}
                stroke={accentColor}
                strokeWidth={2.6}
                strokeLinecap="round"
              />
              <Line
                x1={203 + topDown.leftElbowX}
                y1={topDown.elbowY}
                x2={203 + topDown.leftHandX}
                y2={topDown.handY}
                stroke={palette.cyan}
                strokeWidth={2.6}
                strokeLinecap="round"
              />
              <Line
                x1={203 + topDown.cx + topDown.shoulderHalf + topDown.torsoShiftX}
                y1={topDown.torsoY + 2}
                x2={203 + topDown.rightElbowX}
                y2={topDown.elbowY}
                stroke={accentColor}
                strokeWidth={2.6}
                strokeLinecap="round"
              />
              <Line
                x1={203 + topDown.rightElbowX}
                y1={topDown.elbowY}
                x2={203 + topDown.rightHandX}
                y2={topDown.handY}
                stroke={palette.cyan}
                strokeWidth={2.6}
                strokeLinecap="round"
              />
            </>
          )}

          {/* Diamond Triangle Overlay */}
          {animationType === 'diamond' && (
            <Polygon
              points={`${203 + topDown.cx},${topDown.handY - 12} ${203 + topDown.cx - 12},${topDown.handY + 4} ${203 + topDown.cx},${topDown.handY + 12} ${203 + topDown.cx + 12},${topDown.handY + 4}`}
              fill={palette.cyan}
              fillOpacity={0.18}
              stroke={palette.cyan}
              strokeWidth={1.8}
            />
          )}

          {/* Hand Pads */}
          {animationType === 'oneArm' ? (
            <Circle
              cx={203 + topDown.cx}
              cy={topDown.handY}
              r={8}
              fill={accentColor}
              fillOpacity={0.25}
              stroke={accentColor}
              strokeWidth={2}
            />
          ) : (
            <>
              <Circle
                cx={203 + topDown.leftHandX}
                cy={topDown.handY}
                r={6.5}
                fill={accentColor}
                fillOpacity={0.25}
                stroke={accentColor}
                strokeWidth={1.8}
              />
              <Circle
                cx={203 + topDown.rightHandX}
                cy={topDown.handY}
                r={6.5}
                fill={accentColor}
                fillOpacity={0.25}
                stroke={accentColor}
                strokeWidth={1.8}
              />
              {/* Hand Rotation Indicator Ticks (e.g. Pseudo-Planche -45°) */}
              {handRotationDeg !== 0 && (
                <>
                  <Line
                    x1={203 + topDown.leftHandX}
                    y1={topDown.handY}
                    x2={
                      203 +
                      topDown.leftHandX +
                      Math.sin((handRotationDeg * Math.PI) / 180) * 11
                    }
                    y2={
                      topDown.handY -
                      Math.cos((handRotationDeg * Math.PI) / 180) * 11
                    }
                    stroke={palette.textPrimary}
                    strokeWidth={1.6}
                    strokeLinecap="round"
                  />
                  <Line
                    x1={203 + topDown.rightHandX}
                    y1={topDown.handY}
                    x2={
                      203 +
                      topDown.rightHandX -
                      Math.sin((handRotationDeg * Math.PI) / 180) * 11
                    }
                    y2={
                      topDown.handY -
                      Math.cos((handRotationDeg * Math.PI) / 180) * 11
                    }
                    stroke={palette.textPrimary}
                    strokeWidth={1.6}
                    strokeLinecap="round"
                  />
                </>
              )}
            </>
          )}

          {/* Spacing Dimension Bar */}
          <Line
            x1={203 + Math.min(topDown.leftHandX, topDown.cx - 18)}
            y1={120}
            x2={203 + Math.max(topDown.rightHandX, topDown.cx + 18)}
            y2={120}
            stroke={accentColor}
            strokeWidth={1.5}
          />
          <Line
            x1={203 + Math.min(topDown.leftHandX, topDown.cx - 18)}
            y1={116}
            x2={203 + Math.min(topDown.leftHandX, topDown.cx - 18)}
            y2={124}
            stroke={accentColor}
            strokeWidth={1.5}
          />
          <Line
            x1={203 + Math.max(topDown.rightHandX, topDown.cx + 18)}
            y1={116}
            x2={203 + Math.max(topDown.rightHandX, topDown.cx + 18)}
            y2={124}
            stroke={accentColor}
            strokeWidth={1.5}
          />
          <SvgText
            x={267}
            y={138}
            textAnchor="middle"
            fill={accentColor}
            fontSize={8.5}
            fontWeight="700"
          >
            {exercise.biomechanics.spacingLabel[language].toUpperCase()}
          </SvgText>
        </Svg>
      </View>

      {/* Playback Controls Bar */}
      <View
        style={[
          styles.controlsBar,
          { backgroundColor: palette.bgSurfaceAlt },
        ]}
      >
        <Pressable
          onPress={() => setIsPlaying((v) => !v)}
          style={styles.playToggle}
          accessibilityRole="button"
        >
          <Text style={[styles.playText, { color: palette.voltText }]}>
            {isPlaying ? `⏸ ${t.library.pause}` : `▶ ${t.library.play}`}
          </Text>
          <Text style={[styles.phaseText, { color: palette.textSecondary }]}>
            • {phaseLabel}
          </Text>
        </Pressable>

        <View style={styles.speedRow}>
          {([0.5, 1.0, 1.5] as SpeedOption[]).map((sp) => {
            const active = speed === sp;
            return (
              <Pressable
                key={sp}
                onPress={() => setSpeed(sp)}
                style={[
                  styles.speedPill,
                  {
                    backgroundColor: active
                      ? palette.primaryCtaBg
                      : palette.bgSurface,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.speedText,
                    {
                      color: active
                        ? palette.primaryCtaText
                        : palette.textSecondary,
                    },
                  ]}
                >
                  {sp.toFixed(1)}x
                </Text>
              </Pressable>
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
    padding: 12,
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTag: {
    fontFamily: FONTS.monoBold,
    fontSize: 10,
    letterSpacing: 0.8,
  },
  telemetryChips: {
    flexDirection: 'row',
    gap: 8,
  },
  monoBadge: {
    fontFamily: FONTS.monoBold,
    fontSize: 10,
  },
  stageWrap: {
    width: '100%',
  },
  controlsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  playToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 2,
  },
  playText: {
    fontFamily: FONTS.monoBold,
    fontSize: 10,
  },
  phaseText: {
    fontFamily: FONTS.monoMedium,
    fontSize: 9.5,
  },
  speedRow: {
    flexDirection: 'row',
    gap: 4,
  },
  speedPill: {
    borderRadius: 6,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  speedText: {
    fontFamily: FONTS.monoBold,
    fontSize: 10,
  },
});
