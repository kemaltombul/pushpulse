import { useCallback } from 'react';
import { Platform } from 'react-native';
import { useAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';

const tickAsset = require('../../assets/sounds/tick.wav');
const restDoneAsset = require('../../assets/sounds/rest_done.wav');

export function useRepFeedback(hapticsEnabled: boolean, soundEnabled: boolean) {
  const tickPlayer = useAudioPlayer(tickAsset);
  const chimePlayer = useAudioPlayer(restDoneAsset);

  const playRepTick = useCallback(() => {
    if (hapticsEnabled && Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    }
    if (soundEnabled) {
      try {
        tickPlayer.seekTo(0);
        tickPlayer.play();
      } catch {
        // Audio playback unavailable on simulator/web without gesture
      }
    }
  }, [hapticsEnabled, soundEnabled, tickPlayer]);

  const playSuccessChime = useCallback(() => {
    if (hapticsEnabled && Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {}
      );
    }
    if (soundEnabled) {
      try {
        chimePlayer.seekTo(0);
        chimePlayer.play();
      } catch {
        // Audio playback unavailable
      }
    }
  }, [hapticsEnabled, soundEnabled, chimePlayer]);

  return { playRepTick, playSuccessChime };
}
