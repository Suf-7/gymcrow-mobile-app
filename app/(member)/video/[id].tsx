import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { AppText } from '@/src/components/ui/AppText';
import { BackButton } from '@/src/components/ui/BackButton';
import { ErrorState } from '@/src/components/ui/ErrorState';
import { LoadingSkeleton } from '@/src/components/ui/LoadingSkeleton';
import { Screen } from '@/src/components/ui/Screen';
import { StatusPill } from '@/src/components/ui/StatusPill';
import { WorkoutPlayer } from '@/src/components/WorkoutPlayer';
import { api } from '@/src/services/api';
import { colors, space } from '@/src/theme/tokens';
import { StyleSheet, View } from 'react-native';

export default function VideoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const video = useQuery({
    queryKey: ['video', id],
    queryFn: () => api.video(id),
    enabled: Boolean(id),
  });

  return (
    <Screen title={video.data?.title ?? 'Video'} kicker="Train" back={<BackButton />}>
      {video.isLoading ? <LoadingSkeleton lines={2} height={160} /> : null}
      {video.isError ? <ErrorState error={video.error} onRetry={() => video.refetch()} /> : null}
      {video.data ? (
        <View style={styles.stack}>
          <WorkoutPlayer url={video.data.streamUrl} title={video.data.title} />
          <StatusPill label={video.data.category} tone="neutral" />
          <AppText variant="body" color={colors.muted}>
            {video.data.description}
          </AppText>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: space.lg,
  },
});
