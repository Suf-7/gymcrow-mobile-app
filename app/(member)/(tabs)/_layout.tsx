import { Tabs } from 'expo-router';
import { MemberTabBar } from '@/src/components/MemberTabBar';

export default function MemberTabs() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <MemberTabBar {...props} />}>
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="entry" options={{ title: 'Entry' }} />
      <Tabs.Screen name="train" options={{ title: 'Train' }} />
      <Tabs.Screen name="shop" options={{ title: 'Shop' }} />
      <Tabs.Screen name="account" options={{ title: 'Account' }} />
    </Tabs>
  );
}
