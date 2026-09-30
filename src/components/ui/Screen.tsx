import { ReactNode } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/src/components/ui/AppText';
import { colors, space } from '@/src/theme/tokens';

type Props = {
  children: ReactNode;
  title?: string;
  kicker?: string;
  trailing?: ReactNode;
  back?: ReactNode;
  scroll?: boolean;
  tabInset?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
};

export function Screen({
  children,
  title,
  kicker,
  trailing,
  back,
  scroll = true,
  tabInset = false,
  refreshing = false,
  onRefresh,
}: Props) {
  const insets = useSafeAreaInsets();
  const bottom = tabInset ? 108 : insets.bottom + space.lg;

  const header = title || kicker || trailing || back ? (
    <View style={styles.header}>
      <View style={styles.headerText}>
        {back}
        {kicker ? <AppText variant="caption">{kicker}</AppText> : null}
        {title ? (
          <AppText variant="pageTitle" heading>
            {title}
          </AppText>
        ) : null}
      </View>
      {trailing}
    </View>
  ) : null;

  if (!scroll) {
    return (
      <View style={[styles.root, { paddingTop: insets.top + space.sm, paddingBottom: bottom }]}>
        {header}
        <View style={styles.fill}>{children}</View>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={{
        paddingTop: insets.top + space.sm,
        paddingBottom: bottom,
      }}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        onRefresh ? (
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.ink} />
        ) : undefined
      }
    >
      {header}
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: space.lg,
  },
  fill: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: space.md,
    marginBottom: space.lg,
  },
  headerText: {
    flex: 1,
    gap: space.xs,
  },
});
