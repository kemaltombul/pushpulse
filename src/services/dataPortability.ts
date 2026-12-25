import { Platform } from 'react-native';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { ExportPayload, UserSettings, WorkoutSession } from '../types/models';
import { EXERCISES } from '../data/exercises';

const VALID_EXERCISE_IDS = new Set(EXERCISES.map((e) => e.id));

function escapeCsvCell(val: string | number | undefined): string {
  const s = val === undefined ? '' : String(val);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function sessionsToCsv(sessions: WorkoutSession[]): string {
  const header = [
    'id',
    'exerciseId',
    'totalReps',
    'setCount',
    'setReps',
    'startedAt',
    'completedAt',
    'source',
    'note',
  ].join(',');

  const rows = sessions.map((s) =>
    [
      escapeCsvCell(s.id),
      escapeCsvCell(s.exerciseId),
      escapeCsvCell(s.totalReps),
      escapeCsvCell(s.sets.length),
      escapeCsvCell(s.sets.map((st) => st.reps).join('|')),
      escapeCsvCell(s.startedAt),
      escapeCsvCell(s.completedAt),
      escapeCsvCell(s.source),
      escapeCsvCell(s.note ?? ''),
    ].join(',')
  );

  return [header, ...rows].join('\n');
}

export function sessionsToJson(
  sessions: WorkoutSession[],
  settings: UserSettings
): string {
  const payload: ExportPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    settings,
    sessions,
  };
  return JSON.stringify(payload, null, 2);
}

function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current);
  return cells;
}

export function parseImportedContent(rawText: string): {
  sessions: WorkoutSession[];
  settings?: Partial<UserSettings>;
} {
  const trimmed = rawText.trim();
  if (!trimmed) {
    throw new Error('Empty file');
  }

  // Try JSON first
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    const parsed = JSON.parse(trimmed);
    const list: unknown[] = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.sessions)
        ? parsed.sessions
        : [];
    if (!Array.isArray(list)) {
      throw new Error('Invalid JSON structure');
    }
    const sessions: WorkoutSession[] = list
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
      .map((item, idx) => {
        const totalReps = Math.max(1, Math.round(Number(item.totalReps ?? 0)));
        const exId = String(item.exerciseId ?? 'standard');
        const exerciseId = VALID_EXERCISE_IDS.has(exId) ? exId : 'standard';
        const completedAt =
          typeof item.completedAt === 'string' && !Number.isNaN(Date.parse(item.completedAt))
            ? item.completedAt
            : new Date().toISOString();
        const startedAt =
          typeof item.startedAt === 'string' && !Number.isNaN(Date.parse(item.startedAt))
            ? item.startedAt
            : completedAt;

        const rawSets = Array.isArray(item.sets) ? item.sets : [];
        const sets =
          rawSets.length > 0
            ? rawSets.map((st: Record<string, unknown>, sIdx: number) => ({
                id: String(st?.id ?? `imp-set-${Date.now()}-${idx}-${sIdx}`),
                reps: Math.max(1, Math.round(Number(st?.reps ?? totalReps))),
                restSec: typeof st?.restSec === 'number' ? st.restSec : undefined,
                completedAt:
                  typeof st?.completedAt === 'string' ? st.completedAt : completedAt,
              }))
            : [
                {
                  id: `imp-set-${Date.now()}-${idx}-0`,
                  reps: totalReps,
                  completedAt,
                },
              ];

        return {
          id: String(item.id ?? `imp-${Date.now()}-${idx}`),
          exerciseId,
          totalReps: sets.reduce((sum, s) => sum + s.reps, 0),
          sets,
          startedAt,
          completedAt,
          source: 'imported' as const,
          note: typeof item.note === 'string' && item.note ? item.note : undefined,
        };
      });

    return {
      sessions,
      settings:
        !Array.isArray(parsed) && parsed?.settings && typeof parsed.settings === 'object'
          ? parsed.settings
          : undefined,
    };
  }

  // Fallback: CSV parsing
  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) {
    throw new Error('CSV must include header and at least one row');
  }

  const header = splitCsvLine(lines[0]).map((h) => h.trim());
  const idxOf = (col: string) => header.indexOf(col);
  const idIdx = idxOf('id');
  const exIdx = idxOf('exerciseId');
  const repsIdx = idxOf('totalReps');
  const setRepsIdx = idxOf('setReps');
  const startIdx = idxOf('startedAt');
  const endIdx = idxOf('completedAt');
  const noteIdx = idxOf('note');

  if (repsIdx === -1) {
    throw new Error('CSV missing totalReps column');
  }

  const sessions: WorkoutSession[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    const totalReps = Math.max(1, Math.round(Number(cols[repsIdx] ?? 0)));
    if (!Number.isFinite(totalReps) || totalReps <= 0) continue;

    const rawEx = exIdx >= 0 ? cols[exIdx]?.trim() : 'standard';
    const exerciseId = VALID_EXERCISE_IDS.has(rawEx) ? rawEx : 'standard';
    const completedAt =
      endIdx >= 0 && cols[endIdx] && !Number.isNaN(Date.parse(cols[endIdx]))
        ? cols[endIdx]
        : new Date().toISOString();
    const startedAt =
      startIdx >= 0 && cols[startIdx] && !Number.isNaN(Date.parse(cols[startIdx]))
        ? cols[startIdx]
        : completedAt;

    const setNumbers =
      setRepsIdx >= 0 && cols[setRepsIdx]
        ? cols[setRepsIdx]
            .split('|')
            .map((v) => Math.max(1, Math.round(Number(v))))
            .filter((n) => Number.isFinite(n) && n > 0)
        : [totalReps];

    const finalSetNums = setNumbers.length > 0 ? setNumbers : [totalReps];

    sessions.push({
      id: (idIdx >= 0 && cols[idIdx]) || `csv-${Date.now()}-${i}`,
      exerciseId,
      totalReps: finalSetNums.reduce((a, b) => a + b, 0),
      sets: finalSetNums.map((r, sIdx) => ({
        id: `csv-set-${Date.now()}-${i}-${sIdx}`,
        reps: r,
        completedAt,
      })),
      startedAt,
      completedAt,
      source: 'imported',
      note: noteIdx >= 0 && cols[noteIdx] ? cols[noteIdx] : undefined,
    });
  }

  if (sessions.length === 0) {
    throw new Error('No valid workout rows found in CSV');
  }

  return { sessions };
}

