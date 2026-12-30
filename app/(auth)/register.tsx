import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Keyboard, StyleSheet, View } from 'react-native';
import { AppButton } from '@/src/components/ui/AppButton';
import { AppText } from '@/src/components/ui/AppText';
import { BackButton } from '@/src/components/ui/BackButton';
import { FormField } from '@/src/components/ui/FormField';
import { Screen } from '@/src/components/ui/Screen';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { registerSchema, type RegisterValues } from '@/src/features/auth/schemas';
import { toUserMessage } from '@/src/lib/errors';
import { colors, space } from '@/src/theme/tokens';

export default function RegisterScreen() {
  const { register } = useAuth();
  const { gym } = useLocalSearchParams<{ gym?: string }>();
  const [formError, setFormError] = useState<string | null>(null);
  const { control, handleSubmit } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', phone: '', password: '', gymCode: typeof gym === 'string' ? gym : '' },
  });
  const mutation = useMutation({
    mutationFn: ({ gymCode, ...values }: RegisterValues) => register({ ...values, gymCode: gymCode || undefined }),
    onMutate: () => setFormError(null),
    onError: (error) => setFormError(toUserMessage(error)),
  });

  return (
    <Screen title="Create an account" kicker="GymCrow" back={<BackButton />}>
      <View style={styles.form}>
        <AppText variant="body" color={colors.muted}>
          Join your gym with its code, or leave the code empty to use workouts and health logs on your own.
        </AppText>
        <Controller
          control={control}
          name="name"
          render={({ field, fieldState }) => (
            <FormField
              label="Name"
              autoComplete="name"
              value={field.value}
              onBlur={field.onBlur}
              onChangeText={field.onChange}
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="email"
          render={({ field, fieldState }) => (
            <FormField
              label="Email"
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              value={field.value}
              onBlur={field.onBlur}
              onChangeText={field.onChange}
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="phone"
          render={({ field, fieldState }) => (
            <FormField
              label="Phone"
              autoComplete="tel"
              keyboardType="phone-pad"
              value={field.value}
              onBlur={field.onBlur}
              onChangeText={field.onChange}
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field, fieldState }) => (
            <FormField
              label="Password"
              secureTextEntry
              autoComplete="new-password"
              value={field.value}
              onBlur={field.onBlur}
              onChangeText={field.onChange}
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="gymCode"
          render={({ field, fieldState }) => (
            <FormField
              label="Gym code (optional)"
              autoCapitalize="characters"
              autoCorrect={false}
              value={field.value}
              onBlur={field.onBlur}
              onChangeText={field.onChange}
              error={fieldState.error?.message}
            />
          )}
        />
        {formError ? (
          <AppText variant="caption" color={colors.danger} accessibilityRole="alert">
            {formError}
          </AppText>
        ) : null}
        <AppButton
          label="Create account"
          loading={mutation.isPending}
          onPress={handleSubmit((values) => {
            Keyboard.dismiss();
            mutation.mutate(values);
          })}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: space.lg,
  },
});
