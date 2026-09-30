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
import { isMockApi } from '@/src/services/api';
import { colors, space } from '@/src/theme/tokens';

export default function SignInScreen() {
  const { signIn } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const { control, handleSubmit } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });
  const mutation = useMutation({
    mutationFn: (values: SignInValues) => signIn(values.email, values.password),
    onMutate: () => setFormError(null),
    onError: (error) => setFormError(toUserMessage(error)),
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
            <AppText variant="caption">GymFlow</AppText>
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
              <AppText variant="caption" color={colors.danger} accessibilityRole="alert">
                {formError}
              </AppText>
            ) : null}
            {isMockApi() ? (
              <AppText variant="caption" color={colors.muted}>
                Demo member: member@gymflow.test / member123. Disabled account: disabled@gymflow.test.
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
            <Link href="/(auth)/forgot-password" style={styles.link}>
              <AppText variant="label">Forgot password</AppText>
            </Link>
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
    minHeight: 44,
    justifyContent: 'center',
  },
});
