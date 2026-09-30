import type { CalorieEntry } from '@/src/types/api';

export function trainerCanSeeLogs(sharedWithTrainer: boolean): boolean {
  return sharedWithTrainer;
}

export function dailyCalorieTotal(entries: CalorieEntry[], day: string): number {
  return entries.filter((entry) => entry.recordedOn === day).reduce((sum, entry) => sum + entry.calories, 0);
}

export function groupDailyCalories(entries: CalorieEntry[]): { day: string; total: number }[] {
  const totals = new Map<string, number>();
  for (const entry of entries) {
    totals.set(entry.recordedOn, (totals.get(entry.recordedOn) ?? 0) + entry.calories);
  }
  return [...totals.entries()]
    .map(([day, total]) => ({ day, total }))
    .sort((a, b) => b.day.localeCompare(a.day));
}
