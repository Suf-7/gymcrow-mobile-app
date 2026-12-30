import { useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { AppButton } from '@/src/components/ui/AppButton';
import { AppText } from '@/src/components/ui/AppText';
import { youtubeId } from '@/src/lib/youtube';
import { colors, radius, space } from '@/src/theme/tokens';

type Props = {
  url: string;
  title: string;
};

export function WorkoutPlayer({ url, title }: Props) {
  const videoId = youtubeId(url);
  const [failed, setFailed] = useState(false);

  return (
    <View style={styles.wrap}>
      {failed ? (
        <View style={styles.fallback}>
          <AppText variant="body" color={colors.onDark}>
            This video could not play here.
          </AppText>
        </View>
      ) : videoId ? (
        <YoutubeEmbed videoId={videoId} title={title} onError={() => setFailed(true)} />
      ) : (
        <StreamPlayer url={url} onError={() => setFailed(true)} />
      )}
      <AppButton label="Open video" variant="soft" onPress={() => Linking.openURL(url)} />
      <AppText variant="caption" accessibilityLabel={`Playback for ${title}`}>
        Playback streams from the gym library. Opening the video leaves GymCrow.
      </AppText>
    </View>
  );
}

function YoutubeEmbed({ videoId, title, onError }: { videoId: string; title: string; onError: () => void }) {
  return (
    <View style={styles.stream}>
      <iframe
        title={title}
        src={`https://www.youtube-nocookie.com/embed/${videoId}`}
        style={{ width: '100%', height: '100%', border: 0 }}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        onError={onError}
      />
    </View>
  );
}

function StreamPlayer({ url, onError }: { url: string; onError: () => void }) {
  const player = useVideoPlayer(url);
  useEffect(() => {
    const subscription = player.addListener('statusChange', ({ status }) => {
      if (status === 'error') onError();
    });
    return () => subscription.remove();
  }, [onError, player]);

  return (
    <Pressable accessibilityLabel="Play video" style={styles.stream}>
      <VideoView player={player} nativeControls style={styles.stream} contentFit="contain" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: space.md,
  },
  stream: {
    height: 210,
    borderRadius: radius.card,
    overflow: 'hidden',
    backgroundColor: colors.dark,
  },
  fallback: {
    height: 210,
    borderRadius: radius.card,
    backgroundColor: colors.dark,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.lg,
  },
});
