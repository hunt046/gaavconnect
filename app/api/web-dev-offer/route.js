import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Lead from "@/models/Lead";
import LeadActivity from "@/models/LeadActivity";
import { normalizePhone } from "@/lib/leads/intelligence";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const OFFER_PRIZES = [
  { id: "off_1500", label: "₹1,500 OFF Website Build", code: "STUDIO1500" },
  { id: "free_domain", label: "Free 1-Year .in Domain", code: "FREEDOMAIN" },
  { id: "off_2500", label: "₹2,500 OFF Portal / App", code: "PORTAL2500" },
  { id: "free_seo", label: "Free Google + AI SEO Setup", code: "AISEO5000" },
  { id: "free_demo", label: "Free 72-Hr Live Demo", code: "DEMO72HR" },
];

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const personName = String(body.name || "").trim();
    const rawPhone = String(body.phone || "").trim();
    const phone = normalizePhone(rawPhone);
    const requiredService = String(body.service || "Website Development").trim();
    const packageLabel = String(body.packageLabel || requiredService).trim();
    const customBudget = String(body.customBudget || "").trim();
    const budgetText = customBudget
      ? `Custom Budget: ${customBudget}`
      : packageLabel;
    const requirementDescription = `Requested ${requiredService} (${budgetText}) via Web Dev Offer Wheel.`;

    if (!personName || personName.length < 2) {
      return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
    }
    if (!phone || phone.length < 10) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit WhatsApp / mobile number." },
        { status: 400 }
      );
    }

    await connectDB();

    const existing = await Lead.findOne({ normalizedPhone: phone }).sort({ createdAt: 1 }).lean();
    const prizeIndex = Math.floor(Math.random() * OFFER_PRIZES.length);
    const prize = OFFER_PRIZES[prizeIndex];

    const lead = await Lead.create({
      personName,
      phone,
      normalizedPhone: phone,
      city: "Nashik",
      state: "Maharashtra",
      country: "India",
      requiredService,
      requirementDescription: `${requirementDescription} Won: ${prize.label} (${prize.code}).`,
      originalPostTitle: `Web Dev Offer Wheel — ${personName}`,
      buyingIntentEvidence: `Submitted phone & spun Launch Offer Wheel (${prize.label})`,
      intentType: "Active Buyer",
      sourcePlatform: "Web Dev Offer Wheel",
      sourceUrl: "https://www.gaavconnect.in/web-development",
      leadScore: 90,
      leadQuality: "Hot",
      dataConfidenceScore: 90,
      scoringReasons: [
        "Submitted name & phone on Web Dev Offer Wheel",
        `Won promotional offer: ${prize.label}`,
        `Requested service: ${requiredService}`,
        ...(existing ? [`Repeat inquiry using same phone as ${existing.personName}`] : []),
      ],
      leadStatus: "New",
      verificationStatus: "Contact Verified",
      internalNotes: `Budget / Package: ${budgetText} | Offer: ${prize.label} (Code: ${prize.code})`,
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
        ? `Repeat Offer Wheel submission (${budgetText}) — Won ${prize.label} (${prize.code})`
        : `Captured via Web Dev Offer Wheel — Won ${prize.label} (${prize.code})`,
      actor: "system",
    });

    if (existing) {
      await LeadActivity.create({
        leadId: existing._id,
        action: "updated",
        summary: `New Offer Wheel inquiry submitted with same phone by ${personName} (${budgetText})`,
        actor: "system",
      });
    }

    return NextResponse.json({
      ok: true,
      alreadyClaimed: Boolean(existing),
      prizeIndex,
      prize,
      leadId: lead._id,
    });
  } catch (error) {
    console.error("[WEB DEV OFFER POST]", error);
    return NextResponse.json({ error: "Unable to process offer spin." }, { status: 500 });
  }
}
