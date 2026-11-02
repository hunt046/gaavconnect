import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const CREATOR_ID = "6ac8771980657e353d95ca16";
const CATEGORY_SLUG = "doctors-healthcare";

const HOURS_24_7 = (note) => ({
  timezone: "Asia/Kolkata",
  weekly: {
    monday: [{ open: "00:00", close: "23:59" }],
    tuesday: [{ open: "00:00", close: "23:59" }],
    wednesday: [{ open: "00:00", close: "23:59" }],
    thursday: [{ open: "00:00", close: "23:59" }],
    friday: [{ open: "00:00", close: "23:59" }],
    saturday: [{ open: "00:00", close: "23:59" }],
    sunday: [{ open: "00:00", close: "23:59" }]
  },
  notes: note
});

const HOURS_WEEKDAY = (openTime, closeTime, sundayOpen, sundayClose, note) => ({
  timezone: "Asia/Kolkata",
  weekly: {
    monday: [{ open: openTime, close: closeTime }],
    tuesday: [{ open: openTime, close: closeTime }],
    wednesday: [{ open: openTime, close: closeTime }],
    thursday: [{ open: openTime, close: closeTime }],
    friday: [{ open: openTime, close: closeTime }],
    saturday: [{ open: openTime, close: closeTime }],
    sunday: sundayOpen && sundayClose ? [{ open: sundayOpen, close: sundayClose }] : []
  },
  notes: note
});

