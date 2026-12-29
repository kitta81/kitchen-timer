import {
  Alert,
  Button,
  Card,
  Container,
  Group,
  MantineProvider,
  NumberInput,
  Stack,
  Switch,
  Text,
  Title,
} from '@mantine/core';
import { useEffect, useRef, useState } from 'react';
import { TimerDisplay } from './components/TimerDisplay';
import {
  createTimer,
  pauseTimer,
  resetTimer,
  resumeTimer,
  startTimer,
  tickTimer,
  totalSecondsOf,
  type TimerState,
} from './domain/logic';
import { loadSettings, saveSettings } from './domain/storage';
import { PRESET_MINUTES, type TimerSettings } from './domain/types';
import { playBeep } from './lib/beep';

export default function App() {
  const [settings, setSettings] = useState<TimerSettings>(() => loadSettings());
  const [timer, setTimer] = useState<TimerState>(() =>
    createTimer(totalSecondsOf(settings.minutes, settings.seconds)),
  );
  const soundEnabledRef = useRef(settings.soundEnabled);

  useEffect(() => {
    saveSettings(settings);
    soundEnabledRef.current = settings.soundEnabled;
  }, [settings]);

  useEffect(() => {
    if (timer.status !== 'running') return undefined;
    const interval = window.setInterval(() => {
      setTimer((prev) => {
        const { state, justFinished } = tickTimer(prev, Date.now());
        if (justFinished && soundEnabledRef.current) {
          playBeep();
        }
        return state;
      });
    }, 200);
    return () => window.clearInterval(interval);
  }, [timer.status]);

  const totalSeconds = totalSecondsOf(settings.minutes, settings.seconds);
  const isActive = timer.status === 'running' || timer.status === 'paused';

  function updateSettings(next: TimerSettings) {
    setSettings(next);
    if (!isActive) {
      setTimer(createTimer(totalSecondsOf(next.minutes, next.seconds)));
    }
  }

  return (
    <MantineProvider defaultColorScheme="auto">
      <Container size="sm" py="xl">
        <Stack gap="lg">
          <div>
            <Title order={1}>キッチンタイマーツール</Title>
            <Text c="dimmed">
              分・秒を指定してカウントダウンし、終了を通知音（Web
              Audioで生成）と画面表示で知らせます。設定はブラウザの localStorage に保存されます。
            </Text>
          </div>

          <TimerDisplay timer={timer} />

          {timer.status === 'finished' && (
            <Alert color="red" title="タイマー終了" role="alert">
              設定した時間が経過しました。
            </Alert>
          )}

          <Card withBorder padding="lg">
            <Stack gap="md">
              <Group align="flex-end" wrap="wrap">
                <NumberInput
                  label="分"
                  aria-label="分"
                  min={0}
                  max={99}
                  value={settings.minutes}
                  disabled={isActive}
                  onChange={(value) =>
                    updateSettings({
                      ...settings,
                      minutes: typeof value === 'number' ? value : 0,
                    })
                  }
                  w={120}
                />
                <NumberInput
                  label="秒"
                  aria-label="秒"
                  min={0}
                  max={59}
                  value={settings.seconds}
                  disabled={isActive}
                  onChange={(value) =>
                    updateSettings({
                      ...settings,
                      seconds: typeof value === 'number' ? value : 0,
                    })
                  }
                  w={120}
                />
                <Switch
                  label="通知音"
                  aria-label="通知音"
                  checked={settings.soundEnabled}
                  onChange={(event) =>
                    updateSettings({ ...settings, soundEnabled: event.currentTarget.checked })
                  }
                />
              </Group>
              <Group wrap="wrap">
                {PRESET_MINUTES.map((minutes) => (
                  <Button
                    key={minutes}
                    variant="default"
                    disabled={isActive}
                    onClick={() => updateSettings({ ...settings, minutes, seconds: 0 })}
                  >
                    {minutes}分
                  </Button>
                ))}
              </Group>
              <Group wrap="wrap">
                {timer.status === 'running' ? (
                  <Button onClick={() => setTimer((prev) => pauseTimer(prev, Date.now()))}>
                    一時停止
                  </Button>
                ) : timer.status === 'paused' ? (
                  <Button onClick={() => setTimer((prev) => resumeTimer(prev, Date.now()))}>
                    再開
                  </Button>
                ) : (
                  <Button
                    disabled={totalSeconds <= 0}
                    onClick={() =>
                      setTimer((prev) =>
                        startTimer(
                          timer.status === 'finished' ? createTimer(totalSeconds) : prev,
                          Date.now(),
                        ),
                      )
                    }
                  >
                    スタート
                  </Button>
                )}
                <Button variant="default" onClick={() => setTimer(resetTimer(totalSeconds))}>
                  リセット
                </Button>
              </Group>
            </Stack>
          </Card>
        </Stack>
      </Container>
    </MantineProvider>
  );
}
