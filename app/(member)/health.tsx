import { zodResolver } from '@hookform/resolvers/zod';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Keyboard, StyleSheet, View } from 'react-native';
import { WeightChart } from '@/src/components/WeightChart';
import { AppButton } from '@/src/components/ui/AppButton';
import { AppText } from '@/src/components/ui/AppText';
import { BackButton } from '@/src/components/ui/BackButton';
import { BottomSheet } from '@/src/components/ui/BottomSheet';
import { ConfirmationDialog } from '@/src/components/ui/ConfirmationDialog';
import { FormField } from '@/src/components/ui/FormField';
import { ListRow } from '@/src/components/ui/ListRow';
import { LoadingSkeleton } from '@/src/components/ui/LoadingSkeleton';
import { ErrorState } from '@/src/components/ui/ErrorState';
import { Screen } from '@/src/components/ui/Screen';
import { SectionHeader } from '@/src/components/ui/SectionHeader';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { calorieSchema, weightSchema, type CalorieValues, type WeightValues } from '@/src/features/auth/schemas';
import { trainerCanSeeLogs, groupDailyCalories, dailyCalorieTotal } from '@/src/lib/health';
import { toUserMessage } from '@/src/lib/errors';
import { formatDate, todayISO } from '@/src/lib/format';
import { pageItems } from '@/src/lib/pagination';
import { api } from '@/src/services/api';
import { colors, space } from '@/src/theme/tokens';
import type { CalorieEntry, WeightEntry } from '@/src/types/api';

