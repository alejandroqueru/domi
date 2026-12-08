"use client";

import { RentCalendarScreen } from "@/components/rent/rent-calendar-screen";
import type { RentLease, RentMonthSummary } from "@/lib/rent/rent-types";

type RentCalendarPageProps = {
  lease: RentLease;
  months: RentMonthSummary[];
};

export function RentCalendarPage({ lease, months }: RentCalendarPageProps) {
  return <RentCalendarScreen lease={lease} months={months} now={new Date()} />;
}
