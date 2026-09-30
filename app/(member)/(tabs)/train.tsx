import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { PagedList } from '@/src/components/PagedList';
import { AppText } from '@/src/components/ui/AppText';
import { Screen } from '@/src/components/ui/Screen';
import { StatusPill } from '@/src/components/ui/StatusPill';
import { pageItems } from '@/src/lib/pagination';
import { api } from '@/src/services/api';
import type { WorkoutVideo } from '@/src/types/api';
import { colors, radius, space } from '@/src/theme/tokens';
import { useState } from 'react';

export default function TrainScreen() {
  const router = useRouter();
  const [category, setCategory] = useState<string | null>(null);
  const categories = useQuery({ queryKey: ['video-categories'], queryFn: () => api.videoCategories() });
  const videos = useInfiniteQuery({
    queryKey: ['videos', category],
    queryFn: ({ pageParam }) => api.videos(pageParam, category),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });

  return (
    <Screen title="Train" kicker="Published videos" scroll={false} tabInset>
      <PagedList
        data={pageItems(videos.data?.pages)}
        keyExtractor={(item) => item.id}
        isLoading={videos.isLoading}
        isError={videos.isError}
        error={videos.error}
        onRetry={() => videos.refetch()}
        emptyTitle="No videos published"
        emptyBody="Published workout videos from your gym will show up here."
        isFetchingNextPage={videos.isFetchingNextPage}
        refreshing={videos.isRefetching}
        onRefresh={() => videos.refetch()}
        onEndReached={() => {
          if (videos.hasNextPage) videos.fetchNextPage();
        }}
        ListHeaderComponent={
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
            <Chip label="All" selected={category == null} onPress={() => setCategory(null)} />
            {(categories.data ?? []).map((item) => (
              <Chip key={item} label={item} selected={category === item} onPress={() => setCategory(item)} />
            ))}
          </ScrollView>
        }
        renderItem={({ item }) => <VideoRow video={item} onPress={() => router.push(`/(member)/video/${item.id}`)} />}
      />
    </Screen>
  );
}

function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      <AppText variant="label" color={selected ? colors.onDark : colors.muted}>
        {label}
      </AppText>
    </Pressable>
  );
}

function VideoRow({ video, onPress }: { video: WorkoutVideo; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={video.title} onPress={onPress} style={styles.row}>
      <View style={styles.copy}>
        <AppText variant="cardTitle">{video.title}</AppText>
        <AppText variant="caption">{video.description}</AppText>
      </View>
      <StatusPill label={video.category} tone="neutral" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  filters: {
    gap: space.sm,
    paddingBottom: space.md,
  },
  chip: {
    minHeight: 44,
    paddingHorizontal: space.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipSelected: {
    backgroundColor: colors.dark,
    borderColor: colors.dark,
  },
  row: {
    minHeight: 76,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  copy: {
    flex: 1,
    gap: 4,
  },
});
