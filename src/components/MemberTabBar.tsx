import { CircleUser, Dumbbell, House, QrCode, ShoppingBag } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/src/components/ui/AppText';
import { pressSpring } from '@/src/theme/motion';
import { colors, radius } from '@/src/theme/tokens';

type TabRoute = { key: string; name: string };

type Props = {
  /** Tabs that need a gym, left out for people using the app on their own. */
  hidden?: string[];
  state: { index: number; routes: TabRoute[] };
  navigation: {
    emit: (event: { type: 'tabPress'; target: string; canPreventDefault: true }) => { defaultPrevented: boolean };
    navigate: (name: string) => void;
  };
};

const items = {
  index: { label: 'Home', Icon: House },
  entry: { label: 'Entry', Icon: QrCode },
  train: { label: 'Train', Icon: Dumbbell },
  shop: { label: 'Shop', Icon: ShoppingBag },
  account: { label: 'Account', Icon: CircleUser },
} as const;

export function MemberTabBar({ state, navigation, hidden = [] }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { bottom: Math.max(insets.bottom, 12) }]}>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const item = items[route.name as keyof typeof items];
        if (!item || hidden.includes(route.name)) return null;
        const color = focused ? colors.ink : colors.onDarkMuted;
        return (
          <TabButton
            key={route.key}
            label={item.label}
            color={color}
            focused={focused}
            Icon={item.Icon}
            onPress={() => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!focused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            }}
          />
        );
      })}
    </View>
  );
}

function TabButton({
  label,
  color,
  focused,
  Icon,
  onPress,
}: {
  label: string;
  color: string;
  focused: boolean;
  Icon: typeof House;
  onPress: () => void;
}) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: focused }}
      onPress={onPress}
      onPressIn={() => {
        // eslint-disable-next-line react-hooks/immutability
        scale.value = withSpring(0.94, pressSpring);
      }}
      onPressOut={() => {
        // eslint-disable-next-line react-hooks/immutability
        scale.value = withSpring(1, pressSpring);
      }}
      style={[styles.tab, focused && styles.active]}
    >
      <Animated.View style={[styles.tabInner, animated]}>
        <Icon color={color} size={18} strokeWidth={2.2} />
        <AppText variant="caption" color={color}>
          {label}
        </AppText>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 12,
    right: 12,
    minHeight: 62,
    borderRadius: radius.card,
    backgroundColor: colors.dark,
    flexDirection: 'row',
    padding: 6,
  },
  tab: {
    flex: 1,
    minHeight: 44,
    borderRadius: radius.control,
  },
  tabInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  active: {
    backgroundColor: colors.surface,
  },
});
