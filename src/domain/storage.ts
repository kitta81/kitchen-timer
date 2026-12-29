import { MAX_MINUTES, MAX_SECONDS } from './logic';
import { defaultSettings, type TimerSettings } from './types';

/**
 * キッチンタイマーの設定を localStorage に保存する（spec.md「保存仕様」参照）。
 * 実行中の残り時間は保存しない。
 */
export const SETTINGS_KEY = 'kitchen-timer-settings';
export const SCHEMA_VERSION = 1;

function normalizeInt(value: unknown, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(0, Math.trunc(value)));
}

function normalizeSettings(value: unknown): TimerSettings {
  const fallback = defaultSettings();
  if (typeof value !== 'object' || value === null) return fallback;
  const record = value as Record<string, unknown>;
  return {
    minutes: normalizeInt(record.minutes, MAX_MINUTES, fallback.minutes),
    seconds: normalizeInt(record.seconds, MAX_SECONDS, fallback.seconds),
    soundEnabled:
      typeof record.soundEnabled === 'boolean' ? record.soundEnabled : fallback.soundEnabled,
  };
}

export function loadSettings(): TimerSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaultSettings();
    const parsed = JSON.parse(raw) as { version?: unknown; settings?: unknown };
    if (parsed.version !== SCHEMA_VERSION) return defaultSettings();
    return normalizeSettings(parsed.settings);
  } catch {
    return defaultSettings();
  }
}

export function saveSettings(settings: TimerSettings): void {
  try {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ version: SCHEMA_VERSION, settings: normalizeSettings(settings) }),
    );
  } catch {
    // 保存できなくてもタイマー自体は続けられるよう、例外は握りつぶす
  }
}