async function writeAndShareTextFile(
  filename: string,
  content: string,
  mimeType: string
): Promise<boolean> {
  if (Platform.OS === 'web') {
    if (typeof document !== 'undefined') {
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
      return true;
    }
    return false;
  }

  const file = new File(Paths.cache, filename);
  if (file.exists) {
    file.delete();
  }
  file.create({ overwrite: true });
  file.write(content);

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(file.uri, {
      mimeType,
      dialogTitle: filename,
    });
  }
  return true;
}

export async function exportSessionsJson(
  sessions: WorkoutSession[],
  settings: UserSettings
): Promise<boolean> {
  const stamp = new Date().toISOString().slice(0, 10);
  return writeAndShareTextFile(
    `pushpulse-backup-${stamp}.json`,
    sessionsToJson(sessions, settings),
    'application/json'
  );
}

export async function exportSessionsCsv(
  sessions: WorkoutSession[]
): Promise<boolean> {
  const stamp = new Date().toISOString().slice(0, 10);
  return writeAndShareTextFile(
    `pushpulse-workouts-${stamp}.csv`,
    sessionsToCsv(sessions),
    'text/csv'
  );
}

export async function pickAndParseImportFile(): Promise<{
  sessions: WorkoutSession[];
  settings?: Partial<UserSettings>;
} | null> {
  const res = await DocumentPicker.getDocumentAsync({
    type: ['application/json', 'text/csv', 'text/plain', '*/*'],
    copyToCacheDirectory: true,
  });

  if (res.canceled || !res.assets || res.assets.length === 0) {
    return null;
  }

  const asset = res.assets[0];
  let content = '';
  if (Platform.OS === 'web' && asset.file) {
    content = await asset.file.text();
  } else {
    const file = new File(asset.uri);
    content = await file.text();
  }

  return parseImportedContent(content);
}
