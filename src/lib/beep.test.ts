import { afterEach, describe, expect, it, vi } from 'vitest';
import { playBeep } from './beep';

describe('playBeep', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('Web Audio で電子音を3回鳴らして閉じる', () => {
    vi.useFakeTimers();
    const start = vi.fn();
    const stop = vi.fn();
    const close = vi.fn(() => Promise.resolve());
    class FakeAudioContext {
      currentTime = 10;
      destination = {};
      createOscillator() {
        return {
          type: '',
          frequency: { value: 0 },
          connect: vi.fn(),
          start,
          stop,
        };
      }
      createGain() {
        return {
          gain: {
            setValueAtTime: vi.fn(),
            exponentialRampToValueAtTime: vi.fn(),
          },
          connect: vi.fn(),
        };
      }
      close = close;
    }
    vi.stubGlobal('AudioContext', FakeAudioContext);
    playBeep();
    expect(start).toHaveBeenCalledTimes(3);
    expect(stop).toHaveBeenCalledTimes(3);
    expect(start).toHaveBeenCalledWith(10);
    vi.advanceTimersByTime(1500);
    expect(close).toHaveBeenCalledTimes(1);
  });

  it('AudioContext が使えない環境では何もしない', () => {
    vi.stubGlobal('AudioContext', undefined);
    expect(() => playBeep()).not.toThrow();
  });
});
