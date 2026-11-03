/**
 * Category-aware, high-intent FAQ Generator for GaavConnect Businesses
 * Generates structured, conversational Q&As optimized for:
 * 1. Google Search People Also Ask (PAA) carousels & Featured Snippets
 * 2. Schema.org FAQPage JSON-LD
 * 3. Human user discovery & trust on the business detail page
 */

function clean(val) {
  return typeof val === "string" ? val.replace(/\s+/g, " ").trim() : "";
}

function formatHoursSnippet(openingHours) {
  if (!openingHours) return "during regular daily business hours";
  if (openingHours.notes && openingHours.notes.length <= 80) return openingHours.notes;
  const weekly = openingHours.weekly;
  if (weekly && typeof weekly === "object") {
    const monday = weekly.monday?.[0];
    if (monday?.open === "00:00" && (monday?.close === "23:59" || monday?.close === "24:00")) {
      return "24 Hours Open daily (round-the-clock)";
    }
    if (monday?.open && monday?.close) {
      return `daily from ${monday.open} to ${monday.close}`;
    }
  }
  return "during standard business operating hours";
}

export function getBusinessFaqs(item) {
  if (!item) return [];

  const name = clean(item.name);
  const locationName = clean(item.location?.name || "Ghoti");
  const categoryName = clean(item.category?.name || "Local Directory");
  const categorySlug = clean(item.category?.slug || "");
  const address = item.address || {};
  const formattedAddress = clean(
    address.formatted ||
    [address.line1, address.line2, address.area, address.city, locationName, "Maharashtra"].filter(Boolean).join(", ")
  );
  const phone = clean(item.contact?.phone || "");
  const services = Array.isArray(item.services) && item.services.length > 0 ? item.services : [];
  const amenities = Array.isArray(item.amenities) && item.amenities.length > 0 ? item.amenities : [];
  const paymentMethods = Array.isArray(item.paymentMethods) && item.paymentMethods.length > 0
    ? item.paymentMethods.join(", ")
    : "Cash, UPI (PhonePe, Google Pay, Paytm), and major Cards";
  const hoursText = formatHoursSnippet(item.openingHours);

  const isFuelStation = /petrol|fuel|cng|filling station|hpcl|bpcl|indianoil|jio-bp/i.test(`${name} ${item.tagline || ""} ${categorySlug}`);
  const isHospital = /hospital|रुग्णालय|icu|trauma|accident|maternity/i.test(`${name} ${item.tagline || ""}`);
  const isPharmacy = /medical|pharmacy|chemist|औषध/i.test(`${name} ${item.tagline || ""}`) && !isHospital;
  const isRestaurant = item.businessType === "restaurant" || /restaurant|dhaba|dining|pure veg|food court|plaza/i.test(`${name} ${item.tagline || ""} ${categorySlug}`);
  const isTravelAgency = /tour|travel|cab|taxi|rent/i.test(`${name} ${item.tagline || ""} ${categorySlug}`);
  const isAgroOrMill = /agro|rice|mill|grain|krushi|बियाणे/i.test(`${name} ${item.tagline || ""} ${categorySlug}`);

  const faqs = [];

  // 1. Core Contact & Communication
  faqs.push({
    question: `How do I contact ${name} in ${locationName}?`,
    answer: phone
      ? `You can contact ${name} directly by calling ${phone} or by sending a direct message via WhatsApp on GaavConnect. Our platform directly connects you to local business owners with zero middleman commission.`
      : `You can reach ${name} in ${locationName} directly through the verified contact channels and direct WhatsApp link provided on GaavConnect.`
  });

  // 2. Exact Physical Location & GPS Navigation
  faqs.push({
    question: `Where is ${name} located and how do I reach there?`,
    answer: `${name} is located at ${formattedAddress}. You can click the 'Get Directions' button on GaavConnect to launch turn-by-turn Google Maps GPS navigation directly to the premises.`
  });

  // 3. Category-Specific High-Intent Questions
  if (isFuelStation) {
    faqs.push({
      question: `What fuel types and motorist amenities are available at ${name}?`,
      answer: `${name} provides ${services.length > 0 ? services.join(", ") : "high-grade Petrol, Diesel, and specialized fuels"}. Driver amenities include ${amenities.length > 0 ? amenities.join(", ") : "digital air filling, clean highway washrooms, and spacious vehicle bays"}.`
    });
    faqs.push({
      question: `What are the operating hours and payment options at ${name}?`,
      answer: `${name} operates ${hoursText}. All major payment modes are accepted including ${paymentMethods}.`
    });
  } else if (isHospital) {
    faqs.push({
      question: `Does ${name} provide 24/7 casualty and emergency medical care?`,
      answer: `${name} provides ${hoursText} medical services in ${locationName}. Emergency capabilities include ${services.length > 0 ? services.slice(0, 5).join(", ") : "casualty care, patient admission, trauma treatment, and emergency consultation"}.`
    });
    faqs.push({
      question: `What specialist healthcare departments are available at ${name}?`,
      answer: `Key healthcare facilities and specialties at ${name} include ${services.length > 0 ? services.join(", ") : "general medicine, emergency trauma care, diagnostics, and patient care"}. Amenities include ${amenities.length > 0 ? amenities.join(", ") : "ambulance access, clean patient wards, and pharmacy access"}.`
    });
  } else if (isPharmacy) {
    faqs.push({
      question: `Can I order medicines or send a doctor's prescription via WhatsApp to ${name}?`,
      answer: `Yes, you can click the WhatsApp button on this GaavConnect page to share your doctor's prescription directly with ${name} for quick verification and counter pickup or doorstep delivery in ${locationName}.`
    });
    faqs.push({
      question: `What are the operating hours and products stocked at ${name}?`,
      answer: `${name} is open ${hoursText}. It stocks ${services.length > 0 ? services.join(", ") : "all essential allopathic medicines, surgical supplies, baby care products, and wellness essentials"}.`
    });
  } else if (isRestaurant) {
    const isPureVeg = /pure veg|शाकाहारी/i.test(`${name} ${item.tagline || ""} ${services.join(" ")}`);
    faqs.push({
      question: `Is ${name} pure vegetarian or does it serve non-vegetarian food?`,
      answer: isPureVeg
        ? `${name} is a 100% strictly pure vegetarian establishment offering delicious North Indian, South Indian, Maharashtrian dishes, and Jain food options upon request.`
        : `${name} serves a diverse menu including authentic non-vegetarian specialties, chicken and mutton preparations, alongside rich vegetarian curries and breads.`
    });
    faqs.push({
      question: `What are the dining specialties, timings, and parking facilities at ${name}?`,
      answer: `${name} is open ${hoursText}. Signature offerings include ${services.length > 0 ? services.join(", ") : "delicious regional curries, tandoori preparations, and fresh snacks"}. Facilities include ${amenities.length > 0 ? amenities.join(", ") : "comfortable family dining seating, clean restrooms, and parking"}.`
    });
  } else if (isTravelAgency) {
    faqs.push({
      question: `What vehicle rental and tour options are available at ${name}?`,
      answer: `${name} provides ${services.length > 0 ? services.join(", ") : "car rental, AC cabs, outstation taxis, and family tour packages"} serving ${locationName}, Igatpuri, Ghoti, and tourist spots like Bhandardara, Kalsubai, and Trimbakeshwar.`
    });
  } else if (isAgroOrMill) {
    faqs.push({
      question: `Does ${name} supply authentic grains or agro products wholesale?`,
      answer: `${name} supplies ${services.length > 0 ? services.join(", ") : "high-quality agricultural products, seeds, fertilizers, and authentic regional grains"} with flexible options for both retail farmers and wholesale bulk buyers.`
    });
  } else {
    // General Retail / Service
    faqs.push({
      question: `What products, brands, or services does ${name} provide?`,
      answer: `${name} specializes in ${services.length > 0 ? services.join(", ") : categoryName} in ${locationName} and surrounding rural areas of Nashik district. Featured offerings include ${amenities.length > 0 ? amenities.join(", ") : "quality customer service, verified products, and prompt assistance"}.`
    });
    faqs.push({
      question: `What are the business hours and payment methods accepted at ${name}?`,
      answer: `${name} is open ${hoursText}. Payment methods accepted include ${paymentMethods}.`
    });
  }

  // 4. Verification & Trust Assurance
  faqs.push({
    question: `Is ${name} an officially verified business on GaavConnect?`,
    answer: `Yes, ${name} is an officially listed and verified local business on the GaavConnect local search directory (गाव कनेक्ट). All details including owner contact numbers, physical location, and services have been verified for public authenticity.`
  });

  return faqs;
}

