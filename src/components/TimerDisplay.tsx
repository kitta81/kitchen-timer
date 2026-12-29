import { Card, Progress, Stack, Text } from '@mantine/core';
import { formatRemaining, progressPercent, type TimerState } from '../domain/logic';

const STATUS_LABEL: Record<TimerState['status'], string> = {
  idle: '待機中',
  running: 'カウントダウン中',
  paused: '一時停止中',
  finished: '終了',
};

/** 残り時間と進捗の表示。 */
export function TimerDisplay({ timer }: { timer: TimerState }) {
  return (
    <Card withBorder padding="lg" aria-label="残り時間表示">
      <Stack gap="sm" align="center">
        <Text c="dimmed" size="sm">
          {STATUS_LABEL[timer.status]}
        </Text>
        <Text size="4rem" fw={700} lh={1.1} aria-label="残り時間">
          {formatRemaining(timer.remainingMs)}
        </Text>
        <Progress
          value={progressPercent(timer.totalSeconds, timer.remainingMs)}
          w="100%"
          aria-label="経過割合"
        />
        {timer.status === 'finished' && (
          <Text size="xl" fw={700} c="red" role="alert">
            時間になりました！
          </Text>
        )}
      </Stack>
    </Card>
  );
}
