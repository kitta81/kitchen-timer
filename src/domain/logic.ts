/**
 * キッチンタイマーの純粋な計算（spec.md「タイマーの仕様」参照）。
 * 残り時間は終了予定時刻（endAt）との差で求め、表示の遅れに影響されない。
 */
export type TimerStatus = 'idle' | 'running' | 'paused' | 'finished';

export interface TimerState {
  status: TimerStatus;
  /** 設定した合計秒数。 */
  totalSeconds: number;
  /** 残りミリ秒（running 中は endAt から都度計算する）。 */
  remainingMs: number;
  /** running 中の終了予定時刻（epoch ms）。それ以外は null。 */
  endAt: number | null;
}

export const MAX_MINUTES = 99;
export const MAX_SECONDS = 59;

function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.trunc(value)));
}

/** 分・秒の入力を範囲内に丸めて合計秒数にする。 */
export function totalSecondsOf(minutes: number, seconds: number): number {
  return clampInt(minutes, 0, MAX_MINUTES) * 60 + clampInt(seconds, 0, MAX_SECONDS);
}

/** 残り秒数を mm:ss 形式に整形する（切り上げ表示）。 */
export function formatRemaining(remainingMs: number): string {
  const totalSec = Math.max(0, Math.ceil(remainingMs / 1000));
  const minutes = Math.floor(totalSec / 60);
  const seconds = totalSec % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/** 経過割合（0〜100）。合計が0なら0。 */
export function progressPercent(totalSeconds: number, remainingMs: number): number {
  if (totalSeconds <= 0) return 0;
  const elapsed = totalSeconds * 1000 - remainingMs;
  return Math.min(100, Math.max(0, (elapsed / (totalSeconds * 1000)) * 100));
}

/** 待機状態のタイマーを作る。 */
export function createTimer(totalSeconds: number): TimerState {
  const total = Math.max(0, Math.trunc(totalSeconds));
  return { status: 'idle', totalSeconds: total, remainingMs: total * 1000, endAt: null };
}

/** スタートする。合計0秒では開始しない。 */
export function startTimer(state: TimerState, now: number): TimerState {
  if (state.totalSeconds <= 0) return state;
  return {
    status: 'running',
    totalSeconds: state.totalSeconds,
    remainingMs: state.totalSeconds * 1000,
    endAt: now + state.totalSeconds * 1000,
  };
}

/** 一時停止する。running 以外では何もしない。 */
export function pauseTimer(state: TimerState, now: number): TimerState {
  if (state.status !== 'running' || state.endAt === null) return state;
  return { ...state, status: 'paused', remainingMs: Math.max(0, state.endAt - now), endAt: null };
}

/** 再開する。paused 以外では何もしない。 */
export function resumeTimer(state: TimerState, now: number): TimerState {
  if (state.status !== 'paused') return state;
  return { ...state, status: 'running', endAt: now + state.remainingMs };
}

/** 設定時間に戻して待機状態にする。 */
export function resetTimer(totalSeconds: number): TimerState {
  return createTimer(totalSeconds);
}

/**
 * 時刻 now 時点の状態へ進める。
 * running で終了予定を過ぎたら finished になり、justFinished が true になる。
 */
export function tickTimer(
  state: TimerState,
  now: number,
): { state: TimerState; justFinished: boolean } {
  if (state.status !== 'running' || state.endAt === null) {
    return { state, justFinished: false };
  }
  const remainingMs = state.endAt - now;
  if (remainingMs <= 0) {
    return {
      state: { ...state, status: 'finished', remainingMs: 0, endAt: null },
      justFinished: true,
    };
  }
  return { state: { ...state, remainingMs }, justFinished: false };
}
