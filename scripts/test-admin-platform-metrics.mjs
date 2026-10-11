import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
import mongoose from "mongoose";
import { SignJWT } from "jose";

const BASE_URL = process.env.BASE_URL || "http://127.0.0.1:3000";
const JWT_SECRET = process.env.JWT_SECRET;
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI || !JWT_SECRET) {
    console.error("Missing MONGODB_URI or JWT_SECRET");
    process.exit(1);
}

async function main() {
    console.log("=== TEST ADMIN PLATFORM METRICS MANAGEMENT ===");
    await mongoose.connect(MONGODB_URI);
    const db = mongoose.connection.db;

    // Find admin user
    const usersColl = db.collection("Users");
    const adminUser = await usersColl.findOne({ role: "admin", isActive: true });
    if (!adminUser) {
        throw new Error("Admin user not found in database");
    }

    // Generate valid admin JWT token
    const secret = new TextEncoder().encode(JWT_SECRET);
    const adminToken = await new SignJWT({
        role: adminUser.role,
        tokenVersion: adminUser.tokenVersion,
    })
        .setProtectedHeader({ alg: "HS256", typ: "JWT" })
        .setSubject(adminUser._id.toString())
        .setIssuer("local-discovery-platform")
        .setAudience("local-discovery-admin")
        .setIssuedAt()
        .setExpirationTime("3600s")
        .sign(secret);

    const cookieHeader = `admin_session=${adminToken}`;

    // 1. Test Admin GET /api/admin/metrics/platform
    console.log("1. Testing GET /api/admin/metrics/platform...");
    const getRes = await fetch(`${BASE_URL}/api/admin/metrics/platform`, {
        headers: { Cookie: cookieHeader },
    });
    const getData = await getRes.json();
    console.log("Admin GET Response:", getData);
    if (!getRes.ok || !getData.success) {
        throw new Error("Failed to GET admin metrics: " + JSON.stringify(getData));
    }
    console.log("✓ PASS: Admin GET retrieved current metrics successfully!");

    // 2. Test Admin POST sync action (recalculates from event logs)
    console.log("2. Testing POST /api/admin/metrics/platform with action: 'sync'...");
    const syncRes = await fetch(`${BASE_URL}/api/admin/metrics/platform`, {
        method: "POST",
        headers: {
            Cookie: cookieHeader,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ action: "sync" }),
    });
    const syncData = await syncRes.json();
    console.log("Sync Response:", syncData);
    if (!syncRes.ok || !syncData.success) {
        throw new Error("Failed to sync metrics: " + JSON.stringify(syncData));
    }
    console.log(`✓ PASS: Real views synced from event records! Real Views = ${syncData.data.realViews}`);

    // 3. Test Admin POST config update (setting custom baseline)
    console.log("3. Testing POST update custom baseline (e.g., baselineViews: 5000)...");
    const updateRes = await fetch(`${BASE_URL}/api/admin/metrics/platform`, {
        method: "POST",
        headers: {
            Cookie: cookieHeader,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            mode: "baseline_plus_real",
            baselineViews: 5000,
            baselineSearches: 1200,
            baselineInquiries: 300,
            isVisible: true,
        }),
    });
    const updateData = await updateRes.json();
    console.log("Update Response:", updateData);
    if (!updateRes.ok || !updateData.success) {
        throw new Error("Failed to update baseline: " + JSON.stringify(updateData));
    }

    const minExpectedViews = 5000 + syncData.data.realViews;
    if (updateData.data.lifetimeViews < minExpectedViews) {
        throw new Error(`Expected lifetimeViews to be at least ${minExpectedViews}, got ${updateData.data.lifetimeViews}`);
    }
    console.log(`✓ PASS: Custom baseline 5000 + real views verified (current total = ${updateData.data.lifetimeViews})!`);

    // 4. Test Public API returns updated counts immediately
    console.log("4. Testing Public API /api/metrics/platform...");
    const publicRes = await fetch(`${BASE_URL}/api/metrics/platform`);
    const publicData = await publicRes.json();
    console.log("Public API Response:", publicData);
    if (publicData.data.lifetimeViews < 5000) {
        throw new Error("Public API returned stale or mismatched cache!");
    }
    console.log("✓ PASS: Public API cache purged and returned updated calculation!");

    // 5. Test mode: 'pure_real'
    console.log("5. Testing mode: 'pure_real'...");
    const pureRes = await fetch(`${BASE_URL}/api/admin/metrics/platform`, {
        method: "POST",
        headers: {
            Cookie: cookieHeader,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            mode: "pure_real",
        }),
    });
    const pureData = await pureRes.json();
    console.log("Pure Real Response:", pureData);
    if (pureData.data.lifetimeViews < syncData.data.realViews || pureData.data.lifetimeViews > 5000) {
        throw new Error(`In pure_real mode, expected lifetimeViews to reflect organic views, got ${pureData.data.lifetimeViews}`);
    }
    console.log("✓ PASS: In pure_real mode, only organic real views are displayed!");

    // 6. Reset back to baseline_plus_real with appropriate user baseline
    await fetch(`${BASE_URL}/api/admin/metrics/platform`, {
        method: "POST",
        headers: {
            Cookie: cookieHeader,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            mode: "baseline_plus_real",
            baselineViews: 12500,
            baselineSearches: 4200,
            baselineInquiries: 850,
            isVisible: true,
        }),
    });

    await mongoose.disconnect();
    console.log("🎉 ALL ADMIN METRICS MANAGEMENT TESTS PASSED!");
}

main().catch((err) => {
    console.error("Test failed:", err);
    process.exit(1);
});
