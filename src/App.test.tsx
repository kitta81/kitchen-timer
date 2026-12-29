import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { SETTINGS_KEY } from './domain/storage';

function stubAudio() {
  const start = vi.fn();
  class FakeAudioContext {
    currentTime = 0;
    destination = {};
    createOscillator() {
      return { type: '', frequency: { value: 0 }, connect: vi.fn(), start, stop: vi.fn() };
    }
    createGain() {
      return {
        gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
        connect: vi.fn(),
      };
    }
    close = vi.fn(() => Promise.resolve());
  }
  vi.stubGlobal('AudioContext', FakeAudioContext);
  return start;
}

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('初期設定（5分）の残り時間を表示する', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'キッチンタイマーツール' })).toBeInTheDocument();
    expect(screen.getByLabelText('残り時間')).toHaveTextContent('05:00');
    expect(screen.getByText('待機中')).toBeInTheDocument();
  });

  it('保存済み設定を復元する', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ version: 1, settings: { minutes: 1, seconds: 30, soundEnabled: false } }),
    );
    render(<App />);
    expect(screen.getByLabelText('残り時間')).toHaveTextContent('01:30');
  });

  it('プリセットで時間を設定でき保存される', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: '3分' }));
    expect(screen.getByLabelText('残り時間')).toHaveTextContent('03:00');
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}') as {
      settings: { minutes: number; seconds: number };
    };
    expect(saved.settings).toMatchObject({ minutes: 3, seconds: 0 });
  });

  it('スタート→一時停止→再開→リセットができる', async () => {
    vi.useFakeTimers();
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: '1分' }));
    fireEvent.click(screen.getByRole('button', { name: 'スタート' }));
    expect(screen.getByText('カウントダウン中')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect(screen.getByLabelText('残り時間')).toHaveTextContent('00:50');
    fireEvent.click(screen.getByRole('button', { name: '一時停止' }));
    expect(screen.getByText('一時停止中')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect(screen.getByLabelText('残り時間')).toHaveTextContent('00:50');
    fireEvent.click(screen.getByRole('button', { name: '再開' }));
    act(() => {
      vi.advanceTimersByTime(5_000);
    });
    expect(screen.getByLabelText('残り時間')).toHaveTextContent('00:45');
    fireEvent.click(screen.getByRole('button', { name: 'リセット' }));
    expect(screen.getByLabelText('残り時間')).toHaveTextContent('01:00');
    expect(screen.getByText('待機中')).toBeInTheDocument();
  });

  it('終了時に画面表示と通知音で知らせる', async () => {
    vi.useFakeTimers();
    const start = stubAudio();
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ version: 1, settings: { minutes: 0, seconds: 2, soundEnabled: true } }),
    );
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'スタート' }));
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByLabelText('残り時間')).toHaveTextContent('00:00');
    expect(screen.getByText('時間になりました！')).toBeInTheDocument();
    expect(screen.getByText('設定した時間が経過しました。')).toBeInTheDocument();
    expect(start).toHaveBeenCalledTimes(3);
    // 終了後にもう一度スタートできる
    fireEvent.click(screen.getByRole('button', { name: 'スタート' }));
    expect(screen.getByText('カウントダウン中')).toBeInTheDocument();
  });

  it('通知音オフでは終了しても音を鳴らさない', async () => {
    vi.useFakeTimers();
    const start = stubAudio();
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ version: 1, settings: { minutes: 0, seconds: 1, soundEnabled: false } }),
    );
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'スタート' }));
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByText('時間になりました！')).toBeInTheDocument();
    expect(start).not.toHaveBeenCalled();
  });

  it('0分0秒ではスタートできない', async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ version: 1, settings: { minutes: 0, seconds: 0, soundEnabled: true } }),
    );
    render(<App />);
    expect(screen.getByRole('button', { name: 'スタート' })).toBeDisabled();
    await user.click(screen.getByLabelText('通知音'));
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}') as {
      settings: { soundEnabled: boolean };
    };
    expect(saved.settings.soundEnabled).toBe(false);
  });
});
