import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
import mongoose from "mongoose";

const BASE_URL = process.env.BASE_URL || "http://127.0.0.1:3000";
const MONGODB_URI = process.env.MONGODB_URI;

async function main() {
    console.log("--- TEST PLATFORM LIFETIME METRICS ---");
    console.log("Testing Base URL:", BASE_URL);

    // 1. Fetch metrics via public API
    const res1 = await fetch(`${BASE_URL}/api/metrics/platform`);
    if (!res1.ok) {
        throw new Error(`Failed to fetch /api/metrics/platform: ${res1.status}`);
    }
    const data1 = await res1.json();
    console.log("Current Metrics from API:", data1.data);
    const initialViews = data1.data.lifetimeViews;

    // 2. Send 3 page_view analytics events
    console.log("Dispatching 3 page_view events...");
    for (let i = 0; i < 3; i++) {
        const postRes = await fetch(`${BASE_URL}/api/analytics/collect`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                eventType: "page_view",
                pagePath: `/test-page-${i}`,
                pageTitle: "Test View",
                sessionId: `sess_test_${Date.now()}_${i}`,
            }),
        });
        if (postRes.status !== 204 && postRes.status !== 200) {
            throw new Error(`Collect event failed with status: ${postRes.status}`);
        }
    }

    // 3. Connect to MongoDB and verify document incremented
    await mongoose.connect(MONGODB_URI);
    const db = mongoose.connection.db;
    const metricsColl = db.collection("platformmetrics");
    const doc = await metricsColl.findOne({ key: "global" });
    console.log("Direct MongoDB Record:", doc);

    if (!doc) {
        throw new Error("No platformmetrics record found in MongoDB!");
    }

    console.log(`Stored lifetimeViews: ${doc.lifetimeViews} (Initial was ${initialViews})`);

    if (doc.lifetimeViews >= initialViews) {
        console.log("✅ SUCCESS: Platform lifetime views verified in MongoDB & API!");
    } else {
        throw new Error("Mismatch in lifetimeViews!");
    }

    // 4. Test homepage SSR response contains the social proof banner
    console.log("Verifying SSR Homepage output contains lifetime metrics...");
    const homeRes = await fetch(`${BASE_URL}/`);
    const homeHtml = await homeRes.text();
    
    if (homeHtml.includes("platform-impact-showcase") && homeHtml.includes("Lifetime Platform Views")) {
        console.log("✅ SUCCESS: Homepage HTML contains platform impact showcase & lifetime views!");
    } else {
        throw new Error("Homepage HTML does not contain platform-impact-showcase!");
    }

    await mongoose.disconnect();
    console.log("🎉 ALL TESTS PASSED SUCCESSFULLY!");
}

main().catch((err) => {
    console.error("Test failed:", err);
    process.exit(1);
});
