import { FlashList, ListRenderItem } from '@shopify/flash-list';
import { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { EmptyState } from '@/src/components/ui/EmptyState';
import { ErrorState } from '@/src/components/ui/ErrorState';
import { LoadingSkeleton } from '@/src/components/ui/LoadingSkeleton';
import { space } from '@/src/theme/tokens';

type Props<T> = {
  data: T[];
  renderItem: ListRenderItem<T>;
  keyExtractor: (item: T) => string;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
  emptyTitle: string;
  emptyBody: string;
  onEndReached?: () => void;
  isFetchingNextPage?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  ListHeaderComponent?: ReactElement;
};

export function PagedList<T>({
  data,
  renderItem,
  keyExtractor,
  isLoading,
  isError,
  error,
  onRetry,
  emptyTitle,
  emptyBody,
  onEndReached,
  isFetchingNextPage,
  refreshing,
  onRefresh,
  ListHeaderComponent,
}: Props<T>) {
  if (isLoading && data.length === 0) {
    return (
      <View style={styles.pad}>
        {ListHeaderComponent}
        <LoadingSkeleton />
      </View>
    );
  }

  if (isError && data.length === 0) {
    return (
      <View style={styles.pad}>
        {ListHeaderComponent}
        <ErrorState error={error} onRetry={onRetry} />
      </View>
    );
  }

  return (
    <FlashList
      style={styles.list}
      data={data}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      ListHeaderComponent={ListHeaderComponent}
      ItemSeparatorComponent={Separator}
      contentContainerStyle={styles.content}
      onEndReached={onEndReached}
      onEndReachedThreshold={0.4}
      refreshing={refreshing}
      onRefresh={onRefresh}
      ListEmptyComponent={<EmptyState title={emptyTitle} body={emptyBody} />}
      ListFooterComponent={isFetchingNextPage ? <LoadingSkeleton lines={1} height={56} /> : null}
    />
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  pad: {
    gap: space.md,
  },
  content: {
    paddingBottom: space.xxl,
  },
  list: {
    flex: 1,
  },
  separator: {
    height: space.sm,
  },
});
