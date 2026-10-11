import {
    getRedisClient,
    getCache,
    setCache,
    delCache,
    invalidatePattern,
    getOrSetCache,
    invalidateBusinessCache,
    invalidateCategoryCache,
    invalidateLocationCache,
    invalidatePromotionCache,
    invalidateAllCache,
    createQueryHash,
    getCacheStatus,
    CACHE_TTL,
} from "../lib/cache/redis.js";

async function run() {
    console.log("=== TESTING REDIS CACHING LAYER ===");

    // 1. Check Status
    const status = await getCacheStatus();
    console.log("Cache Status:", JSON.stringify(status, null, 2));

    // 2. Set and Get Test
    const testKey = "test:entity:123";
    const testData = { id: 123, name: "Test Business", timestamp: Date.now() };

    await setCache(testKey, testData, 30);
    const retrieved = await getCache(testKey);

    if (retrieved && retrieved.name === "Test Business") {
        console.log("✓ PASS: setCache and getCache working properly!");
    } else {
        throw new Error("FAIL: getCache did not return stored data: " + JSON.stringify(retrieved));
    }

    // 3. getOrSetCache Test (Miss then Hit)
    let dbCallCount = 0;
    const fetcher = async () => {
        dbCallCount += 1;
        return { message: "fresh from db", count: dbCallCount };
    };

    const call1 = await getOrSetCache("test:memo", 30, fetcher);
    console.log("Call 1 (Miss expected):", call1);
    if (call1.isHit !== false || dbCallCount !== 1) {
        throw new Error("FAIL: First call should be cache miss");
    }

    // Wait a brief tick for async setCache
    await new Promise((r) => setTimeout(r, 50));

    const call2 = await getOrSetCache("test:memo", 30, fetcher);
    console.log("Call 2 (Hit expected):", call2);
    if (call2.isHit !== true || dbCallCount !== 1) {
        throw new Error("FAIL: Second call should be cache hit without invoking DB fetcher");
    }
    console.log("✓ PASS: getOrSetCache hit-cache caching verified!");

    // 4. Query Hash Generation
    const hash1 = createQueryHash({ page: 1, limit: 10, q: "hotel", location: "ghoti" });
    const hash2 = createQueryHash({ location: "ghoti", q: "hotel", limit: 10, page: 1 });
    if (hash1 === hash2) {
        console.log("✓ PASS: Query hash is deterministic across key ordering:", hash1);
    } else {
        throw new Error("FAIL: Query hash not deterministic: " + hash1 + " vs " + hash2);
    }

    // 5. Invalidation Test
    await setCache("biz:list:query1", { list: [1] }, 60);
    await setCache("biz:list:query2", { list: [2] }, 60);
    await setCache("biz:slug:hotel-kalinga", { name: "Kalinga" }, 60);

    console.log("Invalidating business cache for 'hotel-kalinga'...");
    const deleted = await invalidateBusinessCache("hotel-kalinga");
    console.log("Deleted keys count:", deleted);

    const checkList = await getCache("biz:list:query1");
    const checkSlug = await getCache("biz:slug:hotel-kalinga");
    if (checkList === null && checkSlug === null) {
        console.log("✓ PASS: invalidateBusinessCache completely purged business listings and slug cache!");
    } else {
        throw new Error("FAIL: Invalidation failed! checkList=" + checkList + ", checkSlug=" + checkSlug);
    }

    // 6. Complete Clean
    await invalidatePattern("test:*");
    console.log("✓ PASS: Cleanup complete!");

    // 7. Verify Safe Fallback with Mock Offline Mode
    console.log("Testing graceful fallback when client is null/offline...");
    const originalEnv = process.env.REDIS_URL;
    delete process.env.REDIS_URL;
    // getOrSetCache should execute fetcher cleanly without crashing
    const fallbackCall = await getOrSetCache("test:offline", 30, async () => ({ status: "ok" }));
    if (fallbackCall.data.status === "ok") {
        console.log("✓ PASS: Graceful fallback confirmed - zero exceptions on offline/unconfigured state!");
    } else {
        throw new Error("FAIL: Fallback did not return data");
    }

    console.log("=== ALL REDIS CACHING TESTS PASSED! ===");
    process.exit(0);
}

run().catch((err) => {
    console.error("Test failed:", err);
    process.exit(1);
});
