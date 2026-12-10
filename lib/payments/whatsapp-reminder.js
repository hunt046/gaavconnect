export function buildUnpaidLeadWhatsAppUrl(item, siteUrl = "https://www.gaavconnect.in") {
  const raw = String(item?.whatsapp || item?.phone || "").replace(/\D/g, "");
  let digits = raw;
  if (digits.length === 10) digits = `91${digits}`;
  else if (digits.length === 11 && digits.startsWith("0")) digits = `91${digits.slice(1)}`;

  const priceInr = item?.amountPaise ? Math.round(Number(item.amountPaise) / 100) : 699;
  const cleanBase = String(siteUrl || "https://www.gaavconnect.in").replace(/\/+$/, "");
  const payLink = item?._id ? `${cleanBase}/add-business?pay=${item._id}` : `${cleanBase}/add-business`;

  const text = `नमस्कार ${item?.contactName || "Sir/Madam"}! 🙏\n\nGaavConnect.in वर तुमच्या *"${item?.businessName || "बिझनेस"}"* ची माहिती आमच्याकडे सेव्ह झाली आहे.\n\nफक्त *₹${priceInr}/वर्ष* (${item?.planLabel || "Verified Annual Listing"}) पेमेंट बाकी असल्यामुळे तुमचे प्रोफाइल लाइव्ह होणे बाकी आहे.\n\nपुन्हा फॉर्म न भरता फक्त 1 क्लिकमध्ये पेमेंट पूर्ण करण्यासाठी खालील लिंकवर क्लिक करा:\n👉 ${payLink}\n\nमदतीसाठी येथे रिप्लाय करा किंवा कॉल करा: +91 9373545169\n— टीम गाव कनेक्ट (GaavConnect.in)`;

  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
