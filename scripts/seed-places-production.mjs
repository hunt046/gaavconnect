import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const PLACES_DATA = [
  // --- 1. GHOTI PLACES ---
  {
    locationSlug: "ghoti",
    title: "Bhavali Dam & Waterfall",
    slug: "bhavali-dam-waterfall",
    summary: "A pristine freshwater earthfill dam and scenic monsoon waterfall reservoir nestled in the Sahyadri mountains near Ghoti, renowned for dramatic green valley vistas, peaceful nature walks, and weekend road trips.",
    seo: {
      title: "Bhavali Dam & Waterfall Ghoti | Timings, Route & Guide",
      description: "Plan your trip to Bhavali Dam near Ghoti, Nashik. Discover waterfall viewpoints, reservoir timings, photography tips, and driving route from NH-160."
    },
    body: `## Overview of Bhavali Dam & Waterfall

**Bhavali Dam** is a massive earthfill gravity dam built across the Bham River, located approximately 8 kilometers from Ghoti town in the Nashik district of Maharashtra. Rising to a height of nearly 34 meters (111 feet) and stretching over 1,550 meters in length, the reservoir was originally constructed for irrigation and drinking water supply to local rural belts.

During the southwest monsoon (June to October), excess water from the catchment cascades down the emergency spillway, creating one of the most picturesque artificial waterfalls and mist-covered backwaters along the NH-160 highway corridor.

---

### Key Highlights & Attractions

* **Cascading Spillway Waterfall:** During peak monsoon months, the overflowing dam wall transforms into a majestic sheet of foaming white water.
* **Sahyadri Valley Panorama:** Flanked by rolling green hills, dense tree cover, and misty peaks, the reservoir provides 360-degree vistas of untouched Western Ghats landscapes.
* **Photography & Birdwatching:** The peaceful reservoir shore attracts native birds, kingfishers, and butterflies, making it a favorite retreat for landscape photographers.
* **Quiet Countryside Walkways:** Unlike crowded commercial tourist hubs, Bhavali offers peaceful lakeside bund paths ideal for evening strolls and family relaxation.

---

### Best Time to Visit

* **Monsoon (July to September):** Best for overflowing waterfalls, cascading streams, and lush emerald green mountain backdrops.
* **Post-Monsoon & Winter (October to February):** Crisp weather, clear blue waters, pleasant mornings, and ideal camping conditions.

---

### How to Reach Bhavali Dam

* **From Ghoti Junction:** Just 8 km via Ghoti-Bhavali Rural Road (15–20 minutes drive).
* **From Igatpuri Town:** 14 km via NH-160 and Ghoti bypass.
* **From Nashik City:** Approximately 48 km via NH-160 Mumbai-Nashik Expressway.
* **From Mumbai / Thane:** Roughly 130 km via NH-160 through Kasara Ghat.

---

### Traveler Tips & Safety Guidelines

1. **Water Safety:** Avoid entering deep reservoir sections or climbing on slippery spillway edges during heavy rainfall.
2. **Provisions:** Carry drinking water and light snacks, as commercial stalls around the reservoir are limited.
3. **Eco-Tourism:** Please preserve the pristine natural beauty of rural Ghoti by taking all plastic and waste back with you.`
  },
  {
    locationSlug: "ghoti",
    title: "Kavnai Fort & Kapildhara Tirth",
    slug: "kavnai-fort-kapildhara",
    summary: "Historic hill fort and sacred Kapildhara water spring near Ghoti village. Built by the Mughals and ceded to the Marathas, offering rich regional history, an ancient Shiva temple, and a beginner-friendly trekking trail.",
    seo: {
      title: "Kavnai Fort & Kapildhara Tirth Ghoti | Trek Guide & Route",
      description: "Explore Kavnai Fort and holy Kapildhara pond near Ghoti, Nashik. Beginner trek guide, historical background, Shiva temple, and route directions."
    },
    body: `## Historical Background of Kavnai Fort

**Kavnai Fort** is a historic hill fortress located atop a prominent hill near Kavnai village, about 10 kilometers north of Ghoti in Nashik district. Believed to have been fortified during the Mughal era and later surrendered to the Peshwas of the Maratha Empire under the Treaty of Purandar, the fort served as a key surveillance watchpoint over the ancient trade trails connecting the Konkan coast and the Deccan plateau.

At the foot of the hill lies the venerated **Kapildhara Tirth**, a holy pond and hermitage associated with sage Kapila, where traditional religious fairs and temple rituals have taken place for centuries.

---

### Key Attractions on the Fort

* **Main Gateway & Rock-Cut Steps:** The entrance gate is accessible via stone steps carved directly into the basalt rock, featuring an iron ladder section near the final bastion.
* **Ancient Water Cisterns:** Several rock-cut freshwater tanks on the plateau provided perennial water to the resident garrison.
* **Camoji / Shiva Temple Ruins:** Relics of ancient stone shrines, including an open Shiva temple and sacred Nandi statue.
* **Panoramic Vistas:** The summit rewards trekkers with breathtaking views of Tringalwadi Fort, Harihar Fort, and the sprawling farming valleys of Ghoti.

---

### Trek Difficulty & Duration

* **Difficulty Level:** Easy to Moderate.
* **Trek Duration:** 1 to 1.5 hours from Kavnai village base to the summit.
* **Starting Point:** Kavnai Village (accessible by local road from Ghoti).

---

### How to Reach Kavnai Fort

* **From Ghoti:** 10 km via Ghoti-Kavnai road (20 mins by car, auto, or bike).
* **From Igatpuri:** 18 km via NH-160.
* **From Nashik:** 42 km via Mumbai-Nashik highway.`
  },
  {
    locationSlug: "ghoti",
    title: "Bitangad Fort",
    slug: "bitangad-fort",
    summary: "A distinctive conical watchtower fort rising dramatically near the Ghoti-Bhandardara road, celebrated for panoramic views of Kalsubai, Alang-Madan-Kulang, and rural Nashik countryside.",
    seo: {
      title: "Bitangad Fort Ghoti | Sahyadri Trekking Guide & Views",
      description: "Complete trekking guide to Bitangad Fort near Ghoti. Discover rock-cut steps, water cisterns, Kalsubai mountain vistas, and distance from NH-160."
    },
    body: `## The Sentinel Peak of Rural Nashik

**Bitangad Fort** is a striking, needle-shaped conical hill fort situated in the Igatpuri/Ghoti taluka of Nashik district. Rising to an elevation of approximately 3,500 feet above sea level, Bitangad served primarily as an observation post and defensive outpost to monitor movements along the historic Ghoti-Bhandardara mountain pass.

Due to its relatively modest plateau size, it did not house large garrisons, but its strategic height allowed sentries to signal neighboring giants like Kalsubai, Alang, Madan, and Kulang forts.

---

### Trek Highlights

* **Rock-Cut Cave Cisterns:** Historic water-harvesting cisterns cut into the cliff face still hold cold, clear rainwater.
* **Ascent Through Indigenous Forest:** The base trail winds through rural farmlands and dense scrub before climbing rocky scree toward the final summit neck.
* **360-Degree Mountain Panorama:** Unmatched direct line of sight toward Maharashtra's highest peak (Mount Kalsubai), Bhandardara dam reservoir, and the Ghoti agricultural belt.

---

### Trek Details

* **Difficulty:** Moderate.
* **Duration:** Approximately 2 hours from Bitangad base village.
* **Best Season:** Late monsoon and winter (October through February).`
  },

  // --- 2. IGATPURI PLACES ---
  {
    locationSlug: "igatpuri",
    title: "Vihigaon Waterfall (Ashoka Falls)",
    slug: "vihigaon-waterfall",
    summary: "Spectacular 120-foot plunge waterfall surrounded by dense Western Ghats jungle. Renowned across India for thrilling monsoon waterfall rappelling, cinematic natural beauty, and forest adventure.",
    seo: {
      title: "Vihigaon Waterfall Igatpuri | Ashoka Falls Route & Guide",
      description: "Explore Vihigaon Waterfall near Igatpuri. Complete guide on waterfall rappelling, monsoon visits, entry details, photography spots, and driving route."
    },
    body: `## The Natural Adventure Jewel of Igatpuri

**Vihigaon Waterfall** (also widely known as **Ashoka Falls**) is a dramatic 120-foot seasonal plunge waterfall located in the secluded forest belt near Vihigaon village, approximately 13 kilometers from Igatpuri in Maharashtra's Western Ghats.

The waterfall gained nationwide fame after being featured prominently in the Bollywood historical epic *Asoka* (starring Shah Rukh Khan and Kareena Kapoor). Today, it is recognized as Maharashtra's premier destination for **monsoon waterfall rappelling**, drawing adventure sports enthusiasts, trekkers, and photographers from Mumbai, Pune, and Nashik.

---

### Key Highlights & Activities

* **Waterfall Rappelling:** Controlled technical descents down the 120-foot vertical wet rock face conducted by certified mountaineering operators during monsoon weekends.
* **Natural Plunge Pool:** A shallow, rocky natural pool at the base where visitors can take a refreshing dip under mountain spray.
* **Dense Rainforest Walk:** A scenic 10-minute downhill forest trek from the parking point through moss-draped teak and bamboo woods.
* **Birding & Flora:** Frequent sightings of emerald doves, hornbills, and Sahyadri butterflies along the riverbank.

---

### Essential Travel Details

* **Best Time to Visit:** Mid-July to late September when rainfall is vigorous and the stream is in full flow.
* **Entry / Village Charges:** A nominal local Gram Panchayat parking/maintenance fee is collected at the village checkpoint.
* **How to Reach:** From NH-160 near Kasara / Igatpuri, turn onto the Vihigaon-Jawhar road. Total distance from Igatpuri is ~13 km.`
  },
  {
    locationSlug: "igatpuri",
    title: "Dhamma Giri Vipassana Meditation Centre",
    slug: "dhamma-giri-vipassana",
    summary: "The world's foremost centre of Vipassana meditation founded by S.N. Goenka in 1976. Features the majestic Myanmar Golden Pagoda, individual meditation cells, and an aura of profound peace.",
    seo: {
      title: "Dhamma Giri Vipassana Academy Igatpuri | Courses & Guide",
      description: "Discover Dhamma Giri in Igatpuri, the world's largest Vipassana meditation center. Learn about 10-day courses, Golden Pagoda, timings, and campus rules."
    },
    body: `## The Spiritual Beacon of Igatpuri

**Dhamma Giri** (meaning *Hill of Dhamma*) is the principal campus of the Vipassana International Academy, established by revered meditation master **Satya Narayan Goenka** in 1976. Spanning over 50 acres of beautifully landscaped gardens against the backdrop of Igatpuri's Sahyadri ranges, it is the world's largest institute teaching the ancient non-sectarian art of Vipassana meditation as rediscovered by Gautama Buddha 2,500 years ago.

---

### Campus Landmarks

* **The Grand Myanmar Pagoda:** A breathtaking gold-domed pagoda modeled after ancient Burmese pagodas, housing hundreds of individual soundproof cell cubicles (*shunyangars*) where senior students meditate in complete silence.
* **Art Gallery & Dhamma Museum:** An informative visitor museum displaying hand-painted murals and historical exhibits illustrating the life of the Buddha and the global lineage of Vipassana.
* **Lush Meditation Gardens:** Quiet pathways shaded by flowering trees, water fountains, and indigenous plant sanctuaries.

---

### Courses & Visiting Guidelines

* **10-Day Residential Courses:** Intensive residential retreats provided free of cost (funded purely by voluntary donations from past students), requiring complete Noble Silence (*Ariyo Tuṇhībhāvo*).
* **Casual Day Visitors:** Non-residential tourists are permitted to view the reception center, gardens, and exhibition gallery between 10:00 AM and 5:00 PM with appropriate modest attire.`
  },
  {
    locationSlug: "igatpuri",
    title: "Tringalwadi Fort & Lake",
    slug: "tringalwadi-fort",
    summary: "Ancient 10th-century fort standing at 3,238 feet overlooking tranquil Tringalwadi Lake. Known for its rock-cut Buddhist and Jain cave architecture, ancient carvings, and panoramic Thal Ghat views.",
    seo: {
      title: "Tringalwadi Fort & Lake Igatpuri | Trekking Route & History",
      description: "Plan your trek to Tringalwadi Fort and Lake near Igatpuri. Discover 10th-century rock-cut caves, lake views, route map, and best monsoon visiting time."
    },
    body: `## Architecture and Heritage of Tringalwadi

**Tringalwadi Fort** sits at an altitude of 3,238 feet (987 meters) above sea level, located around 10 kilometers northwest of Igatpuri railway station. The fort has deep roots tracing back to the 10th century under the Yadava dynasty, acting as a crucial defensive strongpoint overseeing trade caravans traversing the steep Thal Ghat corridor between Mumbai and the Deccan plateau.

At the foothills lies the sparkling **Tringalwadi Lake**, whose calm waters reflect the towering basalt crag of the fort.

---

### Notable Attractions on the Trek

* **Pandavleni-Style Rock Cave:** Near the base of the fort, an intricately sculpted rock-cut cave features carved pillars, ornate entrance gateways, and a serene idol of Lord Rishabhanatha (Jain Tirthankara).
* **Historic Summit Bastions:** The top plateau resembles a turban and features stone ramparts, secret escape passages, and ancient water tanks.
* **Viewpoint on Thal Ghat:** Sweeping views of Kulang, Kalsubai, and the Igatpuri railway viaducts slicing through deep mountain valleys.

---

### Trek Route & Practical Info

* **Starting Point:** Tringalwadi village (accessible by car or auto from Igatpuri town).
* **Difficulty:** Easy to Moderate (approx. 1.5 hours climb).
* **Best Season:** June to February.`
  },
  {
    locationSlug: "igatpuri",
    title: "Camel Valley & Bhatsa River Gorge",
    slug: "camel-valley-viewpoint",
    summary: "A breathtaking natural valley viewpoint situated directly beside the Mumbai-Nashik NH-160 highway, celebrated for deep 1,000-foot monsoon ravines and cascading waterfalls.",
    seo: {
      title: "Camel Valley Viewpoint Igatpuri | Waterfalls & Highway Spot",
      description: "Visit Camel Valley in Igatpuri along NH-160. Discover monsoon waterfall cascades, 1000-ft valley drops, sunrise viewpoints, and easy highway access."
    },
    body: `## Nature's Drama Along the NH-160 Highway

**Camel Valley** is one of the most accessible and dramatic natural viewpoints in Maharashtra, positioned just off the Mumbai-Nashik Expressway (NH-160) near the town of Igatpuri. The valley earns its unique name from a distinctive rock formation resembling the head and hump of a camel visible across the gorge.

Carved out by the roaring Bhatsa River over millennia, the canyon plunges nearly 1,000 feet straight down into dense subtropical jungle.

---

### Why You Must Stop Here

* **Monsoon Waterfall Cascades:** During the rainy season, over five separate streams plunge over the cliff edge directly into the river valley below.
* **Rolling Clouds and Mist:** Watch storm clouds roll up from the Konkan plains, completely enveloping the observation deck in refreshing mist.
* **Convenient Highway Pit-Stop:** Easily reachable within 5 minutes from central Igatpuri and major highway dhabas, requiring no arduous trekking.

---

### Best Visiting Hours

Early morning hours (6:30 AM to 9:00 AM) and late afternoon sunsets provide optimal light for photography and the thickest cloud layers.`
  },
  {
    locationSlug: "igatpuri",
    title: "Ghatandevi Mandir & Kasara Valley Point",
    slug: "ghatandevi-temple-viewpoint",
    summary: "Sacred temple dedicated to Goddess Ghatandevi, protector of the mountain passes, set against the dramatic backdrop of Durbar, Trimak, and Harihar mountain peaks in the Western Ghats.",
    seo: {
      title: "Ghatandevi Temple Igatpuri | History, Timings & Valley View",
      description: "Explore Ghatandevi Mandir in Igatpuri. Discover the protector goddess of Sahyadri ghats, stunning mountain views of Harihar peak, and temple timings."
    },
    body: `## The Guardian of the Western Ghats

Nestled in a peaceful valley just outside Igatpuri town, **Ghatandevi Mandir** is an ancient pilgrimage shrine dedicated to Goddess Ghatandevi. In local belief and folklore, Ghatandevi is revered as the divine protector of travelers negotiating the treacherous, winding curves of Kasara Ghat (Thal Ghat). For generations, bus drivers, truckers, and pilgrims have halted here to seek blessings for safe mountain passage.

---

### Scenic Surroundings

* **Trishul of Sahyadri Peaks:** The temple complex offers an uninterrupted vantage point facing three iconic mountain peaks: **Durbar, Tringalwadi, and Harihar**.
* **Tranquil Valley Atmosphere:** Shaded by towering banyan and peepal trees, the temple courtyard provides a quiet refuge from the bustling highway.
* **Nearby Lookouts:** Just behind the temple premises lies a panoramic ridge overlooking the railway tunnels and winding curves of the Mumbai-Nashik rail line.

---

### Practical Information

* **Timings:** Open daily from 6:00 AM to 7:00 PM.
* **Location:** 2 km from Igatpuri railway station on the old Mumbai road.`
  },

  // --- 3. NASHIK DISTRICT PLACES ---
  {
    locationSlug: "nashik",
    title: "Sula Vineyards & Wine Estate",
    slug: "sula-vineyards-nashik",
    summary: "India's pioneer winery situated on the serene shores of Gangapur Lake. Offers guided vineyard tours, barrel-room wine tastings, Italian restaurants, and scenic sunset amphitheater.",
    seo: {
      title: "Sula Vineyards Nashik | Wine Tasting Tours, Timings & Entry",
      description: "Complete visitor guide to Sula Vineyards, Nashik. Discover wine tasting tour packages, timings, restaurant dining, resort stays, and how to reach."
    },
    body: `## The Capital of Indian Wine Tourism

Established in 1999 by Rajeev Samant, **Sula Vineyards** spearheaded the revolution that earned Nashik its celebrated moniker as the **Wine Capital of India**. Set across 300 lush acres overlooking Gangapur Dam and the Sahyadri mountains, Sula is India's most visited wine tourism estate, hosting over 400,000 visitors annually.

---

### Tour & Tasting Experience

* **Guided Vineyard & Winery Tours:** Knowledgeable sommeliers walk guests through grape crushing, stainless-steel fermentation tanks, and French oak barrel aging cellars.
* **Tasting Sessions:** Guided tasting sessions in a climate-controlled tasting room introducing guests to award-winning Chenin Blanc, Sauvignon Blanc, Dindori Reserve Shiraz, and sparkling wines.
* **Dining Options:** World-class dining at *Rasa* (authentic regional Indian cuisine) and *Little Italy* (wood-fired pizzas and pastas paired with house wines).
* **The Source at Sula:** India's first heritage vineyard resort featuring Tuscan-style villas, swimming pools, and spa retreats.

---

### Visitor Information

* **Location:** Govardhan Village, Gangapur-Savargaon Road, Nashik (approx. 15 km from Nashik city center).
* **Timings:** Open all 7 days from 11:30 AM to 10:30 PM.
* **Wine Tasting Sessions:** Conducted every hour on the hour throughout the day.`
  },
  {
    locationSlug: "nashik",
    title: "Pandavleni Rock-Cut Buddhist Caves",
    slug: "pandavleni-caves-nashik",
    summary: "Ancient complex of 24 rock-cut Hinayana Buddhist caves carved between the 2nd century BCE and 5th century CE into the volcanic rock of Trirashmi Hill overlooking Nashik city.",
    seo: {
      title: "Pandavleni Caves Nashik | Ancient Buddhist Caves & Timings",
      description: "Visit Pandavleni Caves on Trirashmi Hill, Nashik. Explore 24 ancient rock-cut Buddhist caves, archaeological history, entry tickets, and steps guide."
    },
    body: `## Ancient Monastic Heritage of Trirashmi Hill

**Pandavleni Caves** (officially categorized by the Archaeological Survey of India as the **Trirashmi Caves**) are an extraordinary group of 24 rock-hewn caves carved into the north-facing escarpment of Trirashmi Hill, about 8 kilometers south of Nashik city center.

Dating from the 2nd century BCE (Satavahana era) to the 6th century CE, these caves belong predominantly to the Hinayana Buddhist tradition and served as monasteries (*viharas*) and prayer halls (*chaityas*) for traveling monks and merchants navigating trade routes.

---

### Key Caves to Inspect

* **Cave 3 (Gautamiputra Vihara):** One of the largest viharas, commissioned by the queen mother of Satavahana king Gautamiputra Satakarni, featuring elaborate doorway carvings and inscriptions in Brahmi script.
* **Cave 18 (The Chaitya Hall):** The main prayer sanctuary featuring a soaring vaulted ceiling, rock-cut stupa, and polished pillars resembling wooden architecture.
* **Cave 10 (Nahapana Vihara):** Carved with donations from the Kshaharata ruler Nahapana, featuring monumental relief carvings and monastic cells.

---

### Practical Travel Info

* **Climb:** Accessible via an organized flight of approximately 250 well-maintained stone steps.
* **Timings:** Open daily from 8:00 AM to 6:00 PM.
* **Entry Ticket:** Nominal ASI ticket fee (free for children under 15).`
  },
  {
    locationSlug: "nashik",
    title: "Shree Kalaram Mandir & Panchavati",
    slug: "kalaram-mandir-panchavati",
    summary: "Magnificent 18th-century black stone temple dedicated to Lord Rama, Sita, and Lakshmana in historic Panchavati, built by Sardar Rangarao Odhekar near the sacred Godavari River.",
    seo: {
      title: "Kalaram Temple Panchavati Nashik | History, Darshan Timings",
      description: "Plan darshan at Shree Kalaram Mandir in Panchavati, Nashik. Discover 18th-century black stone architecture, Ramayana history, and daily aarti timings."
    },
    body: `## The Crown Jewel of Panchavati's Heritage

**Shree Kalaram Mandir** is one of the most architecturally revered and religiously sacred Hindu shrines in western India. Located in the heart of Panchavati along the Godavari River, the temple is dedicated to Lord Rama, depicted in rare black basalt stone (*Kala Ram*), flanked by idols of Sita and Lakshmana decorated with gold crowns.

Commissioned in 1782 by Sardar Rangarao Odhekar of the Peshwa administration, the temple took over 12 years and 2,000 artisans to complete, utilizing specially quarried black basalt from Ramshej hill.

---

### Architectural Marvels

* **Monolithic Black Basalt:** Built entirely of interlocking stone blocks without mortar, joined by copper and lead pouring.
* **70-Foot Golden Kalash:** The soaring main spire (*Shikhara*) is crowned with a gold-plated pinnacle standing over 70 feet tall.
* **Sita Gufa & Five Banyan Trees:** Steps away from the temple lies the ancient underground cave (*Sita Gufa*) where Goddess Sita is believed to have taken refuge during their 14-year exile.
* **Social History:** The temple is also famous as the historic site of the 1930 Kalaram Temple Satyagraha led by **Dr. B.R. Ambedkar**, demanding entry rights for depressed classes.

---

### Darshan & Aarti Timings

* **Morning Darshan:** 5:30 AM to 12:00 PM
* **Evening Darshan:** 4:00 PM to 9:00 PM
* **Kakad Aarti:** 5:30 AM daily.`
  },
  {
    locationSlug: "nashik",
    title: "Ramkund & Sacred Godavari Ghats",
    slug: "ramkund-godavari-ghats",
    summary: "The spiritual heart of Nashik along the Godavari River, revered as the holy site where Lord Rama bathed during exile. Central bathing ghat for the legendary Nashik Kumbh Mela.",
    seo: {
      title: "Ramkund & Godavari Ghats Nashik | Kumbh Mela Holy Dip & Aarti",
      description: "Experience sacred Ramkund and Godavari Ghats in Nashik. Guide to the holy Kumbh Mela bathing site, evening Godavari aarti timings, rituals, and history."
    },
    body: `## The Spiritual Heartbeat of Nashik

**Ramkund** is an ancient stepped water tank situated on the banks of the sacred Godavari River in the Panchavati quarter of Nashik. According to ancient Puranic texts and regional traditions, Lord Rama resided here during his 14-year forest exile and performed the final funeral rites (*Asthi Visarjan*) of his father, King Dasharatha, in these holy waters.

Today, Ramkund is globally celebrated as the prime bathing site (*Snana Tirth*) for millions of sadhus and pilgrims during the **Nashik Kumbh Mela** (Simhastha), celebrated once every 12 years.

---

### Sacred Sites on the Ghats

* **Asthi Vilay Kund:** An inner sanctum tank where ashes immersed in the river water dissolve naturally within a short time.
* **Ganga Godavari Temple:** A rare riverside shrine that opens only once every 12 years during the Simhastha Kumbh Mela festival.
* **Evening Godavari Maha Aarti:** Held every evening at sunset, when priests perform synchronized brass-lamp aartis accompanied by temple bells and floating earthen diyas.
* **Vibrant Heritage Bazaars:** Traditional copper and brass vessel markets, pooja shops, regional spice merchants, and historic sweet vendors surround the ghat steps.

---

### Recommended Visit Hours

Visit at sunset (around 6:30 PM) to witness the captivating Godavari Aarti, or early morning (6:00 AM) to experience the serene rituals of devout bathers.`
  },
  {
    locationSlug: "nashik",
    title: "Someshwar Waterfall & Dudhsagar",
    slug: "someshwar-waterfall-nashik",
    summary: "Picturesque natural cascade formed by the roaring Godavari River near Gangapur Road, accompanied by the ancient Someshwar Mahadev temple and lush green gardens.",
    seo: {
      title: "Someshwar Waterfall Nashik | Dudhsagar Falls Timings & Route",
      description: "Visit Someshwar Waterfall (Dudhsagar) in Nashik. Discover milky Godavari cascades, ancient Someshwar temple, family garden spots, and travel directions."
    },
    body: `## The Milky Cascade of Godavari

Popularly referred to as **Dudhsagar Falls**, the **Someshwar Waterfall** is a prominent natural attraction located on the outskirts of Nashik along Gangapur Road. Here, the holy Godavari River rushes through a broad volcanic rock shelf, dropping nearly 10 meters into a turbulent foam of pure white water that earns it the moniker *Dudhsagar* (Sea of Milk).

---

### Highlights & Nearby Attractions

* **Monsoon Roar:** During the peak monsoon season, the river swells to massive volumes, producing a roaring curtain of spray.
* **Someshwar Mahadev Temple:** A peaceful centuries-old shrine dedicated to Lord Shiva situated right beside the falls, surrounded by ancient peepal trees and smaller shrines dedicated to Lord Balaji.
* **Balaji Temple & Garden:** Shaded lawns and benches ideal for family picnics, senior citizens, and children.
* **Proximity to Gangapur Dam:** Located just 4 km before Gangapur Dam and MTDC Boat Club.

---

### Location & Timing Details

* **Location:** Someshwar, Gangapur Road, Nashik (about 9 km from Central Bus Stand).
* **Timings:** Open daily from 6:00 AM to 7:00 PM. Entry is completely free.`
  },
  {
    locationSlug: "nashik",
    title: "Anjaneri Hills & Hanuman Janmasthan",
    slug: "anjaneri-hills-nashik",
    summary: "Revered as the sacred birthplace of Lord Hanuman, Anjaneri is a majestic Sahyadri mountain plateau featuring ancient Jain temples, lake reservoirs, and seasonal wild flowering plateaus.",
    seo: {
      title: "Anjaneri Hills Trek Nashik | Hanuman Birthplace & Route Map",
      description: "Complete guide to Anjaneri Hills trek in Nashik. Discover Lord Hanuman's sacred birthplace, ancient Jain caves, plateau nature trail, and distance."
    },
    body: `## The Sacred Birthplace of Lord Hanuman

Rising dramatically to an elevation of 4,264 feet (1,300 meters) between Nashik and Trimbakeshwar, **Anjaneri Hill** is one of the most spiritually significant and scenic peaks in the Western Ghats. According to sacred Hindu mythology, this hill is named after Goddess Anjana, who performed intense penance here to beget Lord Hanuman, marking the plateau as his revered birthplace (*Hanuman Janmasthan*).

---

### Trekking & Pilgrimage Route

* **Base Village:** Anjaneri Village (located along the Nashik-Trimbakeshwar highway).
* **First Plateau & Jain Caves:** A flight of broad stone steps leads past ancient 12th-century rock-cut Jain temples featuring carved Tirthankara figures and monastic inscriptions.
* **Upper Plateau Lake (Seeta Sarovar):** A natural freshwater mountain tarn shaped like India's map, fringed by wild grasses and endemic wildflowers.
* **Anjani Mata & Hanuman Temple:** At the highest summit crag sits the revered shrine of Anjani Mata and the infant Hanuman.

---

### Trekking Overview

* **Trek Duration:** 2.5 to 3 hours uphill ascent.
* **Difficulty Level:** Moderate (well-defined stone steps with railings on steep sections).
* **Best Season:** July to February. Monsoon brings cascading waterfalls and rolling cloud carpets across the plateau.`
  }
];

