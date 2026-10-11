import mongoose from "mongoose";
import dotenv from "dotenv";
import { invalidateAllCache } from "../lib/cache/redis.js";

dotenv.config({ path: ".env.local" });

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("Missing MONGODB_URI in .env.local");
  process.exit(1);
}

async function cleanTestClutter() {
  console.log("=== CLEANING AUTOMATED TEST JUNK & MOCK ARTIFACTS ===");
  await mongoose.connect(MONGODB_URI);
  const db = mongoose.connection.db;

  // 1. Delete all dummy test businesses created by test runs
  const resTestBiz = await db.collection("businesses").deleteMany({
    $or: [
      { slug: { $regex: /^(temp-|test-|sai-auto-works-24x7-breakdown)/i } },
      { name: { $regex: /(Temporary Verification|Kalinga Royal Dhaba|QA Test|Test Entry)/i } },
      { status: "archived" }
    ]
  });
  console.log(`[CLEANED] Deleted ${resTestBiz.deletedCount} test/archived businesses.`);

  // 2. Delete all test business submissions
  const resTestSub = await db.collection("businesssubmissions").deleteMany({
    $or: [
      { email: { $regex: /(qa\.engineer|example\.com|test\.)/i } },
      { businessName: { $regex: /(QA|Minimal Shop|Test)/i } }
    ]
  });
  console.log(`[CLEANED] Deleted ${resTestSub.deletedCount} automated test submissions.`);

  // 3. Delete all test locations
  const resTestLoc = await db.collection("locations").deleteMany({
    slug: { $regex: /^(temp-|valid-region-|test-loc-)/i }
  });
  console.log(`[CLEANED] Deleted ${resTestLoc.deletedCount} test locations.`);

  // 4. Delete all test categories
  const resTestCat = await db.collection("categories").deleteMany({
    slug: { $regex: /^(temp-cat-|test-service-|agro-tech-machinery-test)/i }
  });
  console.log(`[CLEANED] Deleted ${resTestCat.deletedCount} test categories.`);

  // 5. Delete test promotion requests
  const resTestPromo = await db.collection("promotion_requests").deleteMany({
    $or: [
      { email: { $regex: /(example\.com|test\.)/i } },
      { message: { $regex: /weekend/i } }
    ]
  });
  console.log(`[CLEANED] Deleted ${resTestPromo.deletedCount} test promotion requests.`);

  // 6. Delete test analytics events
  const resAnalytics = await db.collection("analytics_events").deleteMany({
    $or: [
      { sessionId: { $regex: /(qa_verification|test)/i } },
      { pagePath: { $regex: /^\/test/i } }
    ]
  });
  console.log(`[CLEANED] Deleted ${resAnalytics.deletedCount} test analytics events.`);

  // 7. Flush rate limit entries from testing
  const resRate = await db.collection("rate_limit_entries").deleteMany({});
  console.log(`[CLEANED] Flushed ${resRate.deletedCount} test rate limit entries.`);

  // 8. Invalidate Redis cache
  try {
    await invalidateAllCache();
    console.log("[CACHE] Invalidate all Redis caches completed.");
  } catch (err) {
    console.log("[CACHE] Redis flush skipped or unavailable:", err.message);
  }

  // 9. Audit remaining collections
  console.log("\n=== POST-CLEANUP DATABASE STATUS ===");
  const collections = ["businesses", "businesssubmissions", "locations", "categories", "contentitems", "promotion_requests", "Users"];
  for (const c of collections) {
    const count = await db.collection(c).countDocuments();
    console.log(`• ${c}: ${count} document(s)`);
  }

  await mongoose.disconnect();
  console.log("\n✅ Database cleanup complete!");
}

cleanTestClutter().catch((err) => {
  console.error("Error during cleanup:", err);
  process.exit(1);
});