export default function HealthScreen() {
  const queryClient = useQueryClient();
  const { profile } = useAuth();
  const [weightOpen, setWeightOpen] = useState(false);
  const [calorieOpen, setCalorieOpen] = useState(false);
  const [editingWeight, setEditingWeight] = useState<WeightEntry | null>(null);
  const [editingCalorie, setEditingCalorie] = useState<CalorieEntry | null>(null);
  const [pendingShare, setPendingShare] = useState<boolean | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ kind: 'weight' | 'calorie'; id: string } | null>(null);

  const sharing = useQuery({ queryKey: ['health-sharing'], queryFn: () => api.healthSharing() });
  const weights = useInfiniteQuery({
    queryKey: ['weights'],
    queryFn: ({ pageParam }) => api.weights(pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
  const calories = useInfiniteQuery({
    queryKey: ['calories'],
    queryFn: ({ pageParam }) => api.calories(pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });

  const weightRows = pageItems(weights.data?.pages);
  const calorieRows = pageItems(calories.data?.pages);
  const today = todayISO();
  const shared = trainerCanSeeLogs(sharing.data?.sharedWithTrainer ?? false);

  const share = useMutation({
    mutationFn: (sharedWithTrainer: boolean) => api.updateHealthSharing({ sharedWithTrainer }),
    onSuccess: (next) => {
      queryClient.setQueryData(['health-sharing'], next);
      setPendingShare(null);
    },
  });

  const remove = useMutation({
    mutationFn: async () => {
      if (!deleteTarget) return;
      if (deleteTarget.kind === 'weight') await api.deleteWeight(deleteTarget.id);
      else await api.deleteCalorie(deleteTarget.id);
    },
    onSuccess: () => {
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ['weights'] });
      queryClient.invalidateQueries({ queryKey: ['calories'] });
    },
  });

  const chartPoints = [...weightRows]
    .sort((a, b) => a.recordedOn.localeCompare(b.recordedOn))
    .map((entry) => ({ label: formatDate(entry.recordedOn), value: entry.weightKg }));

  return (
    <Screen title="Health" kicker="Private logs" back={<BackButton />}>
      {sharing.isLoading ? <LoadingSkeleton lines={1} height={72} /> : null}
      {sharing.isError ? <ErrorState error={sharing.error} onRetry={() => sharing.refetch()} /> : null}
      {sharing.data && !profile?.standalone ? (
        <View style={styles.stack}>
          <AppText variant="body" color={colors.muted}>
            {shared
              ? 'Your assigned trainer can see these logs.'
              : 'Only you can see these logs. Your trainer cannot.'}
          </AppText>
          <AppButton
            label={shared ? 'Stop sharing with trainer' : 'Share with trainer'}
            variant={shared ? 'soft' : 'dark'}
            onPress={() => setPendingShare(!shared)}
          />
        </View>
      ) : null}

      <SectionHeader title="Weight" />
      {weights.isLoading ? <LoadingSkeleton lines={1} height={120} /> : null}
      {weights.isError ? <ErrorState error={weights.error} onRetry={() => weights.refetch()} /> : null}
      <WeightChart points={chartPoints} />
      <View style={styles.list}>
        {weightRows.map((entry) => (
          <ListRow
            key={entry.id}
            title={`${entry.weightKg} kg`}
            subtitle={formatDate(entry.recordedOn)}
            onPress={() => {
              setEditingWeight(entry);
              setWeightOpen(true);
            }}
          />
        ))}
      </View>
      <AppButton label="Add weight" onPress={() => { setEditingWeight(null); setWeightOpen(true); }} />
      {weights.hasNextPage ? <AppButton label="More weight entries" variant="soft" onPress={() => weights.fetchNextPage()} /> : null}

      <SectionHeader title="Calories" />
      <AppText variant="metricLarge">{dailyCalorieTotal(calorieRows, today)} kcal today</AppText>
      {calories.isError ? <ErrorState error={calories.error} onRetry={() => calories.refetch()} /> : null}
      <View style={styles.list}>
        {groupDailyCalories(calorieRows).map((day) => (
          <ListRow key={day.day} title={formatDate(day.day)} subtitle={`${day.total} kcal`} />
        ))}
      </View>
      <View style={styles.list}>
        {calorieRows.map((entry) => (
          <ListRow
            key={entry.id}
            title={entry.food}
            subtitle={`${formatDate(entry.recordedOn)} · ${entry.calories} kcal`}
            onPress={() => {
              setEditingCalorie(entry);
              setCalorieOpen(true);
            }}
          />
        ))}
      </View>
      <AppButton label="Add calories" onPress={() => { setEditingCalorie(null); setCalorieOpen(true); }} />

      <WeightSheet
        visible={weightOpen}
        entry={editingWeight}
        onClose={() => setWeightOpen(false)}
        onDelete={(id) => {
          setWeightOpen(false);
          setDeleteTarget({ kind: 'weight', id });
        }}
      />
      <CalorieSheet
        visible={calorieOpen}
        entry={editingCalorie}
        onClose={() => setCalorieOpen(false)}
        onDelete={(id) => {
          setCalorieOpen(false);
          setDeleteTarget({ kind: 'calorie', id });
        }}
      />
      <ConfirmationDialog
        visible={pendingShare != null}
        title={pendingShare ? 'Share health logs?' : 'Make health logs private?'}
        body={
          pendingShare
            ? 'Your assigned trainer will be able to see your weight and calorie logs.'
            : 'Your trainer will lose access. The logs stay on your account.'
        }
        confirmLabel={pendingShare ? 'Share' : 'Make private'}
        loading={share.isPending}
        onCancel={() => setPendingShare(null)}
        onConfirm={() => {
          if (pendingShare != null) share.mutate(pendingShare);
        }}
      />
      <ConfirmationDialog
        visible={deleteTarget != null}
        title="Delete this entry?"
        body="This removes it from your private log."
        confirmLabel="Delete"
        destructive
        loading={remove.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => remove.mutate()}
      />
    </Screen>
  );
}

function WeightSheet({
  visible,
  entry,
  onClose,
  onDelete,
}: {
  visible: boolean;
  entry: WeightEntry | null;
  onClose: () => void;
  onDelete: (id: string) => void;
}) {
  const queryClient = useQueryClient();
  const { control, handleSubmit, reset } = useForm<WeightValues>({
    resolver: zodResolver(weightSchema),
    defaultValues: {
      recordedOn: entry?.recordedOn ?? todayISO(),
      weightKg: entry?.weightKg ?? 70,
    },
  });
  useEffect(() => {
    if (!visible) return;
    reset({
      recordedOn: entry?.recordedOn ?? todayISO(),
      weightKg: entry?.weightKg ?? 70,
    });
  }, [entry, reset, visible]);
  const save = useMutation({
    mutationFn: (values: WeightValues) =>
      entry ? api.updateWeight(entry.id, values) : api.createWeight(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weights'] });
      reset();
      onClose();
    },
  });

  return (
    <BottomSheet visible={visible} title={entry ? 'Edit weight' : 'Add weight'} onClose={onClose}>
      <Controller
        control={control}
        name="recordedOn"
        render={({ field, fieldState }) => (
          <FormField label="Date" value={field.value} onChangeText={field.onChange} error={fieldState.error?.message} />
        )}
      />
      <Controller
        control={control}
        name="weightKg"
        render={({ field, fieldState }) => (
          <FormField
            label="Weight (kg)"
            keyboardType="decimal-pad"
            value={String(field.value ?? '')}
            onChangeText={field.onChange}
            error={fieldState.error?.message}
          />
        )}
      />
      {save.isError ? (
        <AppText variant="caption" color={colors.danger} accessibilityRole="alert">
          {toUserMessage(save.error)}
        </AppText>
      ) : null}
      <AppButton
        label="Save weight"
        loading={save.isPending}
        onPress={handleSubmit((values) => {
          Keyboard.dismiss();
          save.mutate(values);
        })}
      />
      {entry ? <AppButton label="Delete" variant="danger" onPress={() => onDelete(entry.id)} /> : null}
    </BottomSheet>
  );
}

function CalorieSheet({
  visible,
  entry,
  onClose,
  onDelete,
}: {
  visible: boolean;
  entry: CalorieEntry | null;
  onClose: () => void;
  onDelete: (id: string) => void;
}) {
  const queryClient = useQueryClient();
  const { control, handleSubmit, reset } = useForm<CalorieValues>({
    resolver: zodResolver(calorieSchema),
    defaultValues: {
      recordedOn: entry?.recordedOn ?? todayISO(),
      food: entry?.food ?? '',
      calories: entry?.calories ?? 1,
    },
  });
  useEffect(() => {
    if (!visible) return;
    reset({
      recordedOn: entry?.recordedOn ?? todayISO(),
      food: entry?.food ?? '',
      calories: entry?.calories ?? 1,
    });
  }, [entry, reset, visible]);
  const save = useMutation({
    mutationFn: (values: CalorieValues) =>
      entry ? api.updateCalorie(entry.id, values) : api.createCalorie(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calories'] });
      onClose();
    },
  });

  return (
    <BottomSheet visible={visible} title={entry ? 'Edit calories' : 'Add calories'} onClose={onClose}>
      <Controller
        control={control}
        name="recordedOn"
        render={({ field, fieldState }) => (
          <FormField label="Date" value={field.value} onChangeText={field.onChange} error={fieldState.error?.message} />
        )}
      />
      <Controller
        control={control}
        name="food"
        render={({ field, fieldState }) => (
          <FormField label="Food" value={field.value} onChangeText={field.onChange} error={fieldState.error?.message} />
        )}
      />
      <Controller
        control={control}
        name="calories"
        render={({ field, fieldState }) => (
          <FormField
            label="Calories"
            keyboardType="number-pad"
            value={field.value ? String(field.value) : ''}
            onChangeText={field.onChange}
            error={fieldState.error?.message}
          />
        )}
      />
      {save.isError ? (
        <AppText variant="caption" color={colors.danger} accessibilityRole="alert">
          {toUserMessage(save.error)}
        </AppText>
      ) : null}
      <AppButton
        label="Save calories"
        loading={save.isPending}
        onPress={handleSubmit((values) => {
          Keyboard.dismiss();
          save.mutate(values);
        })}
      />
      {entry ? <AppButton label="Delete" variant="danger" onPress={() => onDelete(entry.id)} /> : null}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: space.md,
  },
  list: {
    gap: space.sm,
    marginBottom: space.md,
  },
});
