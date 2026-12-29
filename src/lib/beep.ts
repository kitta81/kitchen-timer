/**
 * 終了通知音を Web Audio で生成する（外部音源ファイルは使わない）。
 * 短い電子音を3回鳴らす。AudioContext が使えない環境では何もしない。
 */
export function playBeep(): void {
  const AudioContextClass =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return;
  const context = new AudioContextClass();
  const startAt = context.currentTime;
  for (let i = 0; i < 3; i += 1) {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = 880;
    const beepStart = startAt + i * 0.35;
    gain.gain.setValueAtTime(0.0001, beepStart);
    gain.gain.exponentialRampToValueAtTime(0.3, beepStart + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, beepStart + 0.25);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(beepStart);
    oscillator.stop(beepStart + 0.3);
  }
  window.setTimeout(() => {
    void context.close();
  }, 1500);
}
