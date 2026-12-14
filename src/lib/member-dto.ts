import {
  getPlanConfig,
  SubscriptionPlanId,
  SubscriptionStatus,
} from "./plans";

export interface MemberDTO {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  accessPin?: string;
  plan: SubscriptionPlanId;
  planLabel: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  pricePaid: number;
  notes: string | null;
  remainingDays: number;
  totalDays: number;
  status: SubscriptionStatus;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardSummary {
  totalMembers: number;
  currentlyValidCount: number;
  activeCount: number;
  expiringSoonCount: number;
  expiredCount: number;
  monthlyRevenue: number;
}

export function computeDashboardSummary(members: MemberDTO[]): DashboardSummary {
  let activeCount = 0;
  let expiringSoonCount = 0;
  let expiredCount = 0;
  let monthlyRevenueRaw = 0;

  for (const m of members) {
    if (m.status === "ACTIVE") {
      activeCount += 1;
    } else if (m.status === "EXPIRING_SOON") {
      expiringSoonCount += 1;
    } else {
      expiredCount += 1;
    }

    if (m.status !== "EXPIRED") {
      const planConfig = getPlanConfig(m.plan);
      monthlyRevenueRaw += m.pricePaid / planConfig.months;
    }
  }

  return {
    totalMembers: members.length,
    currentlyValidCount: activeCount + expiringSoonCount,
    activeCount,
    expiringSoonCount,
    expiredCount,
    monthlyRevenue: Math.round(monthlyRevenueRaw),
  };
}
