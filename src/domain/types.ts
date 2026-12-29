/** キッチンタイマーの設定。分・秒と通知音の有無。 */
export interface TimerSettings {
  minutes: number;
  seconds: number;
  soundEnabled: boolean;
}

/** 初期設定（5分・通知音あり）。 */
export function defaultSettings(): TimerSettings {
  return { minutes: 5, seconds: 0, soundEnabled: true };
}

/** よく使う時間のプリセット（分）。 */
export const PRESET_MINUTES: number[] = [1, 3, 5, 10, 15];
