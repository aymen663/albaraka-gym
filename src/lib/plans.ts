export type SubscriptionPlanId = "1_MONTH" | "3_MONTHS" | "1_YEAR";

export type SubscriptionStatus = "ACTIVE" | "EXPIRING_SOON" | "EXPIRED";

export interface PlanConfig {
  id: SubscriptionPlanId;
  label: string;
  shortLabel: string;
  marketingName: string;
  months: number;
  price: number;
  monthlyRateLabel: string;
  badge: string | null;
  tagline: string;
  features: string[];
}

export const PLANS: Record<SubscriptionPlanId, PlanConfig> = {
  "1_MONTH": {
    id: "1_MONTH",
    label: "1 Month",
    shortLabel: "1M",
    marketingName: "Monthly Flex",
    months: 1,
    price: 50,
    monthlyRateLabel: "50 DT / mo",
    badge: null,
    tagline: "Zero commitment. Full floor & locker access.",
    features: [
      "Unlimited gym floor & Olympic racks",
      "Cardio & metabolic conditioning deck",
      "Locker room, sauna & recovery showers",
      "Digital membership pass & check-in",
    ],
  },
  "3_MONTHS": {
    id: "3_MONTHS",
    label: "3 Months",
    shortLabel: "3M",
    marketingName: "Quarterly Pro",
    months: 3,
    price: 135,
    monthlyRateLabel: "45 DT / mo",
    badge: "Most Popular",
    tagline: "Built for a full 12-week transformation block.",
    features: [
      "Everything in Monthly Flex included",
      "Unlimited CrossFit & HIIT group classes",
      "1-on-1 InBody scan & baseline assessment",
      "Priority peak-hour class reservations",
    ],
  },
  "1_YEAR": {
    id: "1_YEAR",
    label: "1 Year",
    shortLabel: "1Y",
    marketingName: "Annual Elite",
    months: 12,
    price: 480,
    monthlyRateLabel: "40 DT / mo",
    badge: "Best Value",
    tagline: "Maximum savings with year-round VIP perks.",
    features: [
      "Everything in Quarterly Pro included",
      "2 Private Personal Training sessions / quarter",
      "2 Guest passes every month for friends",
      "Dedicated gear locker & nutrition blueprint",
    ],
  },
};

export const PLAN_LIST: PlanConfig[] = [
  PLANS["1_MONTH"],
  PLANS["3_MONTHS"],
  PLANS["1_YEAR"],
];

export function isValidPlan(value: string): value is SubscriptionPlanId {
  return value === "1_MONTH" || value === "3_MONTHS" || value === "1_YEAR";
}

export function getPlanConfig(plan: string): PlanConfig {
  if (isValidPlan(plan)) {
    return PLANS[plan];
  }
  return PLANS["1_MONTH"];
}

export function getPlanByMonths(months: number): SubscriptionPlanId {
  if (months >= 12) return "1_YEAR";
  if (months >= 3) return "3_MONTHS";
  return "1_MONTH";
}

export function getLocalTodayDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function toDateKey(input: Date | string): string {
  if (typeof input === "string") {
    const match = input.match(/^(\d{4}-\d{2}-\d{2})/);
    if (match) return match[1];
    const parsed = new Date(input);
    return parsed.toISOString().slice(0, 10);
  }
  return input.toISOString().slice(0, 10);
}

export function parseDateKeyToUtcNoon(dateKey: string): Date {
  return new Date(`${dateKey}T12:00:00.000Z`);
}

export function addMonthsToDateKey(dateKey: string, monthsToAdd: number): string {
  const [yearStr, monthStr, dayStr] = dateKey.split("-");
  const year = Number(yearStr);
  const monthIndex = Number(monthStr) - 1;
  const day = Number(dayStr);

  const targetMonthTotal = monthIndex + monthsToAdd;
  const targetYear = year + Math.floor(targetMonthTotal / 12);
  const targetMonthIndex = ((targetMonthTotal % 12) + 12) % 12;

  // Clamp day to the last day of the target month (e.g. Jan 31 + 1m -> Feb 28/29).
  const daysInTargetMonth = new Date(
    Date.UTC(targetYear, targetMonthIndex + 1, 0)
  ).getUTCDate();
  const clampedDay = Math.min(day, daysInTargetMonth);

  return `${targetYear}-${String(targetMonthIndex + 1).padStart(2, "0")}-${String(
    clampedDay
  ).padStart(2, "0")}`;
}

export function addDaysToDateKey(dateKey: string, daysToAdd: number): string {
  const [yearStr, monthStr, dayStr] = dateKey.split("-");
  const utc = new Date(
    Date.UTC(Number(yearStr), Number(monthStr) - 1, Number(dayStr) + daysToAdd)
  );
  return utc.toISOString().slice(0, 10);
}

export function computeRemainingDays(
  endDateKey: string,
  todayDateKey: string = getLocalTodayDateKey()
): number {
  const [ey, em, ed] = endDateKey.split("-").map(Number);
  const [ty, tm, td] = todayDateKey.split("-").map(Number);

  const endUtc = Date.UTC(ey, em - 1, ed);
  const todayUtc = Date.UTC(ty, tm - 1, td);

  return Math.round((endUtc - todayUtc) / 86_400_000);
}

export function getSubscriptionStatus(remainingDays: number): SubscriptionStatus {
  if (remainingDays > 5) return "ACTIVE";
  if (remainingDays >= 0) return "EXPIRING_SOON";
  return "EXPIRED";
}

export function formatReadableDate(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}
