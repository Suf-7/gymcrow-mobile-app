import { Tabs } from 'expo-router';
import { MemberTabBar } from '@/src/components/MemberTabBar';
import { useAuth } from '@/src/features/auth/AuthProvider';

const gymTabs = ['entry', 'shop'];

export default function MemberTabs() {
  const { profile } = useAuth();
  const hidden = profile?.standalone ? gymTabs : [];

  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <MemberTabBar {...props} hidden={hidden} />}>
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="entry" options={{ title: 'Entry' }} />
      <Tabs.Screen name="train" options={{ title: 'Train' }} />
      <Tabs.Screen name="shop" options={{ title: 'Shop' }} />
      <Tabs.Screen name="account" options={{ title: 'Account' }} />
    </Tabs>
  );
}
