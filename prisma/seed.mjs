import crypto from "crypto";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function getSecretKey() {
  const secret =
    process.env.AUTH_SECRET ||
    "apex-athletics-session-secret-2026-change-in-production";
  return crypto.createHash("sha256").update(secret).digest();
}

function normalizePhone(input) {
  let digits = input.replace(/\D/g, "");
  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }
  if (digits.length === 8) {
    digits = `216${digits}`;
  }
  return digits;
}

function hashPin(pin) {
  return crypto.createHash("sha256").update(`apex-pin:${pin}`).digest("hex");
}

function encryptPin(pin) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getSecretKey(), iv);
  const encrypted = Buffer.concat([cipher.update(pin, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("base64url")}.${tag.toString("base64url")}.${encrypted.toString(
    "base64url"
  )}`;
}

function toDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addDays(dateKey, days) {
  const [y, m, d] = dateKey.split("-").map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d + days));
  return utc.toISOString().slice(0, 10);
}

function addMonths(dateKey, months) {
  const [y, m, d] = dateKey.split("-").map(Number);
  const total = m - 1 + months;
  const targetYear = y + Math.floor(total / 12);
  const targetMonth = ((total % 12) + 12) % 12;
  const daysInMonth = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  const clamped = Math.min(d, daysInMonth);
  return `${targetYear}-${String(targetMonth + 1).padStart(2, "0")}-${String(
    clamped
  ).padStart(2, "0")}`;
}

function toUtcNoon(dateKey) {
  return new Date(`${dateKey}T12:00:00.000Z`);
}

async function main() {
  const today = toDateKey(new Date());

  await prisma.member.deleteMany();
  await prisma.inquiry.deleteMany();

  const members = [
    // Active (> 5 days remaining)
    {
      fullName: "Yassine Mansouri",
      phone: "+216 24 819 402",
      email: "yassine.m@athlete.io",
      pin: "1234",
      plan: "1_YEAR",
      pricePaid: 480,
      endDateKey: addDays(today, 214),
      months: 12,
      notes: "Olympic lifting & strength block",
    },
    {
      fullName: "Sofia Benali",
      phone: "+216 55 310 784",
      email: "sofia.benali@mail.com",
      pin: "2580",
      plan: "3_MONTHS",
      pricePaid: 135,
      endDateKey: addDays(today, 64),
      months: 3,
      notes: "Morning HIIT & CrossFit squad",
    },
    {
      fullName: "Marcus Vance",
      phone: "+216 22 890 341",
      email: "mvance@kinetic.co",
      pin: "3914",
      plan: "1_MONTH",
      pricePaid: 50,
      endDateKey: addDays(today, 22),
      months: 1,
      notes: "Hypertrophy split — evening slot",
    },
    {
      fullName: "Nadia Trabelsi",
      phone: "+216 98 441 219",
      email: "nadia.t@fitmail.com",
      pin: "4721",
      plan: "1_YEAR",
      pricePaid: 480,
      endDateKey: addDays(today, 142),
      months: 12,
      notes: "Includes 2 PT sessions/quarter",
    },
    {
      fullName: "Karim Haddad",
      phone: "+216 52 908 113",
      email: "karim.h@proclub.tn",
      pin: "5832",
      plan: "3_MONTHS",
      pricePaid: 135,
      endDateKey: addDays(today, 41),
      months: 3,
      notes: "Cardio endurance & kettlebells",
    },
    {
      fullName: "Elena Rostova",
      phone: "+216 28 481 972",
      email: "elena.r@studio.fr",
      pin: "6190",
      plan: "1_MONTH",
      pricePaid: 50,
      endDateKey: addDays(today, 11),
      months: 1,
      notes: "Visiting athlete monthly pass",
    },

    // Expiring Soon (0 to 5 days remaining)
    {
      fullName: "Omar Jaziri",
      phone: "+216 21 774 609",
      email: "omar.jaziri@mail.com",
      pin: "1234",
      plan: "1_MONTH",
      pricePaid: 50,
      endDateKey: addDays(today, 5),
      months: 1,
      notes: "Interested in upgrading to Quarterly Pro",
    },
    {
      fullName: "Clara Moreau",
      phone: "+216 54 825 510",
      email: "clara.moreau@icloud.com",
      pin: "7402",
      plan: "3_MONTHS",
      pricePaid: 135,
      endDateKey: addDays(today, 2),
      months: 3,
      notes: "CrossFit 18:00 regular",
    },
    {
      fullName: "Tariq Zayani",
      phone: "+216 29 630 885",
      email: "tariq.z@fastmail.com",
      pin: "8315",
      plan: "1_MONTH",
      pricePaid: 50,
      endDateKey: addDays(today, 0),
      months: 1,
      notes: "Expires today — follow up at front desk",
    },

    // Expired (< 0 days remaining)
    {
      fullName: "Lucas Bernard",
      phone: "+216 26 129 433",
      email: "l.bernard@gmail.com",
      pin: "1234",
      plan: "1_MONTH",
      pricePaid: 50,
      endDateKey: addDays(today, -3),
      months: 1,
      notes: "Paused for travel, ready to renew",
    },
    {
      fullName: "Amira Khelifi",
      phone: "+216 50 112 940",
      email: "amira.k@outlook.com",
      pin: "9044",
      plan: "3_MONTHS",
      pricePaid: 135,
      endDateKey: addDays(today, -9),
      months: 3,
      notes: "Personal training client",
    },
    {
      fullName: "Devon Brooks",
      phone: "+216 95 604 882",
      email: "devon.brooks@proton.me",
      pin: "6621",
      plan: "1_MONTH",
      pricePaid: 50,
      endDateKey: addDays(today, -18),
      months: 1,
      notes: "Strength & conditioning program",
    },
  ];

  for (const m of members) {
    const startKey = addMonths(m.endDateKey, -m.months);
    await prisma.member.create({
      data: {
        fullName: m.fullName,
        phone: m.phone,
        phoneNormalized: normalizePhone(m.phone),
        email: m.email,
        pinHash: hashPin(m.pin),
        pinEncrypted: encryptPin(m.pin),
        plan: m.plan,
        startDate: toUtcNoon(startKey),
        endDate: toUtcNoon(m.endDateKey),
        pricePaid: m.pricePaid,
        notes: m.notes,
      },
    });
  }

  await prisma.inquiry.createMany({
    data: [
      {
        name: "Sami Bouazizi",
        contact: "+216 23 410 992",
        plan: "3_MONTHS",
        message: "Looking to start next Monday with evening CrossFit classes.",
      },
      {
        name: "Lina Gharbi",
        contact: "lina.gharbi@mail.com",
        plan: "1_YEAR",
        message: "Can I schedule a club tour and InBody assessment this week?",
      },
    ],
  });

  console.log(`Seeded ${members.length} gym members relative to ${today}.`);
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
