import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Keyboard, KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { AppButton } from '@/src/components/ui/AppButton';
import { AppText } from '@/src/components/ui/AppText';
import { FormField } from '@/src/components/ui/FormField';
import { Screen } from '@/src/components/ui/Screen';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { signInSchema, type SignInValues } from '@/src/features/auth/schemas';
import { toUserMessage } from '@/src/lib/errors';
import { ApiError, isMockApi } from '@/src/services/api';
import { colors, space } from '@/src/theme/tokens';
import type { GymChoice } from '@/src/types/api';

export default function SignInScreen() {
  const { signIn } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const [gyms, setGyms] = useState<GymChoice[]>([]);
  const { control, handleSubmit } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });
  const mutation = useMutation({
    mutationFn: ({ gymId, ...values }: SignInValues & { gymId?: string }) => signIn(values.email, values.password, gymId),
    onMutate: () => setFormError(null),
    onError: (error) => {
      setGyms(error instanceof ApiError ? error.gyms : []);
      setFormError(toUserMessage(error));
    },
  });

  return (
    <Screen scroll={false}>
      <KeyboardAvoidingView
        style={styles.fill}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 12 : 0}
      >
        <Animated.View entering={FadeIn.duration(480)} style={styles.center}>
          <View style={styles.copy}>
            <AppText variant="caption">GymCrow</AppText>
            <AppText variant="pageTitle" heading>
              Welcome back
            </AppText>
            <AppText variant="body" color={colors.muted}>
              Sign in to your membership.
            </AppText>
          </View>
          <View style={styles.form}>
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
              name="password"
              render={({ field, fieldState }) => (
                <FormField
                  label="Password"
                  secureTextEntry
                  autoComplete="password"
                  value={field.value}
                  onBlur={field.onBlur}
                  onChangeText={field.onChange}
                  error={fieldState.error?.message}
                />
              )}
            />
            {formError ? (
              <AppText variant="caption" color={gyms.length ? colors.ink : colors.danger} accessibilityRole="alert">
                {formError}
              </AppText>
            ) : null}
            {gyms.map((gym) => (
              <AppButton
                key={gym.id}
                label={gym.name}
                variant="soft"
                disabled={mutation.isPending}
                onPress={handleSubmit((values) => mutation.mutate({ ...values, gymId: gym.id }))}
              />
            ))}
            {isMockApi() ? (
              <AppText variant="caption" color={colors.muted}>
                Demo member: member@gymcrow.test / member123. Disabled account: disabled@gymcrow.test.
              </AppText>
            ) : null}
            <AppButton
              label="Sign in"
              loading={mutation.isPending}
              onPress={handleSubmit((values) => {
                Keyboard.dismiss();
                mutation.mutate(values);
              })}
            />
            <View>
              <Link href="/(auth)/reset-password" style={styles.link}>
                <AppText variant="label">I have an app code</AppText>
              </Link>
              <Link href="/(auth)/register" style={styles.link}>
                <AppText variant="label">Create an account</AppText>
              </Link>
              <Link href="/(auth)/forgot-password" style={styles.link}>
                <AppText variant="label">Forgot password</AppText>
              </Link>
            </View>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    gap: space.xxl,
  },
  copy: {
    gap: space.xs,
  },
  form: {
    gap: space.lg,
  },
  link: {
    paddingVertical: 12,
  },
});
