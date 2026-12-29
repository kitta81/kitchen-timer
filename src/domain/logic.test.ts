import { describe, expect, it } from 'vitest';
import {
  createTimer,
  formatRemaining,
  pauseTimer,
  progressPercent,
  resetTimer,
  resumeTimer,
  startTimer,
  tickTimer,
  totalSecondsOf,
} from './logic';

describe('totalSecondsOf', () => {
  it('分・秒を合計秒数にする', () => {
    expect(totalSecondsOf(5, 30)).toBe(330);
    expect(totalSecondsOf(0, 0)).toBe(0);
  });
  it('範囲外・小数は丸める', () => {
    expect(totalSecondsOf(100, 60)).toBe(99 * 60 + 59);
    expect(totalSecondsOf(-1, -5)).toBe(0);
    expect(totalSecondsOf(1.9, 2.9)).toBe(62);
    expect(totalSecondsOf(Number.NaN, Number.POSITIVE_INFINITY)).toBe(0);
  });
});

describe('formatRemaining', () => {
  it('mm:ss 形式で切り上げ表示する', () => {
    expect(formatRemaining(5 * 60 * 1000)).toBe('05:00');
    expect(formatRemaining(61_500)).toBe('01:02');
    expect(formatRemaining(59_001)).toBe('01:00');
    expect(formatRemaining(0)).toBe('00:00');
    expect(formatRemaining(-1000)).toBe('00:00');
    expect(formatRemaining(99 * 60 * 1000 + 59_000)).toBe('99:59');
  });
});

describe('progressPercent', () => {
  it('経過割合を0〜100で返す', () => {
    expect(progressPercent(60, 60_000)).toBe(0);
    expect(progressPercent(60, 30_000)).toBe(50);
    expect(progressPercent(60, 0)).toBe(100);
    expect(progressPercent(0, 0)).toBe(0);
    expect(progressPercent(60, 90_000)).toBe(0);
  });
});

describe('タイマーの状態遷移', () => {
  it('スタート→tick→終了で justFinished になる', () => {
    const started = startTimer(createTimer(10), 1000);
    expect(started.status).toBe('running');
    expect(started.endAt).toBe(11_000);
    const midway = tickTimer(started, 6000);
    expect(midway.justFinished).toBe(false);
    expect(midway.state.remainingMs).toBe(5000);
    const done = tickTimer(midway.state, 11_000);
    expect(done.justFinished).toBe(true);
    expect(done.state.status).toBe('finished');
    expect(done.state.remainingMs).toBe(0);
    // 終了後は tick しても変化しない
    expect(tickTimer(done.state, 20_000).justFinished).toBe(false);
  });
  it('合計0秒ではスタートしない', () => {
    expect(startTimer(createTimer(0), 1000).status).toBe('idle');
  });
  it('一時停止と再開で残り時間が保たれる', () => {
    const started = startTimer(createTimer(60), 0);
    const paused = pauseTimer(started, 20_000);
    expect(paused.status).toBe('paused');
    expect(paused.remainingMs).toBe(40_000);
    // 一時停止中は tick で進まない
    expect(tickTimer(paused, 100_000).state.remainingMs).toBe(40_000);
    const resumed = resumeTimer(paused, 100_000);
    expect(resumed.status).toBe('running');
    expect(resumed.endAt).toBe(140_000);
  });
  it('running 以外の一時停止・paused 以外の再開は何もしない', () => {
    const idle = createTimer(60);
    expect(pauseTimer(idle, 0)).toBe(idle);
    expect(resumeTimer(idle, 0)).toBe(idle);
  });
  it('リセットで設定時間の待機状態に戻る', () => {
    const started = startTimer(createTimer(30), 0);
    const reset = resetTimer(30);
    expect(started.status).toBe('running');
    expect(reset).toEqual({ status: 'idle', totalSeconds: 30, remainingMs: 30_000, endAt: null });
    expect(createTimer(-5).totalSeconds).toBe(0);
  });
});
