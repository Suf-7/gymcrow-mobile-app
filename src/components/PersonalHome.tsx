import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { ErrorState } from '@/src/components/ui/ErrorState';
import { ListRow } from '@/src/components/ui/ListRow';
import { Screen } from '@/src/components/ui/Screen';
import { StatCard } from '@/src/components/ui/StatCard';
import { firstName, timeGreeting, todayISO } from '@/src/lib/format';
import { dailyCalorieTotal } from '@/src/lib/health';
import { api } from '@/src/services/api';
import { space } from '@/src/theme/tokens';

/** Home for people who use the app without a gym. */
export function PersonalHome({ name }: { name: string }) {
  const router = useRouter();
  const calories = useQuery({ queryKey: ['calories', 'today'], queryFn: () => api.calories(null) });
  const total = dailyCalorieTotal(calories.data?.items ?? [], todayISO());

  return (
    <Screen
      kicker={timeGreeting(new Date())}
      title={firstName(name)}
      tabInset
      refreshing={calories.isRefetching}
      onRefresh={() => calories.refetch()}
    >
      <View style={styles.stack}>
        {calories.isError ? <ErrorState error={calories.error} onRetry={() => calories.refetch()} /> : null}
        <StatCard label="Calories today" value={`${total} kcal`} />
        <ListRow title="Health logs" subtitle="Weight and calories, private to you" onPress={() => router.push('/(member)/health')} />
        <ListRow title="Workouts" subtitle="Follow along at home or at the gym" onPress={() => router.push('/(member)/(tabs)/train')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: space.md,
  },
});
