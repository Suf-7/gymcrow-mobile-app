import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { DeleteAccountSheet } from '@/src/features/auth/DeleteAccountSheet';
import { Avatar } from '@/src/components/ui/Avatar';
import { AppButton } from '@/src/components/ui/AppButton';
import { AppText } from '@/src/components/ui/AppText';
import { ListRow } from '@/src/components/ui/ListRow';
import { Screen } from '@/src/components/ui/Screen';
import { StatusPill } from '@/src/components/ui/StatusPill';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { accountTone } from '@/src/lib/status';
import { space } from '@/src/theme/tokens';

export default function AccountScreen() {
  const { profile, signOut } = useAuth();
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const standalone = profile?.standalone ?? false;
  const name = profile?.name ?? 'Member';
  const tone = accountTone(profile?.accountStatus ?? 'active');

  return (
    <Screen title="Account" kicker={profile?.memberCode ?? 'Member'} tabInset>
      <View style={styles.identity}>
        <Avatar name={name} size={56} />
        <View style={styles.copy}>
          <AppText variant="cardTitle">{name}</AppText>
          <AppText variant="caption">{profile?.email}</AppText>
          {standalone ? null : <AppText variant="caption">{profile?.gymName}</AppText>}
        </View>
        <StatusPill label={tone.label} tone={tone.tone} />
      </View>
      <View style={styles.list}>
        <ListRow title="Contact details" subtitle="Name, email, and phone" onPress={() => router.push('/(member)/edit-profile')} />
        {standalone ? null : (
          <ListRow title="Billing" subtitle="Invoices and payments" onPress={() => router.push('/(member)/billing')} />
        )}
        <ListRow title="Health logs" subtitle={standalone ? 'Weight and calories' : 'Weight, calories, and trainer access'} onPress={() => router.push('/(member)/health')} />
        {standalone ? null : (
          <ListRow title="Orders" subtitle="Shop payments and fulfilment" onPress={() => router.push('/(member)/orders')} />
        )}
        <ListRow title="Delete account" subtitle="Erase your details and logs" onPress={() => setDeleting(true)} />
      </View>
      <AppButton label="Sign out" variant="soft" onPress={() => signOut()} style={styles.signOut} />
      <DeleteAccountSheet visible={deleting} onClose={() => setDeleting(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    marginBottom: space.lg,
  },
  copy: {
    flex: 1,
    gap: 4,
  },
  list: {
    gap: space.sm,
  },
  signOut: {
    marginTop: space.xxl,
  },
});
