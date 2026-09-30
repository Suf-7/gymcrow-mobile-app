import { Easing, type WithSpringConfig, type WithTimingConfig } from 'react-native-reanimated';

export const pressSpring: WithSpringConfig = {
  damping: 18,
  stiffness: 260,
  mass: 0.7,
};

export const settleSpring: WithSpringConfig = {
  damping: 22,
  stiffness: 210,
  mass: 0.85,
};

export const fadeTiming: WithTimingConfig = {
  duration: 480,
  easing: Easing.out(Easing.cubic),
};

export const pulseTiming: WithTimingConfig = {
  duration: 1100,
  easing: Easing.inOut(Easing.ease),
};
