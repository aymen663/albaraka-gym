import type { Member } from "@prisma/client";
import type { MemberDTO } from "./member-dto";
import { decryptMemberPin } from "./pin";
import {
  computeRemainingDays,
  getLocalTodayDateKey,
  getPlanConfig,
  getSubscriptionStatus,
  toDateKey,
} from "./plans";

export function serializeMember(
  member: Member,
  todayKey: string = getLocalTodayDateKey(),
  includeAccessPin: boolean = false
): MemberDTO {
  const startDate = toDateKey(member.startDate);
  const endDate = toDateKey(member.endDate);
  const remainingDays = computeRemainingDays(endDate, todayKey);
  const totalDays = Math.max(1, computeRemainingDays(endDate, startDate));
  const status = getSubscriptionStatus(remainingDays);
  const planConfig = getPlanConfig(member.plan);

  return {
    id: member.id,
    fullName: member.fullName,
    phone: member.phone,
    email: member.email,
    ...(includeAccessPin
      ? { accessPin: decryptMemberPin(member.pinEncrypted) }
      : {}),
    plan: planConfig.id,
    planLabel: planConfig.label,
    startDate,
    endDate,
    pricePaid: member.pricePaid,
    notes: member.notes,
    remainingDays,
    totalDays,
    status,
    createdAt: member.createdAt.toISOString(),
    updatedAt: member.updatedAt.toISOString(),
  };
}
