import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { AppButton } from '@/src/components/ui/AppButton';
import { AppText } from '@/src/components/ui/AppText';
import { BottomSheet } from '@/src/components/ui/BottomSheet';
import { FormField } from '@/src/components/ui/FormField';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { toUserMessage } from '@/src/lib/errors';
import { colors } from '@/src/theme/tokens';

export function DeleteAccountSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { deleteAccount } = useAuth();
  const [password, setPassword] = useState('');
  const remove = useMutation({ mutationFn: () => deleteAccount(password) });

  function close() {
    setPassword('');
    remove.reset();
    onClose();
  }

  return (
    <BottomSheet visible={visible} title="Delete your account?" onClose={close}>
      <AppText variant="body" color={colors.muted}>
        Your profile, health logs and sign-in are erased now and cannot be restored. Your gym keeps past visits and
        payments without your name.
      </AppText>
      <FormField label="Password" secureTextEntry autoComplete="password" value={password} onChangeText={setPassword} />
      {remove.isError ? (
        <AppText variant="caption" color={colors.danger} accessibilityRole="alert">
          {toUserMessage(remove.error)}
        </AppText>
      ) : null}
      <AppButton
        label="Delete account"
        variant="danger"
        disabled={!password}
        loading={remove.isPending}
        onPress={() => remove.mutate()}
      />
      <AppButton label="Keep my account" variant="soft" onPress={close} />
    </BottomSheet>
  );
}
