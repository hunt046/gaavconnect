import fs from "node:fs";
import path from "node:path";
import PDFDocument from "pdfkit";

const ROOT_DIR = process.cwd();

async function createMarathiPitchDeck() {
  console.log("📄 Creating GaavConnect Marathi Business Explainer Pitch Deck PDF...");

  const fontRegular = path.join(ROOT_DIR, "scripts/fonts/NotoSansDevanagari-Regular.ttf");
  const fontBold = path.join(ROOT_DIR, "scripts/fonts/NotoSansDevanagari-Bold.ttf");

  const doc = new PDFDocument({
    size: "A4",
    margins: { top: 0, bottom: 0, left: 0, right: 0 },
    autoFirstPage: true,
    bufferPages: true,
  });

  const outputPdfPath = path.join(ROOT_DIR, "GaavConnect_Marathi_Business_Pitch.pdf");
  const publicPdfPath = path.join(ROOT_DIR, "public/gaavconnect-marathi-deck.pdf");

  const writeStream = fs.createWriteStream(outputPdfPath);
  doc.pipe(writeStream);

  const colors = {
    forest: "#174b35",
    emerald: "#059669",
    lime: "#7fa943",
    dark: "#0f172a",
    slate: "#334155",
    lightSlate: "#64748b",
    bgLight: "#f8fafc",
    cardBorder: "#cbd5e1",
    redBg: "#fff1f2",
    redBorder: "#fecdd3",
    redText: "#be123c",
    greenBg: "#f0fdf4",
    greenBorder: "#bbf7d0",
    greenText: "#15803d",
    white: "#ffffff",
    gold: "#d97706",
  };

  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const contentWidth = pageWidth - 72; // 523.28

  function drawHeader(pageTitle, pageCategory = "गाव-कनेक्ट व्यावसायिक माहितीपत्रक") {
    doc.rect(36, 26, contentWidth, 36).fill(colors.forest);
    doc.font(fontBold).fillColor(colors.lime).fontSize(8).text(pageCategory, 46, 32);
    doc.font(fontBold).fillColor(colors.white).fontSize(12).text(pageTitle, 46, 44);
    doc.font(fontRegular).fillColor("#a7f3d0").fontSize(8.5).text("gaavconnect.in", pageWidth - 120, 38, { align: "right", width: 72 });
  }

  function drawFooter(pageNumber, totalPages = 4) {
    doc.rect(36, pageHeight - 32, contentWidth, 1).fill("#cbd5e1");
    doc.font(fontRegular).fillColor(colors.lightSlate).fontSize(7.5).text(
      "गाव-कनेक्ट · नाशिक जिल्हा स्थानिक व्यवसाय डिरेक्टरी · संस्थापक: ओम विलास शिंदे (+91 9373545169)",
      36,
      pageHeight - 24,
      { width: 420 }
    );
    doc.text(`पान ${pageNumber} / ${totalPages}`, pageWidth - 90, pageHeight - 24, { width: 54, align: "right" });
  }

  // ==========================================
  // पृष्ठ १: मुखपृष्ठ आणि सध्याच्या अडचणी
  // ==========================================
  // Hero Card
  doc.rect(36, 26, contentWidth, 240).fill(colors.forest);

  doc.roundedRect(48, 42, 140, 22, 11).fill(colors.lime);
  doc.font(fontBold).fillColor(colors.forest).fontSize(8.5).text("GAAVCONNECT.IN", 58, 48);

  doc.font(fontBold).fillColor(colors.white).fontSize(22).text(
    "नाशिक जिल्ह्यातील स्थानिक व्यवसायांसाठी डिजिटल क्रांती!",
    48,
    74,
    { width: 440 }
  );

  doc.font(fontBold).fillColor("#bbf7d0").fontSize(11).text(
    "महामार्गावरील ढाबे, दुकाने, फार्मस्टे, गॅरेज आणि स्थानिक सेवांसाठी अधिकृत मार्गदर्शक",
    48,
    134,
    { width: 440 }
  );

  doc.font(fontRegular).fillColor(colors.white).fontSize(9.5).text(
    "मुंबई-नाशिक महामार्गावरील हजारो प्रवासी आणि स्थानिक ग्राहकांना थेट तुमच्या दुकानाकडे वळवा.\nगाव-कनेक्टच्या माध्यमातून तुमचे दुकान, फोन नंबर, कामाची वेळ आणि अचूक पत्ता थेट Google वर कसा दिसतो ते पहा.",
    48,
    166,
    { width: 440 }
  );

  doc.roundedRect(48, 222, 427, 24, 4).fill("#0d2e20");
  doc.font(fontBold).fillColor("#6ee7b7").fontSize(8).text(
    "📍 कार्यक्षेत्र: घोटी · इगतपुरी · नाशिक शहर · त्र्यंबकेश्वर · सिन्नर · मुंबई-नाशिक महामार्ग (NH-160)",
    56,
    229
  );

  // Section 1: The Harsh Reality
  let y = 284;
  doc.font(fontBold).fillColor(colors.dark).fontSize(13).text("सध्या स्थानिक आणि महामार्गावरील व्यावसायिकांच्या ४ मोठ्या अडचणी", 36, y);
  y += 22;

  const problems = [
    {
      title: "१. महामार्गावरील हजारो प्रवासी न थांबता पुढे निघून जातात",
      desc: "मुंबई-नाशिक महामार्गावरून रोज हजारो गाड्या जातात. प्रवाशांना भूक लागल्यावर किंवा गाडी खराब झाल्यावर ते गुगलवर शोधतात. तिथे तुमचे नाव न दिसल्यास ते पुढच्या दुकानात जातात.",
    },
    {
      title: "२. व्हॉट्सॲप स्टेटस २४ तासांत गायब होते",
      desc: "व्हॉट्सॲपवर फोटो टाकल्याने फक्त ओळखीच्या लोकांपर्यंतच पोहोच होते. बाहेरून येणारे नवीन प्रवासी किंवा पर्यटक तुमचे स्टेटस कधीच पाहू शकत नाहीत.",
    },
    {
      title: "३. जुन्या कंपन्या (जस्टडायल वगैरे) तुमचाच ग्राहक स्पर्धकांना विकतात",
      desc: "मोठ्या कंपन्या वर्षाला ₹१५,००० ते ₹३०,००० फी घेतात आणि एका ग्राहकाचा फोन नंबर तुमच्यासोबत इतर ५ प्रतिस्पर्ध्यांना देतात, ज्यामुळे तुमचा नफा घटतो.",
    },
    {
      title: "४. स्वतःची वेबसाईट बनवणे खूप महाग आणि अवघड",
      desc: "नवीन वेबसाईट बनवण्यासाठी ₹२०,००० पेक्षा जास्त खर्च येतो आणि डोमेन-होस्टिंगचा वार्षिक भुर्दंड पडतो. त्यामुळे ग्रामीण भागातील ९०% दुकाने गुगलवर दिसतच नाहीत.",
    },
  ];

  problems.forEach((p) => {
    doc.roundedRect(36, y, contentWidth, 54, 6).fillAndStroke(colors.bgLight, colors.cardBorder);
    doc.font(fontBold).fillColor(colors.redText).fontSize(9.5).text(p.title, 46, y + 8);
    doc.font(fontRegular).fillColor(colors.slate).fontSize(8).text(p.desc, 46, y + 22, { width: contentWidth - 20 });
    y += 60;
  });

  drawFooter(1);

  // ==========================================
  // पृष्ठ २: तुलना: गाव-कनेक्ट पूर्वी वि. गाव-कनेक्ट नंतर
  // ==========================================
  doc.addPage();
  drawHeader("तुलना: गाव-कनेक्ट पूर्वी वि. गाव-कनेक्ट नंतर", "तुमचा व्यवसाय कसा बदलेल?");

  y = 74;
  doc.font(fontBold).fillColor(colors.dark).fontSize(12).text(
    "गाव-कनेक्टवर आल्यानंतर तुमच्या दैनंदिन व्यवसायात होणारा थेट बदल:",
    36,
    y
  );
  y += 18;

  const comparisons = [
    {
      feature: "१. नवीन ग्राहकांचा शोध (Customer Discovery)",
      before: "केवळ स्थानिक ओळखीच्या लोकांवर अवलंबून. महामार्गावरील लाखो प्रवासी न थांबता पुढे जातात.",
      after: "Google वर अव्वल स्थान. 'हॉटेल/दुकान जवळ' शोधणाऱ्या प्रवाशांना थेट तुमचे दुकान दिसेल.",
    },
    {
      feature: "२. फोन कॉल्स व चौकशी (Inquiries)",
      before: "ग्राहक पुन्हा पुन्हा विचारतात: 'कुठे आहात? चालू आहे का?' ज्यामुळे कामाचा वेळ वाया जातो.",
      after: "१-क्लिक कॉल व व्हॉट्सॲप. ग्राहक 'सध्या चालू आहे' ही वेळ, मेनू आणि फोटो थेट पाहू शकतात.",
    },
    {
      feature: "३. ग्राहकांचा विश्वास (Trust & Reputation)",
      before: "कोणतीही डिजिटल ओळख नाही. नवीन पर्यटक किंवा प्रवासी विश्वासाबद्दल साशंक असतात.",
      after: "अधिकृत गाव-कनेक्ट पडताळणी बॅज (Verified Badge) पत्ता, फोन व मालकाच्या नावासह मिळतो.",
    },
    {
      feature: "४. Google Search व मॅप्सवर स्थान",
      before: "अदृश्य. गुगलवर दुकानाचे नाव टाकले तरी इतर भलतीच माहिती किंवा स्पर्धक दिसतात.",
      after: "गुगलवर तुमचा फोन नंबर, कामाची अचूक वेळ, फोटो आणि GPS नकाशा ठळकपणे दिसतो.",
    },
    {
      feature: "५. मध्यस्थ आणि कमिशन (Zero Commission)",
      before: "ॲग्रीगेटर ॲप्सना भारी कमिशन द्यावे लागते किंवा एजन्सीला दरमहा पैसे भरावे लागतात.",
      after: "शून्य टक्के (०%) कमिशन. ग्राहक थेट तुमच्याशी जोडला जातो आणि १००% नफा तुमचाच राहतो.",
    },
    {
      feature: "६. इन्स्टाग्राम व सोशल मीडिया वाढ",
      before: "इन्स्टाग्राम रील्स फक्त मित्रांपर्यंत राहतात; सोशल मीडियाचा गुगल सर्चशी संबंध नसतो.",
      after: "गाव-कनेक्ट तुमचे इन्स्टाग्राम गुगल नॉलेज ग्राफशी जोडते, ज्यामुळे फॉलोअर्स व ग्राहक वाढतात.",
    },
  ];

  const colWidth = (contentWidth - 10) / 2;

  comparisons.forEach((item) => {
    doc.roundedRect(36, y, contentWidth, 16, 3).fill("#f1f5f9");
    doc.font(fontBold).fillColor(colors.dark).fontSize(8.5).text(item.feature, 42, y + 4);
    y += 19;

    const rowHeight = 44;

    // BEFORE Box
    doc.roundedRect(36, y, colWidth, rowHeight, 5).fillAndStroke(colors.redBg, colors.redBorder);
    doc.font(fontBold).fillColor(colors.redText).fontSize(8).text("❌ गाव-कनेक्ट पूर्वी (Before)", 42, y + 5);
    doc.font(fontRegular).fillColor("#7f1d1d").fontSize(7.5).text(item.before, 42, y + 17, { width: colWidth - 12 });

    // AFTER Box
    doc.roundedRect(36 + colWidth + 10, y, colWidth, rowHeight, 5).fillAndStroke(colors.greenBg, colors.greenBorder);
    doc.font(fontBold).fillColor(colors.greenText).fontSize(8).text("✔ गाव-कनेक्ट नंतर (After)", 36 + colWidth + 16, y + 5);
    doc.font(fontRegular).fillColor("#14532d").fontSize(7.5).text(item.after, 36 + colWidth + 16, y + 17, { width: colWidth - 12 });

    y += rowHeight + 8;
  });

  drawFooter(2);

  // ==========================================
  // पृष्ठ ३: दृश्य ग्राहक वाढ आलेख आणि गुगल तंत्रज्ञान
  // ==========================================
  doc.addPage();
  drawHeader("ग्राहक वाढीचा आलेख आणि गुगल तंत्रज्ञान", "व्यवसाय वाढीचे गणित");

  y = 74;
  doc.font(fontBold).fillColor(colors.dark).fontSize(12).text("व्यवसाय वाढीचा दृश्य आलेख (Visual Customer Growth)", 36, y);
  y += 18;

  // DIAGRAM: Comparison Flow Chart
  // Left side: जुनी पद्धत
  const diagBoxW = (contentWidth - 20) / 2;
  const diagBoxH = 110;

  // Box 1: जुनी पद्धत
  doc.roundedRect(36, y, diagBoxW, diagBoxH, 6).fillAndStroke(colors.redBg, colors.redBorder);
  doc.font(fontBold).fillColor(colors.redText).fontSize(9.5).text("पारंपरिक पद्धत (मर्यादित पोहोच)", 46, y + 10);
  doc.font(fontRegular).fillColor("#7f1d1d").fontSize(8).text(
    "• रोज फक्त १५ ते २० स्थानिक ओळखीचे ग्राहक\n" +
    "• महामार्गावरील हजारो प्रवासी न थांबता निघून जातात\n" +
    "• जाहिरातीवर खर्च करूनही परिणाम शून्य\n" +
    "• सरासरी मासिक उत्पन्न: मर्यादित व स्थिर",
    46,
    y + 28,
    { width: diagBoxW - 20 }
  );
  doc.roundedRect(46, y + 84, diagBoxW - 20, 18, 4).fill("#fecdd3");
  doc.font(fontBold).fillColor(colors.redText).fontSize(8).text("दरमहा वाढ: ०% ते ५% (अत्यल्प)", 54, y + 89);

  // Box 2: गाव-कनेक्ट पद्धत
  doc.roundedRect(36 + diagBoxW + 20, y, diagBoxW, diagBoxH, 6).fillAndStroke(colors.greenBg, colors.greenBorder);
  doc.font(fontBold).fillColor(colors.greenText).fontSize(9.5).text("गाव-कनेक्ट डिजिटल पद्धत (३ पट वाढ)", 36 + diagBoxW + 30, y + 10);
  doc.font(fontRegular).fillColor("#14532d").fontSize(8).text(
    "• दररोज २००+ प्रवासी व पर्यटक गुगलवरून शोधतात\n" +
    "• १-क्लिक कॉल व थेट व्हॉट्सॲपने थेट संपर्क\n" +
    "• GPS नकाशाने थेट दुकानात आगमन\n" +
    "• सरासरी मासिक उत्पन्न: लक्षणीय वाढ!",
    36 + diagBoxW + 30,
    y + 28,
    { width: diagBoxW - 20 }
  );
  doc.roundedRect(36 + diagBoxW + 30, y + 84, diagBoxW - 20, 18, 4).fill("#bbf7d0");
  doc.font(fontBold).fillColor(colors.greenText).fontSize(8).text("दरमहा वाढ: ३०% ते ६०% (थेट ग्राहक)", 36 + diagBoxW + 38, y + 89);

  y += diagBoxH + 16;

  // Google 4 Feature Cards
  doc.font(fontBold).fillColor(colors.dark).fontSize(12).text("गुगल तंत्रज्ञानाचे ४ मुख्य फायदे (Google Tech Advantage)", 36, y);
  y += 16;

  const techCards = [
    {
      title: "📞 १-क्लिक थेट फोन कॉल (Direct Call)",
      desc: "प्रवासी गाडी चालवताना एका क्लिकवर थेट तुम्हाला कॉल करू शकतात. नंबर सेव्ह करण्याचा त्रास नाही.",
    },
    {
      title: "⏰ 'सध्या चालू आहे' थेट वेळ (Live Open Status)",
      desc: "तुमचे दुकान चालू आहे की बंद हे ग्राहकाला गुगलवर लगेच समजते, ज्यामुळे ग्राहक परत फिरत नाही.",
    },
    {
      title: "🗺️ अचूक GPS लोकेशन (Google Maps Navigation)",
      desc: "घोटी, इगतपुरी किंवा महामार्गावरून येणाऱ्या प्रवाशांना तुमच्या दुकानापर्यंत थेट नकाशा मिळतो.",
    },
    {
      title: "📸 गुगल इमेजेसमध्ये फोटो (Store Photos)",
      desc: "तुमच्या दुकानाचे, मेनूचे आणि उत्पादनांचे फोटो गुगल इमेजेसवर शोधणाऱ्यांना लगेच दिसतात.",
    },
  ];

  techCards.forEach((c) => {
    doc.roundedRect(36, y, contentWidth, 38, 5).fillAndStroke(colors.bgLight, colors.cardBorder);
    doc.font(fontBold).fillColor(colors.forest).fontSize(8.5).text(c.title, 46, y + 6);
    doc.font(fontRegular).fillColor(colors.slate).fontSize(7.5).text(c.desc, 46, y + 19, { width: contentWidth - 20 });
    y += 44;
  });

  y += 6;
  doc.font(fontBold).fillColor(colors.dark).fontSize(11).text("कोणत्या व्यवसायांसाठी गाव-कनेक्ट सर्वोत्तम आहे?", 36, y);
  y += 14;

  const categories = [
    "🍽️ महामार्गावरील ढाबे, हॉटेल्स व फॅमिली रेस्टॉरंट्स",
    "🏡 इगतपुरी व घोटी परिसरातील फार्मस्टे, रिसॉर्ट्स व व्हिला",
    "🔧 २४ तास सुरू गॅरेज, पंक्चर व टोईंग सेवा",
    "🛍️ स्थानिक किराणा, कपडे, इलेक्ट्रॉनिक्स व हार्डवेअर दुकाने",
    "🩺 दवाखाने, मेडीकल स्टोअर्स व लॅब",
    "⚡ इलेक्ट्रीशियन, प्लंबर, केटरर्स व स्थानिक सेवा",
  ];

  const catColW = (contentWidth - 10) / 2;
  for (let i = 0; i < categories.length; i += 2) {
    doc.roundedRect(36, y, catColW, 20, 3).fillAndStroke("#f8fafc", "#e2e8f0");
    doc.font(fontBold).fillColor(colors.forest).fontSize(7.5).text(categories[i], 42, y + 5);

    if (categories[i + 1]) {
      doc.roundedRect(36 + catColW + 10, y, catColW, 20, 3).fillAndStroke("#f8fafc", "#e2e8f0");
      doc.font(fontBold).fillColor(colors.forest).fontSize(7.5).text(categories[i + 1], 36 + catColW + 16, y + 5);
    }
    y += 24;
  }

  drawFooter(3);

  // ==========================================
  // पृष्ठ ४: ३ सोप्या पायऱ्यांत नोंदणी व संस्थापकांचे वचन
  // ==========================================
  doc.addPage();
  drawHeader("आजच आपल्या व्यवसायाची नोंदणी करा", "३ सोप्या पायऱ्या");

  y = 74;
  doc.font(fontBold).fillColor(colors.dark).fontSize(13).text("तुमचा व्यवसाय सुरू होण्यासाठी लागतात फक्त २ मिनिटे!", 36, y);
  y += 18;

  const steps = [
    {
      step: "पायरी १",
      title: "आपल्या दुकानाची माहिती पाठवा",
      desc: "मोबाईलवरून gaavconnect.in/add-business या लिंकवर जा. दुकानाचे नाव, मोबाईल नंबर, वेळ, फोटो आणि पत्ता भरा.",
    },
    {
      step: "पायरी २",
      title: "गाव-कनेक्ट टीमकडून पडताळणी",
      desc: "आमची स्थानिक टीम २४ तासांत तुमच्या माहितीची पडताळणी करून तुम्हाला अधिकृत 'Verified' बॅज देईल.",
    },
    {
      step: "पायरी ३",
      title: "Google वर व्यवसाय सुरू व ग्राहक वाढ!",
      desc: "gaavconnect.in/businesses/[तुमचे-दुकान] ही तुमची डिजिटल लिंक तयार होईल आणि Googlebot तुमचे दुकान इंडेक्स करेल.",
    },
  ];

  steps.forEach((s) => {
    doc.roundedRect(36, y, contentWidth, 50, 6).fillAndStroke(colors.bgLight, colors.cardBorder);
    doc.roundedRect(46, y + 8, 52, 16, 3).fill(colors.forest);
    doc.font(fontBold).fillColor(colors.white).fontSize(7.5).text(s.step, 51, y + 12);
    doc.font(fontBold).fillColor(colors.dark).fontSize(9.5).text(s.title, 106, y + 11);
    doc.font(fontRegular).fillColor(colors.slate).fontSize(8).text(s.desc, 46, y + 28, { width: contentWidth - 20 });
    y += 56;
  });

  y += 8;
  // Founder Card
  doc.roundedRect(36, y, contentWidth, 120, 6).fill(colors.forest);
  doc.font(fontBold).fillColor(colors.lime).fontSize(10).text("संस्थापकांचे थेट वचन (FOUNDER'S PROMISE)", 46, y + 12);
  doc.font(fontBold).fillColor(colors.white).fontSize(11).text("ओम विलास शिंदे · संस्थापक व मुख्य कार्यकारी अधिकारी (CEO)", 46, y + 25);
  doc.font(fontRegular).fillColor("#e2e8f0").fontSize(8).text(
    `"नाशिक जिल्हा, घोटी, इगतपुरी आणि ग्रामीण भागातील स्थानिक व्यावसायिकांना मुंबई-पुण्यातील मोठ्या कंपन्यांसारखेच आधुनिक डिजिटल तंत्रज्ञान मिळावे, याच एका ध्येयाने मी 'गाव-कनेक्ट'ची स्थापना केली.\n\nआम्ही तुमच्या विक्रीवर कोणतेही कमिशन घेत नाही. आम्ही तुमच्या ग्राहकांचे फोन नंबर कोणालाही विकत नाही. ग्राहक थेट तुमच्याशी संपर्क करेल आणि प्रत्येक रुपयाचा नफा १००% तुमचाच राहील, हे माझे वैयक्तिक वचन आहे."`,
    46,
    y + 40,
    { width: contentWidth - 20 }
  );

  y += 132;

  // CTA Box
  doc.roundedRect(36, y, contentWidth, 80, 6).fillAndStroke("#ecfdf5", colors.emerald);
  doc.font(fontBold).fillColor(colors.emerald).fontSize(13).text("आपला व्यवसाय आजच मोफत जोडा!", 46, y + 10);
  doc.font(fontRegular).fillColor(colors.dark).fontSize(8.5).text(
    "🌐 अधिकृत वेबसाईट:  https://www.gaavconnect.in\n" +
    "📝 मोफत नोंदणी लिंक:  https://www.gaavconnect.in/add-business\n" +
    "📞 संस्थापक थेट हेल्पलाइन व व्हॉट्सॲप:  +91 9373545169\n" +
    "📸 अधिकृत इन्स्टाग्राम:  @gaavconnect.in",
    46,
    y + 26
  );

  drawFooter(4);

  doc.end();

  return new Promise((resolve, reject) => {
    writeStream.on("finish", () => {
      fs.copyFileSync(outputPdfPath, publicPdfPath);
      console.log(`✔ Marathi PDF saved to: ${outputPdfPath}`);
      console.log(`✔ Public Marathi PDF saved to: ${publicPdfPath}`);
      resolve({ outputPdfPath, publicPdfPath });
    });
    writeStream.on("error", reject);
  });
}

createMarathiPitchDeck().catch((err) => {
  console.error("Error generating Marathi pitch deck:", err);
  process.exit(1);
});
