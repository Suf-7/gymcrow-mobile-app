import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Keyboard, StyleSheet, View } from 'react-native';
import { AppButton } from '@/src/components/ui/AppButton';
import { AppText } from '@/src/components/ui/AppText';
import { FormField } from '@/src/components/ui/FormField';
import { Screen } from '@/src/components/ui/Screen';
import { BackButton } from '@/src/components/ui/BackButton';
import { forgotSchema, type ForgotValues } from '@/src/features/auth/schemas';
import { toUserMessage } from '@/src/lib/errors';
import { api } from '@/src/services/api';
import { colors, space } from '@/src/theme/tokens';

export default function ForgotPasswordScreen() {
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const { control, handleSubmit } = useForm<ForgotValues>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: '' },
  });
  const mutation = useMutation({
    mutationFn: (values: ForgotValues) => api.forgotPassword(values.email),
    onMutate: () => setFormError(null),
    onSuccess: () => setSent(true),
    onError: (error) => setFormError(toUserMessage(error)),
  });

  return (
    <Screen title="Reset password" kicker="Account" back={<BackButton />}>
      <View style={styles.form}>
        {sent ? (
          <AppText variant="body" color={colors.muted}>
            If your gym sends email and an account exists, a code is on the way. You can also ask the front desk for an app code at any time.
          </AppText>
        ) : (
          <>
            <AppText variant="body" color={colors.muted}>
              The quickest way is to ask your front desk for an app code.
            </AppText>
            <Controller
              control={control}
              name="email"
              render={({ field, fieldState }) => (
                <FormField
                  label="Email"
                  autoCapitalize="none"
                  keyboardType="email-address"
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
              label="Email me a code"
              loading={mutation.isPending}
              onPress={handleSubmit((values) => {
                Keyboard.dismiss();
                mutation.mutate(values);
              })}
            />
          </>
        )}
        <Link href="/(auth)/reset-password">
          <AppText variant="label">I have an app code</AppText>
        </Link>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: space.lg,
  },
});
