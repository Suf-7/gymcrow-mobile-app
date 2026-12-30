import { StyleSheet, View } from 'react-native';
import { AppText } from '@/src/components/ui/AppText';
import { StatusPill } from '@/src/components/ui/StatusPill';
import { formatDate, formatMoney } from '@/src/lib/format';
import { membershipTone } from '@/src/lib/status';
import type { MembershipSummary } from '@/src/types/api';
import { colors, space } from '@/src/theme/tokens';

type Props = {
  gymName?: string;
  membership: MembershipSummary;
};

export function MembershipCard({ membership, gymName }: Props) {
  const tone = membershipTone(membership.status);
  return (
    <View style={styles.card}>
      <AppText variant="caption" color={colors.onDarkMuted}>
        {gymName ?? 'Membership'}
      </AppText>
      <View style={styles.row}>
        <AppText variant="pageTitle" color={colors.onDark}>
          {membership.planName}
        </AppText>
        <StatusPill label={tone.label} tone={tone.tone} />
      </View>
      <AppText variant="body" color={colors.onDarkMuted}>
        {membership.expiresOn ? `Expires ${formatDate(membership.expiresOn)}` : 'Your gym has not started a plan for you yet.'}
      </AppText>
      <View style={styles.footer}>
        <AppText variant="caption" color={colors.onDarkMuted}>
          Amount due
        </AppText>
        <AppText variant="cardTitle" color={colors.onDark}>
          {formatMoney(membership.amountDue, membership.currencyCode)}
          {membership.nextDueOn ? ` · ${formatDate(membership.nextDueOn)}` : ''}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.dark,
    borderRadius: 26,
    padding: space.lg,
    gap: space.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.md,
  },
  footer: {
    marginTop: space.md,
    gap: space.xs,
  },
});
