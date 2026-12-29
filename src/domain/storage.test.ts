import { beforeEach, describe, expect, it } from 'vitest';
import { SCHEMA_VERSION, SETTINGS_KEY, loadSettings, saveSettings } from './storage';
import { defaultSettings } from './types';

describe('storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('保存がなければ初期設定を返す', () => {
    expect(loadSettings()).toEqual(defaultSettings());
    expect(SETTINGS_KEY).toBe('kitchen-timer-settings');
  });

  it('保存した設定を読み戻せる', () => {
    saveSettings({ minutes: 3, seconds: 30, soundEnabled: false });
    expect(loadSettings()).toEqual({ minutes: 3, seconds: 30, soundEnabled: false });
    const raw = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}') as { version: number };
    expect(raw.version).toBe(SCHEMA_VERSION);
  });

  it('壊れたJSON・未知バージョンは初期設定として扱う', () => {
    localStorage.setItem(SETTINGS_KEY, '{broken');
    expect(loadSettings()).toEqual(defaultSettings());
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ version: 99, settings: { minutes: 1, seconds: 1, soundEnabled: false } }),
    );
    expect(loadSettings()).toEqual(defaultSettings());
  });

  it('範囲外の値は丸め、型違いは初期値に戻す', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({
        version: SCHEMA_VERSION,
        settings: { minutes: 200, seconds: -3, soundEnabled: 'yes' },
      }),
    );
    expect(loadSettings()).toEqual({ minutes: 99, seconds: 0, soundEnabled: true });
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ version: SCHEMA_VERSION, settings: { minutes: '5', seconds: 2.7 } }),
    );
    expect(loadSettings()).toEqual({ minutes: 5, seconds: 2, soundEnabled: true });
  });

  it('settings がオブジェクトでなければ初期設定を返す', () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ version: SCHEMA_VERSION, settings: null }));
    expect(loadSettings()).toEqual(defaultSettings());
  });
});
