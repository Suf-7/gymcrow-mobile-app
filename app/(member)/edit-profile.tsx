import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Controller, useForm } from 'react-hook-form';
import { Keyboard, StyleSheet, View } from 'react-native';
import { AppButton } from '@/src/components/ui/AppButton';
import { AppText } from '@/src/components/ui/AppText';
import { BackButton } from '@/src/components/ui/BackButton';
import { FormField } from '@/src/components/ui/FormField';
import { Screen } from '@/src/components/ui/Screen';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { profileSchema, type ProfileValues } from '@/src/features/auth/schemas';
import { toUserMessage } from '@/src/lib/errors';
import { cleanPhone } from '@/src/lib/format';
import { api } from '@/src/services/api';
import { colors, space } from '@/src/theme/tokens';
import { useState } from 'react';

export default function EditProfileScreen() {
  const { profile, refreshProfile } = useAuth();
  const [message, setMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const { control, handleSubmit } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: profile?.name ?? '',
      email: profile?.email ?? '',
      phone: profile?.phone ?? '',
    },
  });
  const save = useMutation({
    mutationFn: (values: ProfileValues) =>
      api.updateMe({ ...values, phone: cleanPhone(values.phone) }),
    onSuccess: async () => {
      await refreshProfile();
      setFormError(null);
      setMessage('Contact details saved.');
    },
    onError: (error) => setFormError(toUserMessage(error)),
  });

  return (
    <Screen title="Contact details" kicker="Account" back={<BackButton />}>
      <View style={styles.form}>
        <Controller
          control={control}
          name="name"
          render={({ field, fieldState }) => (
            <FormField label="Name" value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={fieldState.error?.message} />
          )}
        />
        <Controller
          control={control}
          name="email"
          render={({ field, fieldState }) => (
            <FormField
              label="Email"
              autoCapitalize="none"
              keyboardType="email-address"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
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
              keyboardType="phone-pad"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
            />
          )}
        />
        {formError ? (
          <AppText variant="caption" color={colors.danger} accessibilityRole="alert">
            {formError}
          </AppText>
        ) : null}
        {message ? <AppText variant="caption">{message}</AppText> : null}
        <AppButton
          label="Save"
          loading={save.isPending}
          onPress={handleSubmit((values) => {
            Keyboard.dismiss();
            save.mutate(values);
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
