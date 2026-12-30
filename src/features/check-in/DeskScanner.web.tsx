import jsQR from 'jsqr';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppButton } from '@/src/components/ui/AppButton';
import { AppText } from '@/src/components/ui/AppText';
import { colors, space } from '@/src/theme/tokens';

type Props = { onRead: (value: string) => void };

const READ_EVERY_MS = 150;

// expo-camera downloads its web decoder on first use, which fails offline.
// jsQR ships inside the app instead.
export function DeskScanner({ onRead }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const read = useRef(onRead);
  const [problem, setProblem] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    read.current = onRead;
  }, [onRead]);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let timer: ReturnType<typeof setInterval> | undefined;
    let closed = false;
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d', { willReadFrequently: true });

    async function start() {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('unsupported');
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      const element = video.current;
      if (closed || !element) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      element.srcObject = stream;
      await element.play();
      timer = setInterval(() => {
        if (!context || !element.videoWidth) return;
        const scale = Math.min(1, 640 / element.videoWidth);
        canvas.width = Math.round(element.videoWidth * scale);
        canvas.height = Math.round(element.videoHeight * scale);
        context.drawImage(element, 0, 0, canvas.width, canvas.height);
        const frame = context.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(frame.data, frame.width, frame.height, { inversionAttempts: 'dontInvert' });
        if (code?.data) read.current(code.data);
      }, READ_EVERY_MS);
    }

    start().catch((error: unknown) => {
      if (closed) return;
      const name = error instanceof DOMException ? error.name : '';
      setProblem(
        name === 'NotAllowedError'
          ? 'Allow camera access for this site in your browser settings, then try again.'
          : name === 'NotFoundError'
            ? 'This device has no camera.'
            : 'The camera could not start. Close other apps that use it and try again.',
      );
    });

    return () => {
      closed = true;
      clearInterval(timer);
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [attempt]);

  if (problem) {
    return (
      <View style={[styles.fill, styles.ask]}>
        <AppText variant="sectionTitle" color={colors.onDark}>
          Camera unavailable
        </AppText>
        <AppText variant="body" color={colors.onDarkMuted}>
          {problem}
        </AppText>
        <AppButton
          label="Try again"
          onPress={() => {
            setProblem(null);
            setAttempt((current) => current + 1);
          }}
        />
      </View>
    );
  }
  return (
    <video
      ref={video}
      muted
      playsInline
      aria-label="Camera preview"
      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
    />
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  ask: { justifyContent: 'center', gap: space.lg, padding: space.xxl },
});
