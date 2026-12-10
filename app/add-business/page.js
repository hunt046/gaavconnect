import BusinessSubmissionForm from "@/components/business-submission-form";
import StructuredData from "@/components/structured-data";
import { connectDB } from "@/lib/db";
import BusinessSubmission from "@/models/BusinessSubmission";
import { getStaticPageMetadata } from "@/lib/seo/static-pages";

export const dynamic = "force-dynamic";
export const generateMetadata = () => getStaticPageMetadata("/add-business");

function maskContactTail(value) {
  const s = String(value || "").trim();
  if (!s) return "";
  return s.length <= 4 ? s : `${"•".repeat(Math.min(6, s.length - 4))}${s.slice(-4)}`;
}

function maskEmailAddress(value) {
  const s = String(value || "").trim();
  const atIdx = s.indexOf("@");
  if (atIdx <= 1) return s ? `••@${s.split("@")[1] || ""}` : "";
  return `${s[0]}••••${s.slice(atIdx)}`;
}

export default async function AddBusinessPage({ searchParams }) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.gaavconnect.in";
  const resolvedSearchParams = (await searchParams) || {};
  const payId = typeof resolvedSearchParams.pay === "string" ? resolvedSearchParams.pay.trim() : "";

  let resumePayment = null;
  if (payId && /^[a-f\d]{24}$/i.test(payId)) {
    try {
      await connectDB();
      const doc = await BusinessSubmission.findById(payId)
        .select("businessName locationName categoryName planCode planLabel amountPaise paymentStatus phone email")
        .lean()
        .exec();

      if (doc) {
        resumePayment = {
          id: String(doc._id),
          businessName: doc.businessName || "",
          locationName: doc.locationName || "",
          categoryName: doc.categoryName || "",
          planCode: doc.planCode || "verified_annual",
          planLabel: doc.planLabel || "Verified Annual Listing",
          amountPaise: Number(doc.amountPaise || 69900),
          paymentStatus: doc.paymentStatus || "pending_payment",
          maskedPhone: maskContactTail(doc.phone),
          maskedEmail: maskEmailAddress(doc.email),
        };
      }
    } catch (err) {
      console.error("[ADD BUSINESS PAY RESUME LOOKUP]", err?.message || err);
    }
  }

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${siteUrl}/add-business#page`,
        name: "List Your Business | Reach Customers in Nashik, Ghoti & Igatpuri | GaavConnect",
        description: "Submit your shop, restaurant, farmstay, medical store, or service to GaavConnect.",
        url: `${siteUrl}/add-business`,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "List Your Business", item: `${siteUrl}/add-business` },
        ],
      },
    ],
  };

  return (
    <>
      <StructuredData data={structuredData} />
      <BusinessSubmissionForm resumePayment={resumePayment} />
    </>
  );
}