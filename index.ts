// The background task must exist before the app draws, because the system can
// start the app without showing it.
import './src/features/check-in/backgroundSend';
import 'expo-router/entry';
