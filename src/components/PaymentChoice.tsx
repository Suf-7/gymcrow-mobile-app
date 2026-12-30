import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/src/components/ui/AppText';
import { FormField } from '@/src/components/ui/FormField';
import { colors, radius, space } from '@/src/theme/tokens';
import type { PaymentMethod, PaymentOption } from '@/src/types/api';

export function Choice({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.choice, selected && styles.selected]}
    >
      <AppText variant="bodyMedium">{label}</AppText>
    </Pressable>
  );
}

type Props = {
  options: PaymentOption[];
  cards: PaymentMethod[];
  selected: string | null;
  onSelect: (id: string) => void;
  reference: string;
  onReference: (value: string) => void;
};

/** Ways to pay the gym directly, then saved cards when the gym takes them. */
export function PaymentChoice({ options, cards, selected, onSelect, reference, onReference }: Props) {
  const option = options.find((item) => item.id === selected);
  return (
    <View style={styles.stack}>
      {options.map((item) => (
        <Choice key={item.id} label={item.label} selected={selected === item.id} onPress={() => onSelect(item.id)} />
      ))}
      {cards.map((card) => (
        <Choice
          key={card.id}
          label={`${card.brand} ···· ${card.last4}`}
          selected={selected === card.id}
          onPress={() => onSelect(card.id)}
        />
      ))}
      {options.length === 0 && cards.length === 0 ? (
        <AppText variant="caption">Your gym takes payments at the front desk.</AppText>
      ) : null}
      {option ? (
        <AppText variant="body" color={colors.muted} selectable>
          {option.instructions}
        </AppText>
      ) : null}
      {option?.needsReference ? (
        <FormField
          label="Transaction reference"
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={60}
          value={reference}
          onChangeText={onReference}
        />
      ) : null}
    </View>
  );
}

export function paymentReady(options: PaymentOption[], selected: string | null, reference: string): boolean {
  if (!selected) return false;
  const option = options.find((item) => item.id === selected);
  return !option?.needsReference || reference.trim().length >= 4;
}

const styles = StyleSheet.create({
  stack: {
    gap: space.md,
  },
  choice: {
    minHeight: 48,
    borderRadius: radius.input,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    paddingHorizontal: space.md,
  },
  selected: {
    borderColor: colors.dark,
    backgroundColor: colors.neutralBg,
  },
});