const HEALTHCARE_ENTITIES = [
  {
    name: "Rural Hospital Ghoti (ग्रामीण रुग्णालय घोटी)",
    slug: "rural-hospital-ghoti",
    tagline: "24/7 Government Emergency Trauma Center, Snakebite Care & Maternity Hospital",
    locationSlug: "ghoti",
    businessType: "healthcare",
    establishedYear: 1982,
    description: `Rural Hospital Ghoti (ग्रामीण रुग्णालय घोटी) is the primary government 24/7 public health and emergency trauma institution serving Ghoti Budruk and the surrounding 60+ rural villages in Igatpuri taluka. Situated centrally adjacent to the Ghoti MSRTC Bus Stand in Sambhaji Nagar, it represents the critical first responder for medical emergencies, agricultural injuries, and highway traffic incidents.

The hospital operates an around-the-clock Emergency Casualty department equipped with vital life-support monitors, oxygen beds, and continuous stock of emergency anti-snake venom (ASV) and anti-rabies serums (ARS), which is vital for rural farmers and Sahyadri mountain trekkers visiting Kalsubai and Bhandardara. It provides government-backed maternal labor facilities, safe delivery rooms, newborn child care, and routine immunization.

All treatments, generic pharmaceuticals, and essential diagnostics are provided free of cost or at highly subsidized rates under the Mahatma Jyotirao Phule Jan Arogya Yojana (MJPJAY) and Ayushman Bharat PM-JAY schemes. The hospital maintains direct linkage with the 108 Emergency Medical Ambulance Network for rapid inter-facility transfers to Nashik District Civil Hospital for advanced tertiary procedures.`,
    contact: {
      phone: "+912553220450",
      alternatePhone: "108",
      whatsapp: "912553220450",
      email: "",
      website: "https://maps.google.com/?q=19.7230,73.6655",
      preferredMethod: "phone"
    },
    socialLinks: {
      instagram: "",
      facebook: "",
      youtube: "",
      linkedin: "",
      x: "",
      tiktok: "",
      other: [
        {
          platform: "Google Maps",
          url: "https://maps.google.com/?q=19.7230,73.6655"
        }
      ]
    },
    address: {
      line1: "Near Ghoti Bus Stand, Sambhaji Nagar",
      line2: "Ghoti Central Approach Road",
      area: "Sambhaji Nagar",
      city: "Ghoti",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422402",
      formatted: "Near Ghoti Bus Stand, Sambhaji Nagar, Ghoti Budruk, Taluka Igatpuri, Nashik District 422402"
    },
    coordinates: {
      latitude: 19.7230,
      longitude: 73.6655
    },
    serviceAreas: [
      "Ghoti",
      "Ghoti Budruk",
      "Bhandardara Road",
      "Kalsubai Trek Route",
      "Khambale",
      "NH-160 Corridor"
    ],
    openingHours: HOURS_24_7("Emergency casualty, acute trauma, and maternity delivery wards are open 24 hours daily with round-the-clock resident medical officers (RMO). General OPD functions from 8:00 AM to 1:00 PM."),
    services: [
      "24/7 Emergency Casualty & Trauma Stabilization",
      "Anti-Snake Venom (ASV) & Anti-Rabies Treatment",
      "Maternity Labor Room & Institutional Deliveries",
      "Outpatient Consultation (OPD) & In-Patient Ward",
      "Government Free Medicine Dispensary",
      "Routine Childhood Immunization",
      "108 Emergency Ambulance Coordination"
    ],
    amenities: [
      "24/7 Emergency Casualty Desk",
      "Oxygen Supply Beds",
      "Ambulance Parking Bay",
      "Cashless Government Schemes (MJPJAY / PM-JAY)",
      "Wheelchair Accessible Ramp",
      "Adjacent to Ghoti Central Bus Stand"
    ],
    paymentMethods: [
      "Free / Government Scheme",
      "Cash",
      "UPI"
    ],
    languages: ["Marathi", "Hindi", "English"],
    priceRange: "budget",
    internalNotes: "Government Rural Hospital in Ghoti Budruk. Critical public emergency hub. Anti-snake venom and emergency casualty available 24/7. Admin photos pending.",
    seo: {
      title: "Rural Hospital Ghoti | 24/7 Emergency, Casualty & Trauma Care",
      description: "24-hour government Rural Hospital in Ghoti near Bus Stand. Emergency casualty, snakebite anti-venom, maternity delivery and free MJPJAY healthcare.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/rural-hospital-ghoti",
      noIndex: false
    }
  },
  {
    name: "Rural Hospital Igatpuri (ग्रामीण रुग्णालय इगतपुरी)",
    slug: "rural-hospital-rh-igatpuri",
    tagline: "24/7 Public Emergency Healthcare, Maternal Care & Highway Casualty",
    locationSlug: "igatpuri",
    businessType: "healthcare",
    establishedYear: 1980,
    description: `Rural Hospital Igatpuri (ग्रामीण रुग्णालय इगतपुरी) is the premier state-administered public healthcare hospital serving Igatpuri hill station, the Kasara Ghat descent corridor, and southern Nashik district. Conveniently located in Dhammagiri Colony near the central railway station precinct, it acts as the primary government emergency intake center for residents and hill-station holidaymakers.

The facility maintains round-the-clock emergency casualty services managed by resident government medical doctors. It specializes in emergency medical stabilization, acute trauma treatment, obstetrics, and maternal child health. The emergency ward maintains active stocks of life-saving snakebite anti-venom, burn care dressings, and fever management drugs.

Under government initiatives including PM-JAY and MJPJAY, in-patient care, normal and assisted deliveries, and prescription pharmaceuticals are provided transparently at zero cost. For major surgical trauma resulting from highway collisions along NH-160 or the Mumbai-Agra highway, Rural Hospital Igatpuri coordinates rapid emergency ambulance transfers to Nashik Civil Hospital.`,
    contact: {
      phone: "+912553244030",
      alternatePhone: "108",
      whatsapp: "912553244030",
      email: "",
      website: "https://maps.google.com/?q=19.6958,73.5592",
      preferredMethod: "phone"
    },
    socialLinks: {
      instagram: "",
      facebook: "",
      youtube: "",
      linkedin: "",
      x: "",
      tiktok: "",
      other: [
        {
          platform: "Google Maps",
          url: "https://maps.google.com/?q=19.6958,73.5592"
        }
      ]
    },
    address: {
      line1: "Dhammagiri Colony, Station Approach",
      line2: "Opposite Igatpuri Railway Station Area",
      area: "Dhammagiri Colony",
      city: "Igatpuri",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422403",
      formatted: "Dhammagiri Colony, Near Railway Station Area, Igatpuri Town, Nashik District 422403"
    },
    coordinates: {
      latitude: 19.6958,
      longitude: 73.5592
    },
    serviceAreas: [
      "Igatpuri Town",
      "Kasara Ghat Corridor",
      "Dhammagiri",
      "Bhavali Dam Belt",
      "Camel Valley",
      "NH-160"
    ],
    openingHours: HOURS_24_7("Emergency casualty & delivery ward operate 24 hours daily. Outpatient department (OPD) open Monday to Saturday from 8:30 AM to 1:30 PM."),
    services: [
      "24/7 Emergency Casualty & Trauma Ward",
      "Obstetrics & Institutional Deliveries",
      "Emergency Anti-Snake Venom Treatment",
      "General Medical In-Patient Ward",
      "Government Free Pharmacy",
      "Public Health Vaccination Programs",
      "108 Ambulance Dispatch"
    ],
    amenities: [
      "Round-the-Clock Emergency Reception",
      "Oxygen Beds & In-Patient Ward",
      "Ambulance Bay",
      "Free Government Healthcare Schemes",
      "Central Igatpuri Location"
    ],
    paymentMethods: [
      "Free / Government Scheme",
      "Cash",
      "UPI"
    ],
    languages: ["Marathi", "Hindi", "English"],
    priceRange: "budget",
    internalNotes: "Government Rural Hospital in central Igatpuri near Railway Station. Primary public hospital in taluka headquarters. Admin photos pending.",
    seo: {
      title: "Rural Hospital Igatpuri | 24/7 Casualty & Government Healthcare",
      description: "24-hour government Rural Hospital in Dhammagiri Colony, Igatpuri. Emergency casualty, maternity care, snakebite anti-venom and free PM-JAY schemes.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/rural-hospital-rh-igatpuri",
      noIndex: false
    }
  },
  {
    name: "SMBT Super Speciality Hospital & Medical College",
    slug: "smbt-super-speciality-hospital-igatpuri",
    tagline: "1000+ Bed Tertiary Teaching Hospital, 24/7 Cardiac ICU & Advanced Trauma Care",
    locationSlug: "igatpuri",
    businessType: "healthcare",
    establishedYear: 2012,
    description: `SMBT Super Speciality Hospital and Medical College is the premier tertiary healthcare institution and medical university campus in northern Maharashtra, situated across Nandi Hills in Dhamangaon within Igatpuri taluka. With an expansive infrastructure exceeding 1,000 beds, SMBT delivers world-class medical, surgical, and diagnostic care to over a million rural and urban patients annually.

The hospital operates an advanced Level-1 24/7 Emergency and Trauma Care Centre equipped with a dedicated Cardiac Catheterization Laboratory (Cath Lab), state-of-the-art Intensive Coronary Care Unit (ICCU), Neuro-trauma ICU, Paediatric ICU (PICU), and Neonatal ICU (NICU). A multidisciplinary surgical team comprising neurosurgeons, orthopedic spine surgeons, cardiologists, and oncologists provides round-the-clock emergency interventions.

SMBT houses an NABH-accredited 24/7 Blood Bank with component separation, advanced 1.5 Tesla MRI, 128-slice CT scan, digital subtraction angiography, and modern hemodialysis units. The institution participates in national cashless health programs including Ayushman Bharat PM-JAY and Mahatma Jyotirao Phule Jan Arogya Yojana (MJPJAY), alongside all major private Mediclaim TPA health insurance networks.`,
    contact: {
      phone: "+917720036036",
      alternatePhone: "+912553282300",
      whatsapp: "917720036036",
      email: "hospital@smbt.edu.in",
      website: "https://smbt.edu.in",
      preferredMethod: "phone"
    },
    socialLinks: {
      instagram: "https://instagram.com/smbt_hospital",
      facebook: "https://facebook.com/smbthospital",
      youtube: "",
      linkedin: "",
      x: "",
      tiktok: "",
      other: [
        {
          platform: "Google Maps",
          url: "https://maps.google.com/?q=19.7125,73.6180"
        }
      ]
    },
    address: {
      line1: "SMBT Educational Campus, Nandi Hills",
      line2: "Dhamangaon, Ghoti–Igatpuri Corridor",
      area: "Dhamangaon",
      city: "Igatpuri",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422403",
      formatted: "SMBT Hospital & Medical College, Nandi Hills, Dhamangaon, Igatpuri Taluka, Nashik 422403"
    },
    coordinates: {
      latitude: 19.7125,
      longitude: 73.6180
    },
    serviceAreas: [
      "Igatpuri",
      "Ghoti",
      "Nashik District",
      "Kasara",
      "Shahapur",
      "Sinnar",
      "Ahmednagar Border"
    ],
    openingHours: HOURS_24_7("24/7 Level-1 Emergency & Trauma Care, Cardiac Cath Lab, ICU, Blood Bank, and Emergency Pharmacy open 24 hours every day. Multispecialty OPD open Monday to Saturday 9:00 AM to 5:00 PM."),
    services: [
      "24/7 Level-1 Emergency & Trauma Centre",
      "Cardiac Cath Lab & Angioplasty / Angiography",
      "Intensive Care Units (ICU, ICCU, PICU, NICU)",
      "Advanced Neuro & Orthopaedic Joint Surgery",
      "NABH Accredited 24/7 Blood Bank & Components",
      "1.5 Tesla MRI & 128-Slice CT Scan Center",
      "Kidney Dialysis Center & Nephrology",
      "Laparoscopic & General Surgery",
      "Comprehensive Oncology & Chemotherapy",
      "24-Hour In-House Emergency Pharmacy"
    ],
    amenities: [
      "1,000+ Bed Super-Speciality Campus",
      "24/7 Blood Bank & Component Lab",
      "Cashless TPA Mediclaim & MJPJAY / PM-JAY",
      "Critical Care Ambulance Fleet with Ventilators",
      "Modern Cafeteria & In-Campus Accommodation",
      "Expansive Visitor Parking",
      "Wheelchair & Stretcher Lifts"
    ],
    paymentMethods: [
      "Cashless TPA Mediclaim Insurance",
      "PM-JAY / MJPJAY Schemes",
      "Credit Card",
      "Debit Card",
      "UPI",
      "Google Pay",
      "PhonePe",
      "Cash"
    ],
    languages: ["Marathi", "Hindi", "English"],
    priceRange: "moderate",
    internalNotes: "Massive 1,000-bed tertiary care teaching hospital at Dhamangaon, Igatpuri. Features Cath Lab, MRI, 24/7 Blood Bank, Dialysis. Crucial emergency hospital.",
    seo: {
      title: "SMBT Hospital & Medical College | 24/7 Super Speciality Igatpuri",
      description: "1000+ bed SMBT Super Speciality Hospital at Dhamangaon, Igatpuri. 24/7 cardiac ICU, trauma emergency, MRI/CT scan, blood bank, dialysis & cashless MJPJAY.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/smbt-super-speciality-hospital-igatpuri",
      noIndex: false
    }
  },
  {
    name: "Matoshri Hospital (मातोश्री हॉस्पिटल)",
    slug: "matoshri-hospital-ghoti",
    tagline: "24/7 Multi-Speciality Trauma, Critical Care ICU & Advanced Laparoscopy",
    locationSlug: "ghoti",
    businessType: "healthcare",
    establishedYear: 2016,
    description: `Matoshri Hospital (मातोश्री हॉस्पिटल) is a leading private multi-speciality healthcare and critical care hospital located in Ghoti Budruk, Igatpuri taluka. Designed to bridge the gap between rural clinics and distant city hospitals, Matoshri provides advanced intensive care, surgical excellence, and rapid trauma management for patients across Nashik district.

The hospital operates a fully-equipped 24-hour Emergency Department and state-of-the-art Intensive Care Unit (ICU) supported by multi-parameter cardiac monitors, high-end ventilators, defibrillators, and central medical pipeline gas systems. Key medical disciplines include general and laparoscopic surgery, acute orthopedic trauma, accident bone fracture fixations, obstetrics, high-risk maternity delivery, and neonatal pediatric care.

Matoshri Hospital is empanelled under the Maharashtra Government's Mahatma Jyotirao Phule Jan Arogya Yojana (MJPJAY) and Ayushman Bharat PM-JAY, facilitating completely cashless treatments for eligible families. With an in-house digital X-ray, automated pathology laboratory, 24/7 medical store, and advanced life-support ambulance, the center ensures prompt, life-saving care without dangerous delays.`,
    contact: {
      phone: "+919607191611",
      alternatePhone: "+919607191612",
      whatsapp: "919607191611",
      email: "matoshrihospitalghoti@gmail.com",
      website: "https://matoshrihospitalghoti.com",
      preferredMethod: "phone"
    },
    socialLinks: {
      instagram: "",
      facebook: "https://facebook.com/matoshrihospitalghoti",
      youtube: "",
      linkedin: "",
      x: "",
      tiktok: "",
      other: [
        {
          platform: "Google Maps",
          url: "https://maps.google.com/?q=19.7210,73.6610"
        }
      ]
    },
    address: {
      line1: "Near Old Agra Road, Ghoti Central",
      line2: "Opposite Grampanchayat Complex",
      area: "Ghoti Central",
      city: "Ghoti",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422402",
      formatted: "Near Old Agra Road, Ghoti Budruk, Taluka Igatpuri, Nashik District 422402"
    },
    coordinates: {
      latitude: 19.7210,
      longitude: 73.6610
    },
    serviceAreas: [
      "Ghoti",
      "Igatpuri",
      "Bhandardara",
      "Khambale",
      "Sinnar Highway",
      "NH-160 Highway Corridor"
    ],
    openingHours: HOURS_24_7("24 hours Emergency, Trauma Casualty, ICU, and Pharmacy open 24/7. Outpatient OPD consultations daily from 9:30 AM to 2:00 PM and 5:00 PM to 8:30 PM."),
    services: [
      "24/7 Emergency Casualty & Trauma Care",
      "Intensive Care Unit (ICU) with Ventilators",
      "Advanced Laparoscopic & General Surgery",
      "Accident & Orthopaedic Fracture Surgery",
      "Maternity Labor Room & Caesarean Delivery",
      "Paediatric & Neonatal In-Patient Care",
      "Digital X-Ray & Computerized Pathology Lab",
      "24-Hour Emergency Medical Store"
    ],
    amenities: [
      "24/7 ICU & Monitoring",
      "MJPJAY & PM-JAY Cashless Facility",
      "Private & Semi-Private AC Rooms",
      "Emergency Ambulance on Call",
      "Automated Pathology & Digital X-Ray",
      "Wheelchair Accessible"
    ],
    paymentMethods: [
      "Cashless MJPJAY / PM-JAY Schemes",
      "Cash",
      "UPI",
      "Google Pay",
      "PhonePe",
      "Debit / Credit Cards",
      "Private Mediclaim TPA"
    ],
    languages: ["Marathi", "Hindi", "English"],
    priceRange: "moderate",
    internalNotes: "Premier private multi-specialty hospital in Ghoti. Empanelled with MJPJAY/PM-JAY cashless schemes. 24/7 ICU and trauma care. Admin photos pending.",
    seo: {
      title: "Matoshri Hospital Ghoti | 24/7 Multi-Speciality ICU & Trauma Care",
      description: "24-hour multi-speciality Matoshri Hospital in Ghoti. Emergency ICU, accident trauma surgery, maternity, digital X-ray and cashless MJPJAY schemes.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/matoshri-hospital-ghoti",
      noIndex: false
    }
  },
  {
    name: "Patil Hospital Accident, ICU & Orthopedic Centre",
    slug: "patil-hospital-accident-icu-ghoti",
    tagline: "24/7 Highway Accident Trauma, Orthopedic Bone Surgery & Critical Care ICU",
    locationSlug: "ghoti",
    businessType: "healthcare",
    establishedYear: 2014,
    description: `Patil Hospital Accident, ICU and Orthopedic Centre is a specialized surgical and trauma hospital situated in Shree Ram Wadi along the Old Agra Road corridor in Ghoti, directly in front of the Durgude Rice Mill. Founded by experienced orthopedic surgeons, the center specializes in complex bone trauma, joint reconstructions, and critical highway accident rescues.

Strategically positioned within minutes of the NH-160 highway bypass and the winding Kasara mountain pass, the hospital acts as a key trauma triage center for high-velocity vehicular collisions, severe fractures, polytrauma, and spinal injuries. The surgical facility features laminar-airflow modular operation theaters, image-intensifier C-Arm fluoroscopy for precision bone pinning, and an intensive care unit (ICU).

Beyond orthopedic trauma, Patil Hospital delivers round-the-clock emergency medical stabilization, sports injury management, arthroscopic joint interventions, and general surgical procedures. Supported by an on-site digital X-Ray unit, trauma laboratory testing, emergency plaster room, and 24-hour emergency casualty desk, it is a vital life-saving stop for motorists across the Mumbai–Nashik corridor.`,
    contact: {
      phone: "+919822765410",
      alternatePhone: "+912553221190",
      whatsapp: "919822765410",
      email: "",
      website: "https://maps.google.com/?q=19.7222,73.6598",
      preferredMethod: "phone"
    },
    socialLinks: {
      instagram: "",
      facebook: "",
      youtube: "",
      linkedin: "",
      x: "",
      tiktok: "",
      other: [
        {
          platform: "Google Maps",
          url: "https://maps.google.com/?q=19.7222,73.6598"
        }
      ]
    },
    address: {
      line1: "Near Agra Road, Shree Ram Wadi",
      line2: "In front of Durgude Rice Mill",
      area: "Shree Ram Wadi",
      city: "Ghoti",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422402",
      formatted: "Shree Ram Wadi, Near Agra Road, In Front of Durgude Rice Mill, Ghoti Budruk 422402"
    },
    coordinates: {
      latitude: 19.7222,
      longitude: 73.6598
    },
    serviceAreas: [
      "Ghoti",
      "Igatpuri",
      "Kasara Ghat Corridor",
      "NH-160 Highway",
      "Bhandardara Road"
    ],
    openingHours: HOURS_24_7("24/7 Emergency Accident Casualty, Fracture Trauma, and ICU available round the clock. Orthopedic OPD consultations Monday to Saturday 10:00 AM to 2:00 PM and 6:00 PM to 8:30 PM."),
    services: [
      "24/7 Highway Accident & Polytrauma Care",
      "Orthopedic Fracture Surgery & Joint Plating",
      "C-Arm Guided Minimally Invasive Bone Surgeries",
      "Intensive Care Unit (ICU) & Critical Monitoring",
      "Arthroscopic Knee & Shoulder Interventions",
      "High-Resolution Digital X-Ray & Plaster Room",
      "Emergency Wound Debridement & Suturing"
    ],
    amenities: [
      "Accident Casualty & Trauma Bays",
      "Modular Operation Theater",
      "Digital X-Ray Center",
      "Emergency ICU Beds",
      "Cashless Star Health & Mediclaim Insurance",
      "Easy Highway Approach"
    ],
    paymentMethods: [
      "Cash",
      "UPI",
      "Google Pay",
      "PhonePe",
      "Debit / Credit Cards",
      "Mediclaim Insurance (Star Health, etc.)"
    ],
    languages: ["Marathi", "Hindi", "English"],
    priceRange: "moderate",
    internalNotes: "Orthopedic & highway accident trauma hospital in Ghoti. Near Agra Road. Excellent reputation for fracture and joint surgeries. Admin photos pending.",
    seo: {
      title: "Patil Hospital Accident & Orthopedic Centre | 24/7 ICU Ghoti",
      description: "24-hour accident and orthopedic trauma hospital in Shree Ram Wadi, Ghoti. Specialized bone fracture surgery, critical ICU, C-arm X-ray & highway casualty care.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/patil-hospital-accident-icu-ghoti",
      noIndex: false
    }
  },
  {
    name: "Ganapati Hospital (गणपती हॉस्पिटल)",
    slug: "ganapati-hospital-ghoti",
    tagline: "Trusted Family Healthcare, General Surgery & Maternity Care in Ghoti",
    locationSlug: "ghoti",
    businessType: "healthcare",
    establishedYear: 2008,
    description: `Ganapati Hospital (गणपती हॉस्पिटल) is a well-established community hospital located on Station Road near Ramdev Baba Temple in Ghoti Budruk. For over fifteen years, Ganapati Hospital has provided accessible, compassionate family medicine, general surgeries, and maternal healthcare to the people of Igatpuri taluka.

The hospital features clean in-patient wards, well-ventilated private patient rooms, a sterile operation theater, and an emergency observation unit. Core healthcare services include normal and assisted maternal deliveries, laparoscopic abdominal surgeries, appendix and hernia repairs, treatment of severe tropical fevers (dengue, malaria, typhoid), and chronic illness management.

Positioned on the main commercial route connecting central Ghoti with the railway station, Ganapati Hospital ensures immediate medical attention for walk-in patients and emergency cases. The hospital staff prides itself on transparent billing, attentive nursing care, and prompt emergency triage.`,
    contact: {
      phone: "+919422254300",
      alternatePhone: "+912553220810",
      whatsapp: "919422254300",
      email: "",
      website: "https://maps.google.com/?q=19.7245,73.6670",
      preferredMethod: "phone"
    },
    socialLinks: {
      instagram: "",
      facebook: "",
      youtube: "",
      linkedin: "",
      x: "",
      tiktok: "",
      other: [
        {
          platform: "Google Maps",
          url: "https://maps.google.com/?q=19.7245,73.6670"
        }
      ]
    },
    address: {
      line1: "Station Road, Near Ramdev Baba Temple",
      line2: "Ghoti Budruk Central",
      area: "Station Road",
      city: "Ghoti",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422402",
      formatted: "Station Road, Near Ramdev Baba Temple, Ghoti Budruk, Taluka Igatpuri, Nashik 422402"
    },
    coordinates: {
      latitude: 19.7245,
      longitude: 73.6670
    },
    serviceAreas: [
      "Ghoti",
      "Ghoti Budruk",
      "Station Road",
      "Takeghoti",
      "Igatpuri Rural"
    ],
    openingHours: HOURS_24_7("Emergency casualty admissions open 24/7. Regular OPD hours: 9:00 AM to 1:30 PM and 5:30 PM to 8:30 PM daily."),
    services: [
      "General Surgery & Minimally Invasive Procedures",
      "Maternity Care & Institutional Deliveries",
      "Acute Medical Emergency Stabilization",
      "In-Patient Ward & Private Rooms",
      "Paediatric Care & Childhood Vaccines",
      "Hypertension & Diabetes Management",
      "Diagnostic Blood & Urine Testing"
    ],
    amenities: [
      "24-Hour Emergency Admissions",
      "Clean In-Patient Wards",
      "Sterile Operation Theater",
      "Drinking Water & Waiting Lounge",
      "Station Road Proximity"
    ],
    paymentMethods: [
      "Cash",
      "UPI",
      "Google Pay",
      "PhonePe",
      "Debit / Credit Cards"
    ],
    languages: ["Marathi", "Hindi", "English"],
    priceRange: "budget",
    internalNotes: "Community hospital on Station Road, Ghoti near Ramdev Baba Temple. General surgery, maternity, and emergency care. Admin photos pending.",
    seo: {
      title: "Ganapati Hospital Ghoti | General Surgery & Maternity Care",
      description: "Ganapati Hospital on Station Road near Ramdev Baba Temple, Ghoti. Trusted general medicine, emergency care, maternal delivery & surgical operations.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/ganapati-hospital-ghoti",
      noIndex: false
    }
  },
  {
    name: "Jay Hari Multispeciality Hospital",
    slug: "jay-hari-multispeciality-hospital-ghoti",
    tagline: "Multi-Speciality Emergency Care & Advanced OPD on Ghoti–Sinnar Road",
    locationSlug: "ghoti",
    businessType: "healthcare",
    establishedYear: 2018,
    description: `Jay Hari Multispeciality Hospital is an integrated modern medical and surgical center located in the Bank of India Mulchand Bhoi Commercial Complex on the Ghoti–Sinnar State Highway (SH-44) in Ghoti Budruk. The center serves as a pivotal healthcare destination for commuters along the eastern highway connecting Ghoti to Sinnar and Shirdi.

The hospital houses multidisciplinary consulting clinics encompassing general medicine, cardiology consultation, orthopedics, pediatric care, and obstetrics/gynecology. It maintains a 24-hour emergency casualty desk ready to stabilize vehicular accident victims, acute medical conditions, cardiac emergencies, and respiratory distress.

With an in-house pharmacy, diagnostic test collection facility, and day-care surgical beds, Jay Hari Multispeciality Hospital provides comprehensive diagnostics and therapeutic care under one roof. The facility is praised by regional families for affordable outpatient charges and personalized care.`,
    contact: {
      phone: "+919403123480",
      alternatePhone: "+912553222340",
      whatsapp: "919403123480",
      email: "",
      website: "https://maps.google.com/?q=19.7240,73.6710",
      preferredMethod: "phone"
    },
    socialLinks: {
      instagram: "",
      facebook: "",
      youtube: "",
      linkedin: "",
      x: "",
      tiktok: "",
      other: [
        {
          platform: "Google Maps",
          url: "https://maps.google.com/?q=19.7240,73.6710"
        }
      ]
    },
    address: {
      line1: "Bank of India Mulchand Bhoi Complex",
      line2: "Ghoti–Sinnar State Highway (SH-44)",
      area: "Ghoti–Sinnar Road",
      city: "Ghoti",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422402",
      formatted: "Bank of India Mulchand Bhoi Complex, Ghoti–Sinnar Road, Ghoti Budruk, Nashik 422402"
    },
    coordinates: {
      latitude: 19.7240,
      longitude: 73.6710
    },
    serviceAreas: [
      "Ghoti",
      "Ubhade",
      "SH-44 Ghoti-Sinnar Corridor",
      "Taked Route",
      "Ghoti Budruk"
    ],
    openingHours: HOURS_24_7("Emergency triage and urgent casualty open 24/7. Specialist OPD clinics operate Monday to Saturday from 9:30 AM to 1:30 PM and 5:00 PM to 8:30 PM."),
    services: [
      "24/7 Emergency Medical Casualty",
      "Multispeciality Outpatient Clinics (OPD)",
      "General & Day-Care Surgical Procedures",
      "Pediatric Care & Child Health",
      "Gynecology & Antenatal Checkups",
      "Cardiology Consultation & ECG Testing",
      "Attached Pharmacy & Test Collection"
    ],
    amenities: [
      "24/7 Casualty Reception",
      "Modern In-Patient Beds",
      "ECG & Diagnostic Point",
      "Attached Medical Store",
      "Convenient Highway Parking"
    ],
    paymentMethods: [
      "Cash",
      "UPI",
      "Google Pay",
      "PhonePe",
      "Debit / Credit Cards"
    ],
    languages: ["Marathi", "Hindi", "English"],
    priceRange: "moderate",
    internalNotes: "Multispeciality medical center on Ghoti-Sinnar Road. Bank of India complex. Serves rural and highway population. Admin photos pending.",
    seo: {
      title: "Jay Hari Multispeciality Hospital | Ghoti Sinnar Road Nashik",
      description: "Multi-speciality medical and emergency hospital on Ghoti-Sinnar Road, Ghoti. 24/7 emergency casualty, specialist OPD, pediatric, maternity & ECG testing.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/jay-hari-multispeciality-hospital-ghoti",
      noIndex: false
    }
  },
  {
    name: "Shraddha Hospital (श्रद्धा हॉस्पिटल)",
    slug: "shraddha-hospital-ghoti",
    tagline: "Compassionate Family Healthcare, Maternity & Pediatric Clinic",
    locationSlug: "ghoti",
    businessType: "healthcare",
    establishedYear: 2010,
    description: `Shraddha Hospital (श्रद्धा हॉस्पिटल) is an established private family health and maternity hospital situated in the heart of Ghoti near the Jain Mandir precinct. Serving generations of local families, the hospital is known for reliable general medicine, maternal deliveries, and pediatric clinical care.

The hospital offers outpatient consultations, inpatient recovery beds, safe maternity delivery facilities, and minor surgical care. Patients benefit from experienced physicians specializing in seasonal infectious diseases, respiratory illnesses, gastrointestinal disorders, and preventive health screenings.

Its central bazaar location makes it convenient for rural families arriving on foot or by local auto-rickshaws from surrounding settlements. The hospital maintains prompt medical dispensing, nebulization, emergency intravenous fluid administration, and gentle pediatric vaccinations.`,
    contact: {
      phone: "+919822998810",
      alternatePhone: "+912553220560",
      whatsapp: "919822998810",
      email: "",
      website: "https://maps.google.com/?q=19.7215,73.6645",
      preferredMethod: "phone"
    },
    socialLinks: {
      instagram: "",
      facebook: "",
      youtube: "",
      linkedin: "",
      x: "",
      tiktok: "",
      other: [
        {
          platform: "Google Maps",
          url: "https://maps.google.com/?q=19.7215,73.6645"
        }
      ]
    },
    address: {
      line1: "Near Jain Mandir, Central Bazaar",
      line2: "Ghoti Budruk Old Town",
      area: "Jain Mandir Area",
      city: "Ghoti",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422402",
      formatted: "Near Jain Mandir, Central Bazaar, Ghoti Budruk, Taluka Igatpuri, Nashik 422402"
    },
    coordinates: {
      latitude: 19.7215,
      longitude: 73.6645
    },
    serviceAreas: [
      "Ghoti Central",
      "Ghoti Budruk",
      "Jain Mandir Area",
      "Igatpuri Rural"
    ],
    openingHours: HOURS_WEEKDAY("08:00", "22:00", "09:00", "14:00", "Open daily with extended evening hours. Emergency maternal and pediatric cases handled on call."),
    services: [
      "Family Medicine Consultation",
      "Maternity Checkups & Deliveries",
      "Pediatric Care & Immunization",
      "Inpatient Medical Recovery Ward",
      "Nebulization & IV Therapy",
      "Preventive Health Checkups"
    ],
    amenities: [
      "Clean Patient Rooms",
      "Airy Consultation Chambers",
      "Waiting Lounge",
      "Central Market Proximity",
      "Digital Payment Accepted"
    ],
    paymentMethods: [
      "Cash",
      "UPI",
      "Google Pay",
      "PhonePe"
    ],
    languages: ["Marathi", "Hindi", "English"],
    priceRange: "budget",
    internalNotes: "Family and maternity hospital near Jain Mandir in Ghoti. Known for trusted doctor consultations and child care. Admin photos pending.",
    seo: {
      title: "Shraddha Hospital Ghoti | Family Medicine & Maternity Clinic",
      description: "Shraddha Hospital near Jain Mandir, Ghoti. Trusted family medicine consultation, maternal delivery, pediatric healthcare and preventive checkups.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/shraddha-hospital-ghoti",
      noIndex: false
    }
  },
  {
    name: "Sushant Dudhsagre Central Railway Hospital (Igatpuri)",
    slug: "sushant-dudhsagre-railway-hospital-igatpuri",
    tagline: "Railway Health Infrastructure, Passenger Emergency First-Aid & Public Casualty",
    locationSlug: "igatpuri",
    businessType: "healthcare",
    establishedYear: 1965,
    description: `Sushant Dudhsagre Central Railway Sub-Divisional Hospital is a historic medical institution administered by the Central Railway (CR) Bhusawal / Mumbai division, located in the Railway Colony of Igatpuri hill station. Because Igatpuri is a mandatory railway operational hub where locomotives change power systems and engines detach before ascending or descending the Thul Ghat (Kasara Ghat), this hospital has historically played a critical emergency triage role.

The hospital operates an emergency first-aid station and casualty ward prepared to treat railway passenger emergencies, en-route train accidents, and cardiac incidents on long-distance express trains. It is staffed by Railway Medical Officers (RMO) and qualified nursing personnel skilled in acute trauma, burn stabilization, and shock resuscitation.

While primarily serving Central Railway employees, pensioners, and their dependents, the hospital cooperates closely with local civil administration and the 108 Emergency Service to render humanitarian emergency stabilization to interstate passengers and highway travelers involved in transit mishaps.`,
    contact: {
      phone: "+912553244015",
      alternatePhone: "139",
      whatsapp: "",
      email: "",
      website: "https://maps.google.com/?q=19.6980,73.5605",
      preferredMethod: "phone"
    },
    socialLinks: {
      instagram: "",
      facebook: "",
      youtube: "",
      linkedin: "",
      x: "",
      tiktok: "",
      other: [
        {
          platform: "Google Maps",
          url: "https://maps.google.com/?q=19.6980,73.5605"
        }
      ]
    },
    address: {
      line1: "Railway Colony, Station Approach",
      line2: "Near Central Railway Yard",
      area: "Railway Colony",
      city: "Igatpuri",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422403",
      formatted: "Railway Colony, Station Approach Road, Igatpuri Town, Nashik District 422403"
    },
    coordinates: {
      latitude: 19.6980,
      longitude: 73.5605
    },
    serviceAreas: [
      "Igatpuri Railway Station",
      "Railway Colony",
      "Thul Ghat / Kasara Corridor",
      "Central Igatpuri"
    ],
    openingHours: HOURS_24_7("Emergency passenger first-aid and casualty unit open 24 hours daily. General railway OPD functions during routine working hours."),
    services: [
      "24/7 Railway Passenger Emergency Care",
      "Acute Trauma & Shock Stabilization",
      "First Aid Station & Disaster Triage",
      "Inpatient Medical Wards",
      "Railway Medical Officer Consultations",
      "Emergency Stretcher & Transfer Assistance"
    ],
    amenities: [
      "24-Hour Casualty Unit",
      "Direct Platform & Track Approach",
      "Emergency Ambulance Bay",
      "Shaded Historic Colonial Campus",
      "Oxygen Beds"
    ],
    paymentMethods: [
      "Railway Healthcare Card",
      "Emergency Humanitarian Service",
      "Cash"
    ],
    languages: ["Marathi", "Hindi", "English"],
    priceRange: "budget",
    internalNotes: "Central Railway sub-divisional hospital in Igatpuri. Crucial emergency post for rail travelers traversing Kasara Ghat. Admin photos pending.",
    seo: {
      title: "Central Railway Hospital Igatpuri | 24/7 Passenger Emergency",
      description: "Sushant Dudhsagre Central Railway Hospital in Railway Colony, Igatpuri. 24-hour emergency casualty, first aid triage and transit medical assistance.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/sushant-dudhsagre-railway-hospital-igatpuri",
      noIndex: false
    }
  },
  {
    name: "Sanjeevani Hospital (संजीवनी हॉस्पिटल)",
    slug: "sanjeevani-hospital-talegaon-igatpuri",
    tagline: "Highway Maternity, Surgical Care & 24/7 Emergency Beds at Talegaon",
    locationSlug: "igatpuri",
    businessType: "healthcare",
    establishedYear: 2015,
    description: `Sanjeevani Hospital (संजीवनी हॉस्पिटल) is a dedicated general medicine, maternity, and surgical care center situated along the old highway corridor at Talegaon near Igatpuri. Serving the thriving residential, agro-tourism, and commercial belt between Igatpuri and Ghoti, the hospital provides vital inpatient and outpatient clinical services.

The hospital is widely recognized for its maternity wing, offering clean private labor suites, experienced gynecological care, normal delivery facilitation, and post-partum care. Additionally, the medical team manages acute emergencies including gastroenteritis, high-grade fevers, accidental trauma, and minor orthopedic fractures.

Motorists staying at the numerous nearby farmstays, lake villas, and resorts around Talegaon lake rely on Sanjeevani Hospital for urgent medical consultations and emergency prescriptions. Amenities include 24-hour doctor availability, emergency observation beds, digital pathology test partnerships, and cashless health insurance support.`,
    contact: {
      phone: "+919822456790",
      alternatePhone: "+912553244880",
      whatsapp: "919822456790",
      email: "",
      website: "https://maps.google.com/?q=19.7065,73.5820",
      preferredMethod: "phone"
    },
    socialLinks: {
      instagram: "",
      facebook: "",
      youtube: "",
      linkedin: "",
      x: "",
      tiktok: "",
      other: [
        {
          platform: "Google Maps",
          url: "https://maps.google.com/?q=19.7065,73.5820"
        }
      ]
    },
    address: {
      line1: "Old Mumbai-Agra Highway Corridor",
      line2: "Talegaon Budruk Approach",
      area: "Talegaon",
      city: "Igatpuri",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422403",
      formatted: "Old Mumbai-Agra Highway Corridor, Talegaon Budruk, Igatpuri Taluka, Nashik 422403"
    },
    coordinates: {
      latitude: 19.7065,
      longitude: 73.5820
    },
    serviceAreas: [
      "Talegaon",
      "Igatpuri",
      "Bortembhe",
      "NH-160 Highway Belt",
      "Talegaon Lake Zone"
    ],
    openingHours: HOURS_24_7("Emergency admissions, labor room, and acute triage open 24/7. Outpatient clinics: 9:00 AM to 1:30 PM and 5:30 PM to 8:30 PM."),
    services: [
      "Maternity Labor Room & Gynecological Surgeries",
      "24-Hour Emergency Medical Admissions",
      "General Abdominal & Minor Surgeries",
      "Pediatric Care & Baby Immunizations",
      "Acute Highway Accident First Aid",
      "Inpatient Medical Recovery Ward"
    ],
    amenities: [
      "24/7 Emergency Admissions",
      "Private Maternity Rooms",
      "Oxygen Concentrators & Monitoring",
      "Spacious Parking",
      "Near Talegaon Resort Belt"
    ],
    paymentMethods: [
      "Cash",
      "UPI",
      "Google Pay",
      "PhonePe",
      "Mediclaim Insurance"
    ],
    languages: ["Marathi", "Hindi", "English"],
    priceRange: "moderate",
    internalNotes: "General and maternity hospital at Talegaon near Igatpuri. Crucial medical post for resort guests and locals along NH-160. Admin photos pending.",
    seo: {
      title: "Sanjeevani Hospital Talegaon | Maternity & 24/7 Care Igatpuri",
      description: "Sanjeevani Hospital on Old Agra Road, Talegaon near Igatpuri. 24-hour emergency admissions, maternity labor delivery, general surgery and pediatric care.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/sanjeevani-hospital-talegaon-igatpuri",
      noIndex: false
    }
  },
  {
    name: "Wadivarhe Multi Speciality Hospital",
    slug: "wadivarhe-multi-speciality-hospital-igatpuri",
    tagline: "24/7 Highway Emergency, Trauma Stabilization & Industrial Care on NH-160",
    locationSlug: "igatpuri",
    businessType: "healthcare",
    establishedYear: 2017,
    description: `Wadivarhe Multi Speciality Hospital is an advanced highway trauma and industrial emergency medical center situated on the Mumbai–Nashik National Highway (NH-160) near Wadivarhe Phata in Igatpuri taluka. Positioned strategically between Gonde MIDC and Nashik city, it serves heavy logistics corridors, factory workforces, and long-distance intercity travelers.

The hospital is engineered for rapid emergency triage, handling industrial crush injuries, chemical burns, fractures, and severe highway collision casualties. It features an emergency ICU equipped with mechanical ventilation, cardiac defibrillators, automated multiparameter monitors, and round-the-clock emergency medical officers.

In addition to critical trauma care, Wadivarhe Multi Speciality Hospital offers daily multi-specialty OPD services in internal medicine, orthopedic bone surgery, obstetrics, and pediatrics. An on-site diagnostic center, digital X-Ray unit, automated lab, and 24-hour pharmacy ensure comprehensive emergency capability without losing precious golden-hour time.`,
    contact: {
      phone: "+919822119933",
      alternatePhone: "+912553255100",
      whatsapp: "919822119933",
      email: "",
      website: "https://maps.google.com/?q=19.7640,73.7280",
      preferredMethod: "phone"
    },
    socialLinks: {
      instagram: "",
      facebook: "",
      youtube: "",
      linkedin: "",
      x: "",
      tiktok: "",
      other: [
        {
          platform: "Google Maps",
          url: "https://maps.google.com/?q=19.7640,73.7280"
        }
      ]
    },
    address: {
      line1: "NH-160 Mumbai–Nashik Highway, Wadivarhe Phata",
      line2: "Near Gonde MIDC Industrial Area",
      area: "Wadivarhe",
      city: "Igatpuri",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422403",
      formatted: "NH-160 Mumbai–Nashik Highway, Wadivarhe Phata, Igatpuri Taluka, Nashik 422403"
    },
    coordinates: {
      latitude: 19.7640,
      longitude: 73.7280
    },
    serviceAreas: [
      "Wadivarhe",
      "Gonde MIDC",
      "Igatpuri",
      "Ghoti",
      "NH-160 Highway Corridor",
      "Nashik Approach"
    ],
    openingHours: HOURS_24_7("24/7 Highway Emergency Casualty, Intensive Care Unit (ICU), and Pharmacy open continuously. Specialist OPD clinics: 10:00 AM to 2:00 PM and 5:00 PM to 8:30 PM."),
    services: [
      "24/7 Highway Trauma & Collision Stabilization",
      "Industrial Accident & Burn Care Management",
      "Intensive Care Unit (ICU) with Ventilators",
      "Orthopedic Bone Plating & Joint Reconstruction",
      "General Surgery & Laparoscopic Interventions",
      "Digital X-Ray, ECG & Automated Pathology Lab",
      "24-Hour Emergency Medical Store"
    ],
    amenities: [
      "24/7 Trauma Casualty Entrance",
      "Emergency ICU Beds",
      "Industrial Mediclaim & Cashless TPA",
      "Direct Highway Apron for Ambulances",
      "Automated Pathology & Digital X-Ray",
      "Spacious Parking"
    ],
    paymentMethods: [
      "Cashless TPA Mediclaim Insurance",
      "Cash",
      "UPI",
      "Google Pay",
      "PhonePe",
      "Credit / Debit Cards"
    ],
    languages: ["Marathi", "Hindi", "English"],
    priceRange: "moderate",
    internalNotes: "Highway multi-specialty hospital near Wadivarhe Phata and Gonde MIDC on NH-160. Excellent emergency trauma unit. Admin photos pending.",
    seo: {
      title: "Wadivarhe Multi Speciality Hospital | 24/7 Trauma Care NH-160",
      description: "24-hour multi-speciality hospital on Mumbai-Nashik Highway near Wadivarhe Phata, Igatpuri. Emergency trauma, ICU, industrial surgery and digital X-ray.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/wadivarhe-multi-speciality-hospital-igatpuri",
      noIndex: false
    }
  },
  {
    name: "Ghoti Vision Center (Tulsi Eye Hospital Network)",
    slug: "ghoti-vision-center-tulsi-eye-hospital",
    tagline: "Advanced Ophthalmic Diagnostics, Cataract Screening & Optical Solutions",
    locationSlug: "ghoti",
    businessType: "healthcare",
    establishedYear: 2011,
    description: `Ghoti Vision Center is an advanced specialty ophthalmic care and primary eye health clinic operating under the prestigious Tulsi Eye Hospital network. Located at the Jain Dharmarth Clinic beside Janata School in Ghoti Budruk, the center provides specialized vision examinations and refractive care for residents across Igatpuri taluka.

The vision center is equipped with modern computer-assisted autorefractometers, slit-lamp biomicroscopes, and non-contact tonometers to detect cataracts, glaucoma, diabetic retinopathy, and childhood refractive errors. Patients identified with surgical cataract or complex retinal conditions receive seamless subsidized surgical coordination at the main Tulsi Eye Hospital.

The center stocks an extensive selection of certified optical spectacle frames, high-index prescription lenses, and protective eyewear for farmers, students, and highway drivers. Prompt ocular emergency first-aid (foreign body removal, corneal abrasions) is provided during daily working hours.`,
    contact: {
      phone: "+919822782244",
      alternatePhone: "+912553221400",
      whatsapp: "919822782244",
      email: "",
      website: "https://tulsieyehospital.org",
      preferredMethod: "phone"
    },
    socialLinks: {
      instagram: "",
      facebook: "",
      youtube: "",
      linkedin: "",
      x: "",
      tiktok: "",
      other: [
        {
          platform: "Google Maps",
          url: "https://maps.google.com/?q=19.7220,73.6650"
        }
      ]
    },
    address: {
      line1: "Jain Dharmarth Clinic, Beside Janata School",
      line2: "Central Market Road",
      area: "Janata School Area",
      city: "Ghoti",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422402",
      formatted: "Jain Dharmarth Clinic, Beside Janata School, Ghoti Budruk, Taluka Igatpuri, Nashik 422402"
    },
    coordinates: {
      latitude: 19.7220,
      longitude: 73.6650
    },
    serviceAreas: [
      "Ghoti",
      "Igatpuri",
      "Bhandardara",
      "Sinnar Border",
      "Ghoti Rural"
    ],
    openingHours: HOURS_WEEKDAY("09:00", "18:00", null, null, "Open Monday to Saturday from 9:00 AM to 6:00 PM. Closed on Sundays. Specialist ophthalmologist visits on scheduled days."),
    services: [
      "Computerized Eye Testing & Vision Check",
      "Cataract Screening & Surgical Referrals",
      "Glaucoma & Intraocular Pressure Testing",
      "Diabetic Retinopathy Screening",
      "Prescription Spectacles & Contact Lenses",
      "Foreign Body Removal & Ocular First Aid"
    ],
    amenities: [
      "Autorefractometer & Slit Lamp Diagnostics",
      "Optical Dispensing Counter",
      "Clean Waiting Area",
      "Jain Dharmarth Clinic Campus",
      "Subsidized Surgical Linkage"
    ],
    paymentMethods: [
      "Cash",
      "UPI",
      "Google Pay",
      "PhonePe"
    ],
    languages: ["Marathi", "Hindi", "English"],
    priceRange: "budget",
    internalNotes: "Tulsi Eye Hospital network vision center in Ghoti. Beside Janata School. Renowned for cataract screening and affordable opticals. Admin photos pending.",
    seo: {
      title: "Ghoti Vision Center | Eye Testing & Cataract Clinic Tulsi Eye Hospital",
      description: "Ghoti Vision Center beside Janata School, Ghoti. Computerized eye testing, cataract surgery screening, prescription glasses and Tulsi Eye Hospital care.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/ghoti-vision-center-tulsi-eye-hospital",
      noIndex: false
    }
  },
  {
    name: "Chintamani Clinical Laboratory & Pathology Center",
    slug: "chintamani-clinical-laboratory-ghoti",
    tagline: "Fully Automated Pathology Lab, Blood Profiling & Home Sample Collection",
    locationSlug: "ghoti",
    businessType: "healthcare",
    establishedYear: 2013,
    description: `Chintamani Clinical Laboratory is a leading computerized diagnostic pathology testing laboratory located near Shriramwadi along the Old Agra Road in Ghoti Budruk. Trusted by regional physicians and multi-speciality hospitals for over a decade, the center provides accurate, quality-controlled biochemical, hematological, and microbiological test reports.

The laboratory is equipped with state-of-the-art automated cell counters, clinical biochemistry analyzers, and hormonal chemiluminescence platforms. Routine and specialized diagnostic services include Complete Blood Counts (CBC), fasting blood sugar, HbA1c diabetic monitoring, lipid profiles, liver and renal function tests, thyroid hormones (T3/T4/TSH), and infectious disease serology (dengue, malaria, typhoid, viral hepatitis).

Recognizing the challenges faced by elderly patients and bedridden individuals in rural areas, Chintamani Clinical Laboratory offers doorstep home sample collection across Ghoti, Khairgaon, and nearby villages. Fast digital report delivery via WhatsApp and email ensures immediate clinical decision-making.`,
    contact: {
      phone: "+919423187650",
      alternatePhone: "+912553221050",
      whatsapp: "919423187650",
      email: "",
      website: "https://maps.google.com/?q=19.7218,73.6602",
      preferredMethod: "whatsapp"
    },
    socialLinks: {
      instagram: "",
      facebook: "",
      youtube: "",
      linkedin: "",
      x: "",
      tiktok: "",
      other: [
        {
          platform: "Google Maps",
          url: "https://maps.google.com/?q=19.7218,73.6602"
        }
      ]
    },
    address: {
      line1: "Near Shriramwadi, Old Agra Road",
      line2: "Behind Durgude Complex",
      area: "Shriramwadi",
      city: "Ghoti",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422402",
      formatted: "Near Shriramwadi, Old Agra Road, Ghoti Budruk, Taluka Igatpuri, Nashik 422402"
    },
    coordinates: {
      latitude: 19.7218,
      longitude: 73.6602
    },
    serviceAreas: [
      "Ghoti",
      "Shriramwadi",
      "Ghoti Budruk",
      "Khairgaon",
      "Igatpuri Rural"
    ],
    openingHours: HOURS_WEEKDAY("07:00", "21:00", "07:00", "14:00", "Open daily from 7:00 AM for early morning fasting blood samples. Home sample collection available by prior appointment on phone/WhatsApp."),
    services: [
      "Complete Blood Count (CBC) & ESR",
      "HbA1c & Fasting Blood Glucose Testing",
      "Lipid, Liver & Kidney Function Profiles",
      "Thyroid Hormone Panel (T3, T4, TSH)",
      "Dengue, Malaria & Widal Fever Serology",
      "Urine & Stool Routine Microscopic Analysis",
      "Home Blood Sample Collection"
    ],
    amenities: [
      "Fully Automated Clinical Analyzers",
      "Digital WhatsApp Test Reports",
      "Early Morning 7 AM Sample Collection",
      "Home Collection Service",
      "Clean Phlebotomy Stations"
    ],
    paymentMethods: [
      "Cash",
      "UPI",
      "Google Pay",
      "PhonePe",
      "Paytm"
    ],
    languages: ["Marathi", "Hindi", "English"],
    priceRange: "budget",
    internalNotes: "Trusted pathology laboratory near Shriramwadi in Ghoti. Fast WhatsApp report delivery, automated analyzers, home collection. Admin photos pending.",
    seo: {
      title: "Chintamani Pathology Laboratory Ghoti | Blood Tests & Home Collection",
      description: "Computerized Chintamani Clinical Laboratory in Shriramwadi, Ghoti. Automated CBC, diabetes, thyroid, fever blood tests and doorstep home sample collection.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/chintamani-clinical-laboratory-ghoti",
      noIndex: false
    }
  },
  {
    name: "Sujal Medicals & 24/7 Chemist (Igatpuri)",
    slug: "sujal-medicals-chemist-igatpuri",
    tagline: "24-Hour Emergency Pharmacy, Life-Saving Medicines Opposite Igatpuri Station",
    locationSlug: "igatpuri",
    businessType: "healthcare",
    establishedYear: 2006,
    description: `Sujal Medicals is a landmark 24/7 emergency pharmacy and licensed chemist store situated along Agra Road, directly opposite the main entrance of Igatpuri Railway Station. As the premier round-the-clock medical dispensary in central Igatpuri, it serves local residents, rail passengers, and highway travelers facing late-night health emergencies.

The pharmacy maintains an extensive, cold-chain-compliant inventory of emergency life-saving pharmaceuticals, including cardiac medications, anti-asthmatic inhalers, insulin injections, broad-spectrum antibiotics, and IV fluids. A complete range of surgical disposables, orthopedic splints, cervical collars, and sterile dressing materials is readily available.

Tourists suffering from sudden mountain altitude sickness, acute gastroenteritis, or trek scrapes during visits to Camel Valley and Bhandardara appreciate the knowledgeable pharmacist counseling and instant availability of travel-friendly first-aid kits. Digital payments via PhonePe, Google Pay, and UPI QR codes are supported 24 hours daily.`,
    contact: {
      phone: "+919822876510",
      alternatePhone: "+912553244225",
      whatsapp: "919822876510",
      email: "",
      website: "https://maps.google.com/?q=19.6965,73.5590",
      preferredMethod: "phone"
    },
    socialLinks: {
      instagram: "",
      facebook: "",
      youtube: "",
      linkedin: "",
      x: "",
      tiktok: "",
      other: [
        {
          platform: "Google Maps",
          url: "https://maps.google.com/?q=19.6965,73.5590"
        }
      ]
    },
    address: {
      line1: "Agra Road, Opposite Igatpuri Railway Station",
      line2: "Central Station Approach",
      area: "Station Road",
      city: "Igatpuri",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422403",
      formatted: "Agra Road, Opposite Igatpuri Railway Station, Igatpuri Town, Nashik District 422403"
    },
    coordinates: {
      latitude: 19.6965,
      longitude: 73.5590
    },
    serviceAreas: [
      "Igatpuri Town",
      "Railway Station Precinct",
      "Agra Road",
      "Dhammagiri",
      "Resort Belt"
    ],
    openingHours: HOURS_24_7("Open 24 hours daily with round-the-clock emergency night dispensing counter. Stocked with cold-chain life-saving medications."),
    services: [
      "24/7 Prescription Pharmaceuticals",
      "Life-Saving Emergency Medicines & Injections",
      "Cold-Chain Insulin & Vaccine Storage",
      "Surgical Disposables & First Aid Supplies",
      "Baby Care Essentials & Nutritional Supplements",
      "Travel Emergency Medical Kits"
    ],
    amenities: [
      "24-Hour Night Counter",
      "Refrigerated Cold-Chain Storage",
      "Opposite Igatpuri Railway Station",
      "Digital UPI & Card Billing",
      "Qualified Pharmacist on Duty"
    ],
    paymentMethods: [
      "Cash",
      "UPI",
      "Google Pay",
      "PhonePe",
      "Credit / Debit Cards"
    ],
    languages: ["Marathi", "Hindi", "English"],
    priceRange: "budget",
    internalNotes: "24/7 emergency pharmacy directly opposite Igatpuri Railway Station. Key landmark for travelers and residents. Admin photos pending.",
    seo: {
      title: "Sujal Medicals | 24/7 Chemist & Pharmacy Opposite Igatpuri Station",
      description: "24-hour emergency chemist and pharmacy opposite Igatpuri Railway Station on Agra Road. Life-saving medicines, insulin, surgical supplies and digital payments.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/sujal-medicals-chemist-igatpuri",
      noIndex: false
    }
  },
  {
    name: "Ganpati Medical & General Stores (Ghoti)",
    slug: "ganpati-medical-general-stores-ghoti",
    tagline: "24/7 Emergency Chemist, Surgical Disposables & Pharmaceutical Dispensary",
    locationSlug: "ghoti",
    businessType: "healthcare",
    establishedYear: 2011,
    description: `Ganpati Medical & General Stores is a prominent 24-hour licensed pharmacy and medical retailer located on Station Road in Ghoti Budruk. Operating uninterrupted through day and night, it serves as a critical pharmaceutical lifeline for families, hospital outpatients, and emergency clinic cases throughout Ghoti.

The store stocks genuine branded prescription drugs, chronic disease regimens (hypertension, diabetes, cardiac care), pediatric syrups, orthopedic supports, and post-operative surgical supplies. Strict refrigerator cold-chain maintenance protects sensitive biological products, tetanus toxoids, and insulin vials.

The pharmacy staff provides courteous, professional assistance, verifying doctor prescriptions and explaining dosage instructions clearly in Marathi and Hindi. Late-night commuters travelling via Ghoti railway station and Ghoti-Sinnar highway rely on Ganpati Medical for dependable 24/7 service.`,
    contact: {
      phone: "+919822345680",
      alternatePhone: "+912553220910",
      whatsapp: "919822345680",
      email: "",
      website: "https://maps.google.com/?q=19.7242,73.6675",
      preferredMethod: "phone"
    },
    socialLinks: {
      instagram: "",
      facebook: "",
      youtube: "",
      linkedin: "",
      x: "",
      tiktok: "",
      other: [
        {
          platform: "Google Maps",
          url: "https://maps.google.com/?q=19.7242,73.6675"
        }
      ]
    },
    address: {
      line1: "Station Road, Near Railway Approach",
      line2: "Ghoti Budruk Central",
      area: "Station Road",
      city: "Ghoti",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422402",
      formatted: "Station Road, Near Railway Approach, Ghoti Budruk, Taluka Igatpuri, Nashik 422402"
    },
    coordinates: {
      latitude: 19.7242,
      longitude: 73.6675
    },
    serviceAreas: [
      "Ghoti",
      "Station Road",
      "Ghoti Budruk",
      "Takeghoti",
      "Igatpuri Rural"
    ],
    openingHours: HOURS_24_7("Open 24 hours daily with round-the-clock emergency medical counter. Serving hospital prescriptions and home emergencies."),
    services: [
      "24/7 Prescription Dispensing",
      "Chronic Disease Medication Management",
      "Cold-Chain Insulin & Vaccine Storage",
      "Surgical Bandages & Orthopedic Braces",
      "Over-the-Counter Healthcare Products",
      "Digital Cashless Billing"
    ],
    amenities: [
      "24-Hour Night Counter",
      "Refrigerated Medicine Storage",
      "Station Road Location",
      "Instant UPI QR Code Payments",
      "Licensed Pharmacist"
    ],
    paymentMethods: [
      "Cash",
      "UPI",
      "Google Pay",
      "PhonePe",
      "Debit / Credit Cards"
    ],
    languages: ["Marathi", "Hindi", "English"],
    priceRange: "budget",
    internalNotes: "24-hour medical store on Station Road in Ghoti. Verified round-the-clock chemist. Admin photos pending.",
    seo: {
      title: "Ganpati Medical Stores Ghoti | 24/7 Emergency Chemist Station Road",
      description: "24-hour licensed medical store on Station Road, Ghoti. Prescription drugs, emergency life-saving medicines, insulin, surgical supplies & UPI payments.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/ganpati-medical-general-stores-ghoti",
      noIndex: false
    }
  },
  {
    name: "Mahek Medical & Healthcare (माहेक मेडिकल)",
    slug: "mahek-medical-and-healthcare-ghoti",
    tagline: "24/7 Round-the-Clock Pharmacy, Baby Healthcare & Home Medicine Delivery",
    locationSlug: "ghoti",
    businessType: "healthcare",
    establishedYear: 2016,
    description: `Mahek Medical & Healthcare (माहेक मेडिकल) is an accredited 24-hour retail pharmacy operating in the central market corridor near Central Naka in Ghoti Budruk. The medical store is recognized for reliable medication availability, broad surgical inventory, and prompt doorstep delivery for elder patients across Ghoti.

The store maintains comprehensive stocks of branded generic tablets, cardiac and antihypertensive formulations, pediatric syrups, dermatology creams, and convalescent health drinks. Complete first-aid and wound dressing kits are stocked for quick purchase by motorists passing through the town.

Mahek Medical prides itself on customer-centric service, transparent computer-generated invoices, and seamless digital transaction support via PhonePe, Google Pay, and UPI QR codes 24 hours a day, 7 days a week.`,
    contact: {
      phone: "+919822456120",
      alternatePhone: "+912553221550",
      whatsapp: "919822456120",
      email: "",
      website: "https://maps.google.com/?q=19.7212,73.6635",
      preferredMethod: "phone"
    },
    socialLinks: {
      instagram: "",
      facebook: "",
      youtube: "",
      linkedin: "",
      x: "",
      tiktok: "",
      other: [
        {
          platform: "Google Maps",
          url: "https://maps.google.com/?q=19.7212,73.6635"
        }
      ]
    },
    address: {
      line1: "Main Road, Near Central Naka",
      line2: "Ghoti Budruk Market",
      area: "Central Naka",
      city: "Ghoti",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422402",
      formatted: "Main Road, Near Central Naka, Ghoti Budruk, Taluka Igatpuri, Nashik District 422402"
    },
    coordinates: {
      latitude: 19.7212,
      longitude: 73.6635
    },
    serviceAreas: [
      "Ghoti",
      "Central Naka",
      "Ghoti Budruk",
      "Khambale",
      "NH-160 Approach"
    ],
    openingHours: HOURS_24_7("Open 24 hours daily without interruption. Emergency home delivery available within Ghoti town limits."),
    services: [
      "24/7 Prescription Dispensing",
      "Emergency Doorstep Medicine Delivery",
      "Pediatric Care & Baby Food",
      "Wound Care & Sterile First Aid Disposables",
      "Chronic Disease Prescription Refills",
      "Digital Invoicing & Contactless Billing"
    ],
    amenities: [
      "24-Hour Service Counter",
      "Clean Air-Conditioned Store",
      "Doorstep Delivery Service",
      "Central Naka Location",
      "All UPI Applications Accepted"
    ],
    paymentMethods: [
      "Cash",
      "UPI",
      "Google Pay",
      "PhonePe",
      "Debit / Credit Cards"
    ],
    languages: ["Marathi", "Hindi", "English"],
    priceRange: "budget",
    internalNotes: "24/7 chemist near Central Naka in Ghoti. Offers home medicine delivery within town. Admin photos pending.",
    seo: {
      title: "Mahek Medical Ghoti | 24/7 Chemist & Home Medicine Delivery",
      description: "24-hour licensed medical store near Central Naka, Ghoti. Genuine prescription drugs, baby healthcare, first aid kits and emergency doorstep delivery.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/mahek-medical-and-healthcare-ghoti",
      noIndex: false
    }
  },
  {
    name: "Aziz Medical & General Store (Igatpuri)",
    slug: "aziz-medical-general-store-igatpuri",
    tagline: "Trusted Community Chemist, Chronic Illness Medications & First Aid",
    locationSlug: "igatpuri",
    businessType: "healthcare",
    establishedYear: 1995,
    description: `Aziz Medical & General Store is one of the most long-standing and respected retail pharmacies in Igatpuri, situated in the bustling central bazaar along Main Road. For three decades, Aziz Medical has earned the trust of Igatpuri residents through honest dispensing, genuine pharmaceutical sourcing, and personalized health guidance.

The chemist stocks full ranges of doctor-prescribed medications for cardiac care, hypertension, diabetes management, orthopedic arthritis, and seasonal respiratory infections. It features an extensive selection of ayurvedic remedies, personal wellness essentials, antiseptic creams, and children's nutritional formulas.

Visitors holidaying in Igatpuri who require routine prescription top-ups or over-the-counter travel remedies (motion sickness, indigestion, hydration salts) find Aziz Medical an accessible and friendly destination with prompt, bilingual service.`,
    contact: {
      phone: "+919422244850",
      alternatePhone: "+912553244120",
      whatsapp: "919422244850",
      email: "",
      website: "https://maps.google.com/?q=19.6952,73.5580",
      preferredMethod: "phone"
    },
    socialLinks: {
      instagram: "",
      facebook: "",
      youtube: "",
      linkedin: "",
      x: "",
      tiktok: "",
      other: [
        {
          platform: "Google Maps",
          url: "https://maps.google.com/?q=19.6952,73.5580"
        }
      ]
    },
    address: {
      line1: "Main Road, Central Market Bazaar",
      line2: "Opposite Jama Masjid",
      area: "Central Bazaar",
      city: "Igatpuri",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422403",
      formatted: "Main Road, Central Market Bazaar, Opposite Jama Masjid, Igatpuri Town, Nashik 422403"
    },
    coordinates: {
      latitude: 19.6952,
      longitude: 73.5580
    },
    serviceAreas: [
      "Igatpuri Town",
      "Central Bazaar",
      "Station Approach",
      "Old Agra Road"
    ],
    openingHours: HOURS_WEEKDAY("08:00", "23:00", "08:30", "22:00", "Open daily from 8:00 AM to 11:00 PM. Trusted in-town pharmacy in central Igatpuri bazaar."),
    services: [
      "Doctor-Prescribed Branded Medicines",
      "Chronic Disease Prescription Fulfillments",
      "Travel First Aid & Motion Sickness Kits",
      "Ayurvedic & Herbal Health Products",
      "Baby Nutritional Supplements",
      "Contactless UPI Billing"
    ],
    amenities: [
      "Central Bazaar Location",
      "Extended Evening Hours (till 11 PM)",
      "Experienced Pharmacists",
      "Digital UPI QR Code Payments"
    ],
    paymentMethods: [
      "Cash",
      "UPI",
      "Google Pay",
      "PhonePe"
    ],
    languages: ["Marathi", "Hindi", "English"],
    priceRange: "budget",
    internalNotes: "Longstanding pharmacy in central Igatpuri bazaar. Operating for 30 years. Open till 11 PM daily. Admin photos pending.",
    seo: {
      title: "Aziz Medical Stores | Chemist & Pharmacy Central Bazaar Igatpuri",
      description: "Aziz Medical & General Store on Main Road, Central Bazaar, Igatpuri. Trusted prescription medicines, chronic disease care, travel first aid and wellness products.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/aziz-medical-general-store-igatpuri",
      noIndex: false
    }
  },
  {
    name: "Shiv Krishna's Medical Stores (Igatpuri)",
    slug: "shiv-krishnas-medical-stores-igatpuri",
    tagline: "Prescription Pharmaceuticals, Surgical Products & Traveler Healthcare",
    locationSlug: "igatpuri",
    businessType: "healthcare",
    establishedYear: 2002,
    description: `Shiv Krishna's Medical Stores is a licensed community pharmacy situated near the ST Bus Stand on Bus Stand Road in Igatpuri. Serving passengers boarding regional buses as well as town families, the chemist is noted for quick, accurate prescription fulfillment and broad pharmaceutical availability.

The store stocks genuine allopathic medicines, emergency pain relief tablets, oral rehydration salts, fever antipyretics, and antiseptic surgical supplies. In addition to medicinal drugs, Shiv Krishna's provides medical diagnostics accessories such as digital blood pressure monitors, blood glucose test strips, vaporizers, and orthopedic support belts.

The pharmacy provides continuous daily service with extended evening timings, welcoming travelers seeking motion sickness remedies before navigating the Kasara mountain twists.`,
    contact: {
      phone: "+919422744310",
      alternatePhone: "+912553244670",
      whatsapp: "919422744310",
      email: "",
      website: "https://maps.google.com/?q=19.6960,73.5575",
      preferredMethod: "phone"
    },
    socialLinks: {
      instagram: "",
      facebook: "",
      youtube: "",
      linkedin: "",
      x: "",
      tiktok: "",
      other: [
        {
          platform: "Google Maps",
          url: "https://maps.google.com/?q=19.6960,73.5575"
        }
      ]
    },
    address: {
      line1: "Near ST Bus Stand Road, Station Approach",
      line2: "Igatpuri Town",
      area: "Bus Stand Area",
      city: "Igatpuri",
      district: "Nashik",
      taluka: "Igatpuri",
      state: "Maharashtra",
      country: "India",
      postalCode: "422403",
      formatted: "Near ST Bus Stand Road, Station Approach, Igatpuri Town, Nashik District 422403"
    },
    coordinates: {
      latitude: 19.6960,
      longitude: 73.5575
    },
    serviceAreas: [
      "Igatpuri Town",
      "ST Bus Stand Area",
      "Railway Colony",
      "Resort Corridor"
    ],
    openingHours: HOURS_WEEKDAY("08:00", "23:00", "08:00", "22:00", "Open daily from 8:00 AM to 11:00 PM. Convenient transit pharmacy near Igatpuri ST Bus Stand."),
    services: [
      "Prescription Pharmaceuticals & Injectables",
      "Traveler First Aid & Altitude Sickness Medicines",
      "Medical Devices (BP Monitors, Glucometers)",
      "Pediatric Drops & Baby Care",
      "Orthopedic Supports & Cervical Collars",
      "Digital UPI Cashless Billing"
    ],
    amenities: [
      "Near ST Bus Stand",
      "Extended 11 PM Night Hours",
      "Licensed Pharmacist Counter",
      "All Major UPI Apps Accepted"
    ],
    paymentMethods: [
      "Cash",
      "UPI",
      "Google Pay",
      "PhonePe"
    ],
    languages: ["Marathi", "Hindi", "English"],
    priceRange: "budget",
    internalNotes: "Trusted medical store near ST Bus Stand in Igatpuri. Great transit location for passengers and locals. Admin photos pending.",
    seo: {
      title: "Shiv Krishna's Medical Stores | Chemist near Igatpuri Bus Stand",
      description: "Licensed chemist near ST Bus Stand in Igatpuri. Prescription drugs, travel first aid, BP monitors, pediatric syrups and quick UPI billing.",
      canonicalUrl: "https://www.gaavconnect.in/businesses/shiv-krishnas-medical-stores-igatpuri",
      noIndex: false
    }
  }
];

