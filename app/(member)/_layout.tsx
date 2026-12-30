import { Redirect, Stack } from 'expo-router';
import { CheckInProvider } from '@/src/features/check-in/CheckInProvider';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { colors } from '@/src/theme/tokens';

export default function MemberLayout() {
  const { status } = useAuth();
  if (status === 'signed_out') return <Redirect href="/(auth)/sign-in" />;
  if (status === 'disabled') return <Redirect href="/blocked" />;
  if (status === 'error') return <Redirect href="/" />;
  if (status !== 'member') return null;

  return (
    <CheckInProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          animationDuration: 360,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="video/[id]" />
        <Stack.Screen name="product/[id]" />
        <Stack.Screen name="scan" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="cart" />
        <Stack.Screen name="checkout" />
        <Stack.Screen name="orders" />
        <Stack.Screen name="billing" />
        <Stack.Screen name="health" />
        <Stack.Screen name="edit-profile" />
      </Stack>
    </CheckInProvider>
  );
}
