import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Link, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Keyboard, StyleSheet, View } from 'react-native';
import { AppButton } from '@/src/components/ui/AppButton';
import { AppText } from '@/src/components/ui/AppText';
import { BackButton } from '@/src/components/ui/BackButton';
import { FormField } from '@/src/components/ui/FormField';
import { Screen } from '@/src/components/ui/Screen';
import { resetSchema, type ResetValues } from '@/src/features/auth/schemas';
import { toUserMessage } from '@/src/lib/errors';
import { api } from '@/src/services/api';
import { colors, space } from '@/src/theme/tokens';

export default function ResetPasswordScreen() {
  const params = useLocalSearchParams<{ token?: string }>();
  const initialToken = typeof params.token === 'string' ? params.token : '';
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const { control, handleSubmit } = useForm<ResetValues>({
    resolver: zodResolver(resetSchema),
    defaultValues: { token: initialToken, password: '', confirm: '' },
  });
  const mutation = useMutation({
    mutationFn: (values: ResetValues) => api.resetPassword({ token: values.token, password: values.password }),
    onMutate: () => setFormError(null),
    onSuccess: () => setDone(true),
    onError: (error) => setFormError(toUserMessage(error)),
  });

  return (
    <Screen title="Choose a password" kicker="Account" back={<BackButton />}>
      <View style={styles.form}>
        {done ? (
          <>
            <AppText variant="body" color={colors.muted}>
              Your password is saved. Sign in with the email your gym has for you.
            </AppText>
            <Link href="/(auth)/sign-in">
              <AppText variant="label">Back to sign in</AppText>
            </Link>
          </>
        ) : (
          <>
            <AppText variant="body" color={colors.muted}>
              Enter the code your gym gave you. It works once.
            </AppText>
            <Controller
              control={control}
              name="token"
              render={({ field, fieldState }) => (
                <FormField
                  label="App code"
                  placeholder="XXXXX-XXXXX"
                  autoCapitalize="characters"
                  autoCorrect={false}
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
                  value={field.value}
                  onBlur={field.onBlur}
                  onChangeText={field.onChange}
                  error={fieldState.error?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="confirm"
              render={({ field, fieldState }) => (
                <FormField
                  label="Confirm password"
                  secureTextEntry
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
              label="Save password"
              loading={mutation.isPending}
              onPress={handleSubmit((values) => {
                Keyboard.dismiss();
                mutation.mutate(values);
              })}
            />
          </>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: space.lg,
  },
});