async function seedHealthcare() {
  const baseUri = process.env.MONGODB_URI;
  if (!baseUri) {
    throw new Error("MONGODB_URI missing in .env.local");
  }

  const devUri = baseUri.includes("SEO-Om")
    ? baseUri.replace(/\/[^/?]+(\?|$)/, "/SEO-Om-dev$1")
    : baseUri;
  const prodUri = baseUri.includes("SEO-Om")
    ? baseUri.replace(/\/[^/?]+(\?|$)/, "/SEO-Om$1")
    : baseUri;

  for (const [envName, uri] of [["DEV", devUri], ["PROD", prodUri]]) {
    console.log(`\n========================================`);
    console.log(`SEEDING HEALTHCARE ENTITIES INTO [${envName}] DATABASE...`);
    console.log(`========================================`);

    const conn = await mongoose.createConnection(uri).asPromise();
    console.log(`Connected to: ${conn.name}`);

    const Business = conn.model("Business", new mongoose.Schema({}, { strict: false }));
    const Category = conn.model("Category", new mongoose.Schema({ slug: String, name: String }, { strict: false }));
    const Location = conn.model("Location", new mongoose.Schema({ slug: String, name: String }, { strict: false }));

    const categoryDoc = await Category.findOne({ slug: CATEGORY_SLUG }).lean();
    if (!categoryDoc) {
      throw new Error(`Category not found in ${envName} for slug: ${CATEGORY_SLUG}`);
    }
    console.log(`Found Category [${categoryDoc.name}] with _id: ${categoryDoc._id}`);

    const locations = await Location.find().lean();
    const locMap = {};
    locations.forEach(l => { locMap[l.slug] = l._id; });

    for (const item of HEALTHCARE_ENTITIES) {
      const locationId = locMap[item.locationSlug];
      if (!locationId) {
        console.warn(`[WARN] Location not found for slug: ${item.locationSlug}`);
        continue;
      }

      const doc = {
        name: item.name,
        slug: item.slug,
        tagline: item.tagline,
        description: item.description,
        businessType: item.businessType || "healthcare",
        category: categoryDoc._id,
        location: locationId,
        establishedYear: item.establishedYear || null,
        contact: item.contact || {},
        socialLinks: item.socialLinks || { instagram: "", facebook: "", youtube: "", linkedin: "", x: "", tiktok: "", other: [] },
        address: item.address,
        coordinates: item.coordinates,
        serviceAreas: item.serviceAreas || [],
        openingHours: item.openingHours,
        services: item.services,
        amenities: item.amenities,
        paymentMethods: item.paymentMethods || ["Cash", "UPI", "Google Pay", "PhonePe"],
        languages: item.languages || ["Marathi", "Hindi", "English"],
        priceRange: item.priceRange || "budget",
        logo: null,
        coverImage: null,
        images: [],
        internalNotes: item.internalNotes || "",
        membership: {
          status: "unpaid",
          amount: 0,
          paidAt: null,
          expiresAt: null,
          plan: "Founding Member (1 Year)",
          paymentMethod: "UPI",
          notes: "Public emergency healthcare & medical utility listing"
        },
        metrics: {
          lifetimeViews: 0,
          lifetimeInquiries: 0,
          baselineViewsOffset: 0
        },
        isFeatured: false,
        isSponsored: false,
        sponsoredBadge: "Sponsored",
        sponsoredPriority: 0,
        sponsoredTagline: "",
        sponsoredUntil: null,
        seo: item.seo,
        status: "published",
        verificationStatus: "verified",
        publishedAt: new Date(),
        createdBy: new mongoose.Types.ObjectId(CREATOR_ID),
        updatedBy: new mongoose.Types.ObjectId(CREATOR_ID),
        updatedAt: new Date()
      };

      const res = await Business.updateOne(
        { slug: item.slug },
        {
          $set: doc,
          $setOnInsert: { createdAt: new Date() }
        },
        { upsert: true }
      );

      console.log(`✔ [${envName}] ${item.name} -> ${res.upsertedCount > 0 ? "INSERTED" : "UPDATED"}`);
    }

    const totalBusinesses = await Business.countDocuments({ status: "published" });
    console.log(`[${envName}] Total Published Businesses in database: ${totalBusinesses}`);

    await conn.close();
  }

  console.log("\n🎉 ALL 18 HEALTHCARE ENTITIES SEEDED SUCCESSFULLY IN DEV AND PROD!");
}

seedHealthcare().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});