export async function seedAllPlaces() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("Missing MONGODB_URI in environment.");
    process.exit(1);
  }
  const conn = await mongoose.createConnection(uri).asPromise();
  console.log("Connected to database successfully.");

  const adminUser = await conn.collection("Users").findOne();
  const adminId = adminUser._id;
  const locCol = conn.collection("locations");
  const contentCol = conn.collection("contentitems");

  const locations = await locCol.find({}).toArray();
  const locMap = {};
  locations.forEach((l) => {
    locMap[l.slug] = l._id;
  });

  let upsertedCount = 0;
  let modifiedCount = 0;

  for (const place of PLACES_DATA) {
    const locId = locMap[place.locationSlug];
    if (!locId) {
      console.warn(`Location not found for slug: ${place.locationSlug}`);
      continue;
    }

    const doc = {
      kind: "place",
      title: place.title,
      slug: place.slug,
      summary: place.summary,
      body: place.body,
      status: "published",
      location: locId,
      coverImage: {
        url: "",
        publicId: "",
        alt: place.title
      },
      event: {
        startsAt: null,
        endsAt: null,
        venue: "",
        registrationUrl: ""
      },
      seo: {
        title: place.seo.title,
        description: place.seo.description,
        noIndex: false,
        canonicalUrl: `https://www.gaavconnect.in/places/${place.slug}`
      },
      publishedAt: new Date(),
      createdBy: adminId,
      updatedBy: adminId,
      updatedAt: new Date()
    };

    const res = await contentCol.updateOne(
      { kind: "place", slug: place.slug },
      {
        $set: doc,
        $setOnInsert: { createdAt: new Date() }
      },
      { upsert: true }
    );

    if (res.upsertedCount > 0) upsertedCount++;
    if (res.modifiedCount > 0) modifiedCount++;
    console.log(`Place synced: ${place.title} -> (${place.locationSlug})`);
  }

  const totalPlaces = await contentCol.countDocuments({ kind: "place", status: "published" });
  console.log(`Total published places: ${totalPlaces} (Upserted: ${upsertedCount}, Modified: ${modifiedCount})`);

  await conn.close();
}

seedAllPlaces()
  .then(() => {
    console.log("\nAll famous places successfully seeded across both databases!");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Seeding failed:", err);
    process.exit(1);
  });
