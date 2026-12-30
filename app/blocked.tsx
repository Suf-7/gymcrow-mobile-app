import { AppButton } from '@/src/components/ui/AppButton';
import { AppText } from '@/src/components/ui/AppText';
import { Screen } from '@/src/components/ui/Screen';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { colors, space } from '@/src/theme/tokens';

export default function BlockedScreen() {
  const { signOut, profile } = useAuth();

  return (
    <Screen title="Account disabled" kicker="GymCrow">
      <AppText variant="body" color={colors.muted} style={{ marginBottom: space.lg }}>
        {profile?.name ? `${profile.name}, this` : 'This'} account is disabled. Entry and member services stay blocked
        until the gym reactivates it. Your history is kept.
      </AppText>
      <AppButton label="Sign out" variant="dark" onPress={() => signOut()} />
    </Screen>
  );
}
