import { Redirect, Stack } from 'expo-router';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { colors } from '@/src/theme/tokens';

export default function AuthLayout() {
  const { status } = useAuth();
  if (status === 'member') return <Redirect href="/(member)/(tabs)" />;
  if (status === 'disabled') return <Redirect href="/blocked" />;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        animationDuration: 360,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="sign-in" />
      <Stack.Screen name="register" />
      <Stack.Screen name="forgot-password" />
      <Stack.Screen name="reset-password" />
    </Stack>
  );
}
