import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Lead from "@/models/Lead";
import LeadActivity from "@/models/LeadActivity";
import { normalizePhone } from "@/lib/leads/intelligence";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isValidIndianMobile(digits) {
  if (!/^[6-9]\d{9}$/.test(digits)) return false;
  // Reject obvious dummy sequences such as 9999999999 or 9876543210
  if (/^(\d)\1{9}$/.test(digits)) return false;
  if (digits === "9876543210") return false;
  return true;
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const personName = String(body.name || "").trim().slice(0, 120);
    const phone = normalizePhone(body.phone || "");
    const degree = String(body.degree || "BCS / BSc CS").trim().slice(0, 80);
    const teamMode = String(body.teamMode || "Solo").trim().slice(0, 60);
    const ideaTrack = String(body.ideaTrack || "Our Idea + Full Code").trim().slice(0, 80);
    const domain = String(body.domain || "Full-Stack Web").trim().slice(0, 120);
    const topic = String(body.topic || "").trim().slice(0, 240);
    const rawPath = String(body.sourcePath || "/tools").trim();
    const safePath = rawPath.startsWith("/tools") ? rawPath.slice(0, 120) : "/tools";

    if (!personName || personName.length < 2) {
      return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
    }
    if (!isValidIndianMobile(phone)) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit Indian WhatsApp / mobile number." },
        { status: 400 }
      );
    }

    await connectDB();

    const existing = await Lead.findOne({ normalizedPhone: phone }).sort({ createdAt: 1 }).lean();

    const requirementSummary = [
      `Course: ${degree}`,
      `Team: ${teamMode}`,
      `Approach: ${ideaTrack}`,
      `Domain/Stack: ${domain}`,
      topic ? `Topic/College: ${topic}` : null,
      `Source Page: ${safePath}`,
    ]
      .filter(Boolean)
      .join(" | ");

    const lead = await Lead.create({
      personName,
      businessName: `${degree} · ${teamMode}`,
      businessCategory: "College Student Project",
      phone,
      normalizedPhone: phone,
      city: "Maharashtra",
      state: "Maharashtra",
      country: "India",
      requiredService: "College / Final-Year Project",
      requirementDescription: requirementSummary,
      originalPostTitle: `College Project Request — ${personName} (${degree}, ${teamMode})`,
      buyingIntentEvidence: `Submitted Final-Year Project form on ${safePath} (${ideaTrack} · ${domain})`,
      intentType: "Active Buyer",
      sourcePlatform: "GaavConnect Tools — College Projects",
      sourceUrl: `https://www.gaavconnect.in${safePath}`,
      leadScore: 92,
      leadQuality: "Hot",
      dataConfidenceScore: 90,
      scoringReasons: [
        `Course: ${degree} (${teamMode})`,
        `Track: ${ideaTrack}`,
        `Domain: ${domain}`,
        ...(topic ? [`Specified topic: ${topic}`] : []),
        ...(existing ? [`Repeat inquiry matching ${existing.personName}`] : []),
      ],
      leadStatus: "New",
      verificationStatus: "Source Verified",
      internalNotes: requirementSummary,
      isDuplicate: Boolean(existing),
      duplicateOf: existing ? existing._id : null,
      duplicateMatchReason: existing
        ? `Same phone number as ${existing.personName} (${phone})`
        : "",
    });

    await LeadActivity.create({
      leadId: lead._id,
      action: "created",
      summary: existing
        ? `Repeat College Project inquiry (${degree} · ${teamMode} · ${domain})`
        : `New College Project inquiry (${degree} · ${teamMode} · ${domain})`,
      actor: "system",
    });

    if (existing) {
      await LeadActivity.create({
        leadId: existing._id,
        action: "updated",
        summary: `New College Project request submitted with same phone by ${personName} (${degree})`,
        actor: "system",
      });
    }

    return NextResponse.json(
      {
        ok: true,
        leadId: lead._id,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[COLLEGE PROJECTS POST]", error);
    return NextResponse.json(
      { error: "Unable to submit your project request right now." },
      { status: 500 }
    );
  }
}
