"use server";

import { GENERAL_INFO } from "@/src/lib/data";
import { type ContributionCalendar, getContributionCalendar } from "@/src/lib/github";

const MIN_INTERVAL_MS = 60_000;

let lastRefresh: { at: number; calendar: ContributionCalendar | null } = {
  at: 0,
  calendar: null,
};

export async function refreshContributionCalendar() {
  if (lastRefresh.calendar && Date.now() - lastRefresh.at < MIN_INTERVAL_MS) {
    return lastRefresh.calendar;
  }

  const calendar = await getContributionCalendar(GENERAL_INFO.github, { fresh: true });
  if (calendar) lastRefresh = { at: Date.now(), calendar };
  return calendar;
}
