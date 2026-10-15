import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const PROD_URI = "mongodb+srv://SEO-OM-PRODUCT:admin1234@ecommerce-cluster.ddi9clk.mongodb.net/SEO-Om?appName=ecommerce-cluster";
const DEV_URI = "mongodb+srv://SEO-OM-PRODUCT:admin1234@ecommerce-cluster.ddi9clk.mongodb.net/SEO-Om-dev?appName=ecommerce-cluster";

async function backfillDatabase(uri, label) {
    console.log(`\n========================================`);
    console.log(`Backfilling Lifetime Metrics for: ${label}`);
    console.log(`========================================`);

    const conn = await mongoose.createConnection(uri).asPromise();
    const db = conn.db;

    const businesses = await db.collection("businesses").find({}).toArray();
    console.log(`Found ${businesses.length} total businesses to audit & backfill.`);

    const eventsCol = db.collection("analytics_events");

    for (const biz of businesses) {
        const slug = biz.slug;

        // Count historical views
        const viewMatch = {
            $or: [
                { entitySlug: slug, eventType: { $in: ["business_view", "page_view"] } },
                { pagePath: { $regex: `^/businesses/${slug}($|[/?#])` }, eventType: { $in: ["business_view", "page_view"] } },
            ],
        };
        const historicalViews = await eventsCol.countDocuments(viewMatch);

        // Count historical inquiries (phone, whatsapp, directions, website)
        const inquiryMatch = {
            $or: [
                { entitySlug: slug, eventType: { $in: ["phone_click", "whatsapp_click", "directions_click", "website_click", "cta_click"] } },
                { pagePath: { $regex: `^/businesses/${slug}($|[/?#])` }, eventType: { $in: ["phone_click", "whatsapp_click", "directions_click", "website_click", "cta_click"] } },
            ],
        };
        const historicalInquiries = await eventsCol.countDocuments(inquiryMatch);

        const currentMetrics = biz.metrics || {};
        const baselineOffset = currentMetrics.baselineViewsOffset || 0;
        const newLifetimeViews = Math.max(historicalViews, currentMetrics.lifetimeViews || 0);
        const newLifetimeInquiries = Math.max(historicalInquiries, currentMetrics.lifetimeInquiries || 0);

        await db.collection("businesses").updateOne(
            { _id: biz._id },
            {
                $set: {
                    metrics: {
                        lifetimeViews: newLifetimeViews,
                        lifetimeInquiries: newLifetimeInquiries,
                        baselineViewsOffset: baselineOffset,
                    },
                },
            }
        );

        console.log(`✓ [${biz.name}]: Lifetime Views = ${newLifetimeViews} (Events: ${historicalViews}), Lifetime Inquiries = ${newLifetimeInquiries} (Events: ${historicalInquiries})`);
    }

    await conn.close();
    console.log(`Finished backfilling ${label}!`);
}

async function main() {
    try {
        await backfillDatabase(DEV_URI, "DEVELOPMENT (SEO-Om-dev)");
        await backfillDatabase(PROD_URI, "PRODUCTION (SEO-Om)");
        console.log("\nAll databases successfully updated with permanent lifetime metrics!");
        process.exit(0);
    } catch (err) {
        console.error("Backfill failed:", err);
        process.exit(1);
    }
}

main();
