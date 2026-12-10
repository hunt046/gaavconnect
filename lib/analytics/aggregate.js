import { connectDB } from "../db.js";
import AnalyticsEvent from "../../models/AnalyticsEvent.js";
import Business from "../../models/Business.js";
import Category from "../../models/Category.js";
import Location from "../../models/Location.js";
import ContentItem from "../../models/ContentItem.js";
import { normalizeWhatsAppNumber } from "../business/whatsapp-share.js";

const TIMEZONE = "Asia/Kolkata";

/**
 * Calculates start, end, and prior comparison dates based on preset or custom range.
 */
export function resolveDateRange(range = "7d", customStart, customEnd) {
    const now = new Date();

    let startDate;
    let endDate = new Date(now);

    if (range === "today") {
        // Start of today in local date
        startDate = new Date(now);
        startDate.setHours(0, 0, 0, 0);
    } else if (range === "yesterday") {
        startDate = new Date(now);
        startDate.setDate(startDate.getDate() - 1);
        startDate.setHours(0, 0, 0, 0);

        endDate = new Date(now);
        endDate.setDate(endDate.getDate() - 1);
        endDate.setHours(23, 59, 59, 999);
    } else if (range === "30d") {
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    } else if (range === "90d") {
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    } else if (range === "custom" && customStart && customEnd) {
        startDate = new Date(customStart);
        endDate = new Date(customEnd);
        if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
            startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            endDate = new Date(now);
        }
    } else {
        // Default: 7d
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    }

    const durationMs = endDate.getTime() - startDate.getTime();
    const prevEndDate = new Date(startDate.getTime());
    const prevStartDate = new Date(startDate.getTime() - durationMs);

    return {
        startDate,
        endDate,
        prevStartDate,
        prevEndDate,
        range,
        timezone: TIMEZONE,
    };
}

function calculatePercentChange(current, previous) {
    if (previous === 0) {
        return current > 0 ? 100 : 0;
    }
    return Math.round(((current - previous) / previous) * 100 * 10) / 10;
}

/**
 * Overview KPIs: Total views, unique visitors, total sessions, new/returning, bounce rate, avg duration.
 */
export async function getOverviewMetrics({ startDate, endDate, prevStartDate, prevEndDate }) {
    await connectDB();

    async function queryPeriod(start, end) {
        const match = {
            timestamp: { $gte: start, $lte: end },
            eventType: "page_view",
        };

        const result = await AnalyticsEvent.aggregate([
            { $match: match },
            {
                $group: {
                    _id: null,
                    totalViews: { $sum: 1 },
                    uniqueVisitors: { $addToSet: "$visitorHash" },
                    sessions: { $addToSet: "$sessionId" },
                    totalDuration: { $sum: "$durationSeconds" },
                    durationEventsCount: {
                        $sum: { $cond: [{ $gt: ["$durationSeconds", 0] }, 1, 0] },
                    },
                },
            },
            {
                $project: {
                    _id: 0,
                    totalViews: 1,
                    uniqueVisitorsCount: { $size: "$uniqueVisitors" },
                    totalSessionsCount: { $size: "$sessions" },
                    avgDuration: {
                        $cond: [
                            { $gt: ["$durationEventsCount", 0] },
                            { $divide: ["$totalDuration", "$durationEventsCount"] },
                            0,
                        ],
                    },
                },
            },
        ]).exec();

        const base = result[0] || {
            totalViews: 0,
            uniqueVisitorsCount: 0,
            totalSessionsCount: 0,
            avgDuration: 0,
        };

        // Calculate bounce rate: sessions that have exactly 1 page view
        const bounceResult = await AnalyticsEvent.aggregate([
            { $match: match },
            {
                $group: {
                    _id: "$sessionId",
                    viewsInSession: { $sum: 1 },
                },
            },
            {
                $group: {
                    _id: null,
                    totalSessions: { $sum: 1 },
                    bouncedSessions: {
                        $sum: { $cond: [{ $eq: ["$viewsInSession", 1] }, 1, 0] },
                    },
                },
            },
        ]).exec();

        const bounceData = bounceResult[0] || { totalSessions: 0, bouncedSessions: 0 };
        const bounceRate =
            bounceData.totalSessions > 0
                ? Math.round((bounceData.bouncedSessions / bounceData.totalSessions) * 100 * 10) / 10
                : 0;

        // New vs returning visitors
        const newVisitorsCount = await AnalyticsEvent.distinct("visitorHash", {
            ...match,
            isNewVisitor: true,
        }).then((res) => res.length);

        const returningVisitorsCount = Math.max(0, base.uniqueVisitorsCount - newVisitorsCount);
        const avgPagesPerSession =
            base.totalSessionsCount > 0
                ? Math.round((base.totalViews / base.totalSessionsCount) * 100) / 100
                : 0;

        return {
            totalViews: base.totalViews,
            uniqueVisitors: base.uniqueVisitorsCount,
            totalSessions: base.totalSessionsCount,
            newVisitors: newVisitorsCount,
            returningVisitors: returningVisitorsCount,
            avgPagesPerSession,
            avgSessionDuration: Math.round(base.avgDuration),
            bounceRate,
        };
    }

    const current = await queryPeriod(startDate, endDate);
    const previous = await queryPeriod(prevStartDate, prevEndDate);

    return {
        current,
        previous,
        change: {
            views: calculatePercentChange(current.totalViews, previous.totalViews),
            visitors: calculatePercentChange(current.uniqueVisitors, previous.uniqueVisitors),
            sessions: calculatePercentChange(current.totalSessions, previous.totalSessions),
            bounceRate: calculatePercentChange(current.bounceRate, previous.bounceRate),
            avgDuration: calculatePercentChange(
                current.avgSessionDuration,
                previous.avgSessionDuration
            ),
        },
    };
}

/**
 * Traffic Trends: Hourly buckets for short ranges, daily buckets for multi-day ranges.
 */
export async function getTrafficTrends({ startDate, endDate, range }) {
    await connectDB();

    const isHourly = range === "today" || range === "yesterday";
    const dateFormat = isHourly ? "%Y-%m-%d %H:00" : "%Y-%m-%d";

    const trends = await AnalyticsEvent.aggregate([
        {
            $match: {
                timestamp: { $gte: startDate, $lte: endDate },
                eventType: "page_view",
            },
        },
        {
            $group: {
                _id: {
                    $dateToString: {
                        format: dateFormat,
                        date: "$timestamp",
                        timezone: TIMEZONE,
                    },
                },
                views: { $sum: 1 },
                visitors: { $addToSet: "$visitorHash" },
                sessions: { $addToSet: "$sessionId" },
            },
        },
        {
            $project: {
                _id: 0,
                bucket: "$_id",
                views: 1,
                visitors: { $size: "$visitors" },
                sessions: { $size: "$sessions" },
            },
        },
        { $sort: { bucket: 1 } },
    ]).exec();

    return {
        isHourly,
        trends,
    };
}

/**
 * Real-time Active Visitors: Last 5 minutes deduplicated visitor hashes, active sessions, and recent events.
 */
export async function getRealtimeStats() {
    await connectDB();

    const now = new Date();
    const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000);
    const fifteenMinutesAgo = new Date(now.getTime() - 15 * 60 * 1000);

    // Active visitors in last 5 minutes
    const activeVisitors = await AnalyticsEvent.distinct("visitorHash", {
        timestamp: { $gte: fiveMinutesAgo },
    }).then((hashes) => hashes.length);

    // Active sessions in last 5 minutes
    const activeSessions = await AnalyticsEvent.distinct("sessionId", {
        timestamp: { $gte: fiveMinutesAgo },
    }).then((sids) => sids.length);

    // Recent 15 events with city, region, device & source metadata
    const recentActivity = await AnalyticsEvent.find({
        timestamp: { $gte: fifteenMinutesAgo },
    })
        .sort({ timestamp: -1 })
        .limit(15)
        .select("eventType pagePath pageTitle entitySlug city region country maskedIp deviceType browserFamily referrerSource visitorHash timestamp")
        .lean()
        .exec();

    // Unique active/recent visitors by location in the last 15 minutes
    const recentVisitors = await AnalyticsEvent.aggregate([
        {
            $match: {
                timestamp: { $gte: fifteenMinutesAgo },
            },
        },
        { $sort: { timestamp: -1 } },
        {
            $group: {
                _id: "$visitorHash",
                city: { $first: "$city" },
                region: { $first: "$region" },
                country: { $first: "$country" },
                maskedIp: { $first: "$maskedIp" },
                deviceType: { $first: "$deviceType" },
                browserFamily: { $first: "$browserFamily" },
                referrerSource: { $first: "$referrerSource" },
                lastPage: { $first: "$pagePath" },
                lastEvent: { $first: "$eventType" },
                lastSeen: { $first: "$timestamp" },
                eventsCount: { $sum: 1 },
            },
        },
        { $sort: { lastSeen: -1 } },
        { $limit: 12 },
        {
            $project: {
                _id: 0,
                visitorPrefix: { $substrCP: ["$_id", 0, 8] },
                city: 1,
                region: 1,
                country: 1,
                maskedIp: 1,
                deviceType: 1,
                browserFamily: 1,
                referrerSource: 1,
                lastPage: 1,
                lastEvent: 1,
                lastSeen: 1,
                eventsCount: 1,
            },
        },
    ]).exec();

    // Trending pages in last 15 minutes
    const trendingPages = await AnalyticsEvent.aggregate([
        {
            $match: {
                timestamp: { $gte: fifteenMinutesAgo },
                eventType: "page_view",
            },
        },
        {
            $group: {
                _id: "$pagePath",
                views: { $sum: 1 },
                title: { $last: "$pageTitle" },
            },
        },
        { $sort: { views: -1 } },
        { $limit: 5 },
        {
            $project: {
                _id: 0,
                path: "$_id",
                title: { $ifNull: ["$title", "$_id"] },
                views: 1,
            },
        },
    ]).exec();

    return {
        activeVisitors,
        activeSessions,
        recentActivity,
        recentVisitors,
        trendingPages,
        lastUpdated: now.toISOString(),
        windowMinutes: 5,
    };
}

/**
 * Top Performing Pages with pageType filtering and growth comparison.
 */
export async function getTopPages({ startDate, endDate, prevStartDate, prevEndDate, pageType, limit = 20 }) {
    await connectDB();

    const match = {
        timestamp: { $gte: startDate, $lte: endDate },
        eventType: "page_view",
    };

    if (pageType && pageType !== "all") {
        match.pageType = pageType;
    }

    const totalViewsCount = await AnalyticsEvent.countDocuments(match);

    const pages = await AnalyticsEvent.aggregate([
        { $match: match },
        {
            $group: {
                _id: "$pagePath",
                pageTitle: { $last: "$pageTitle" },
                pageType: { $last: "$pageType" },
                views: { $sum: 1 },
                visitors: { $addToSet: "$visitorHash" },
            },
        },
        {
            $project: {
                _id: 0,
                pagePath: "$_id",
                pageTitle: 1,
                pageType: 1,
                views: 1,
                uniqueVisitors: { $size: "$visitors" },
            },
        },
        { $sort: { views: -1 } },
        { $limit: limit },
    ]).exec();

    // Fetch previous period view counts for top pages
    const pagePaths = pages.map((p) => p.pagePath);
    const prevViewsMap = new Map();

    if (pagePaths.length > 0) {
        const prevPages = await AnalyticsEvent.aggregate([
            {
                $match: {
                    timestamp: { $gte: prevStartDate, $lte: prevEndDate },
                    eventType: "page_view",
                    pagePath: { $in: pagePaths },
                },
            },
            {
                $group: {
                    _id: "$pagePath",
                    views: { $sum: 1 },
                },
            },
        ]).exec();

        for (const item of prevPages) {
            prevViewsMap.set(item._id, item.views);
        }
    }

    const items = pages.map((item) => {
        const prevViews = prevViewsMap.get(item.pagePath) || 0;
        return {
            ...item,
            percentOfTotal:
                totalViewsCount > 0
                    ? Math.round((item.views / totalViewsCount) * 100 * 10) / 10
                    : 0,
            change: calculatePercentChange(item.views, prevViews),
        };
    });

    return {
        totalViews: totalViewsCount,
        pages: items,
    };
}

/**
 * Traffic Sources, Device, and Technology Insights.
 */
export async function getSourcesAndTech({ startDate, endDate }) {
    await connectDB();

    const match = {
        timestamp: { $gte: startDate, $lte: endDate },
        eventType: "page_view",
    };

    // Sources breakdown
    const sources = await AnalyticsEvent.aggregate([
        { $match: match },
        {
            $group: {
                _id: "$referrerSource",
                count: { $sum: 1 },
            },
        },
        { $project: { _id: 0, source: "$_id", count: 1 } },
        { $sort: { count: -1 } },
    ]).exec();

    // Top referring hostnames
    const topReferrers = await AnalyticsEvent.aggregate([
        {
            $match: {
                ...match,
                referrerHostname: { $nin: ["direct", "unknown", "internal", "localhost"] },
            },
        },
        {
            $group: {
                _id: "$referrerHostname",
                count: { $sum: 1 },
            },
        },
        { $project: { _id: 0, hostname: "$_id", count: 1 } },
        { $sort: { count: -1 } },
        { $limit: 10 },
    ]).exec();

    // Devices
    const devices = await AnalyticsEvent.aggregate([
        { $match: match },
        {
            $group: {
                _id: "$deviceType",
                count: { $sum: 1 },
            },
        },
        { $project: { _id: 0, device: "$_id", count: 1 } },
        { $sort: { count: -1 } },
    ]).exec();

    // Browsers
    const browsers = await AnalyticsEvent.aggregate([
        { $match: match },
        {
            $group: {
                _id: "$browserFamily",
                count: { $sum: 1 },
            },
        },
        { $project: { _id: 0, browser: "$_id", count: 1 } },
        { $sort: { count: -1 } },
        { $limit: 6 },
    ]).exec();

    // Operating Systems
    const os = await AnalyticsEvent.aggregate([
        { $match: match },
        {
            $group: {
                _id: "$osFamily",
                count: { $sum: 1 },
            },
        },
        { $project: { _id: 0, os: "$_id", count: 1 } },
        { $sort: { count: -1 } },
        { $limit: 6 },
    ]).exec();

    // Geographic Insights (Coarse country, region, and city/town)
    const [regions, cities] = await Promise.all([
        AnalyticsEvent.aggregate([
            {
                $match: {
                    ...match,
                    region: { $ne: "" },
                },
            },
            {
                $group: {
                    _id: { region: "$region", country: "$country" },
                    count: { $sum: 1 },
                    visitors: { $addToSet: "$visitorHash" },
                },
            },
            {
                $project: {
                    _id: 0,
                    region: "$_id.region",
                    country: "$_id.country",
                    count: 1,
                    visitors: { $size: "$visitors" },
                },
            },
            { $sort: { visitors: -1, count: -1 } },
            { $limit: 10 },
        ]).exec(),
        AnalyticsEvent.aggregate([
            {
                $match: {
                    ...match,
                    city: { $exists: true, $ne: "" },
                },
            },
            {
                $group: {
                    _id: { city: "$city", region: "$region", country: "$country" },
                    count: { $sum: 1 },
                    visitors: { $addToSet: "$visitorHash" },
                },
            },
            {
                $project: {
                    _id: 0,
                    city: "$_id.city",
                    region: "$_id.region",
                    country: "$_id.country",
                    count: 1,
                    visitors: { $size: "$visitors" },
                },
            },
            { $sort: { visitors: -1, count: -1 } },
            { $limit: 15 },
        ]).exec(),
    ]);

    // UTM Campaigns & Social Attribution Breakdown
    const campaigns = await AnalyticsEvent.aggregate([
        {
            $match: {
                ...match,
                $or: [
                    { utmSource: { $ne: "" } },
                    { utmCampaign: { $ne: "" } },
                    { referrerSource: { $in: ["social", "referral"] } },
                ],
            },
        },
        {
            $group: {
                _id: {
                    source: {
                        $cond: [
                            { $ne: ["$utmSource", ""] },
                            "$utmSource",
                            "$referrerHostname",
                        ],
                    },
                    medium: {
                        $cond: [
                            { $ne: ["$utmMedium", ""] },
                            "$utmMedium",
                            "$referrerSource",
                        ],
                    },
                    campaign: {
                        $cond: [
                            { $ne: ["$utmCampaign", ""] },
                            "$utmCampaign",
                            "(organic/direct)",
                        ],
                    },
                },
                views: { $sum: 1 },
                uniqueVisitors: { $addToSet: "$visitorHash" },
                sessions: { $addToSet: "$sessionId" },
            },
        },
        {
            $project: {
                _id: 0,
                source: {
                    $cond: [
                        { $and: [{ $ne: ["$_id.source", null] }, { $ne: ["$_id.source", ""] }] },
                        "$_id.source",
                        "(direct)",
                    ],
                },
                medium: {
                    $cond: [
                        { $and: [{ $ne: ["$_id.medium", null] }, { $ne: ["$_id.medium", ""] }] },
                        "$_id.medium",
                        "(none)",
                    ],
                },
                campaign: {
                    $cond: [
                        { $and: [{ $ne: ["$_id.campaign", null] }, { $ne: ["$_id.campaign", ""] }] },
                        "$_id.campaign",
                        "(organic/direct)",
                    ],
                },
                views: 1,
                visitors: { $size: "$uniqueVisitors" },
                sessions: { $size: "$sessions" },
            },
        },
        { $sort: { views: -1 } },
        { $limit: 20 },
    ]).exec();

    // Leads per campaign (call, whatsapp, directions)
    const campaignLeads = await AnalyticsEvent.aggregate([
        {
            $match: {
                timestamp: { $gte: startDate, $lte: endDate },
                eventType: { $in: ["phone_click", "whatsapp_click", "directions_click", "website_click"] },
                $or: [
                    { utmSource: { $ne: "" } },
                    { utmCampaign: { $ne: "" } },
                    { referrerSource: { $in: ["social", "referral"] } },
                ],
            },
        },
        {
            $group: {
                _id: {
                    source: {
                        $cond: [
                            { $ne: ["$utmSource", ""] },
                            "$utmSource",
                            "$referrerHostname",
                        ],
                    },
                    medium: {
                        $cond: [
                            { $ne: ["$utmMedium", ""] },
                            "$utmMedium",
                            "$referrerSource",
                        ],
                    },
                    campaign: {
                        $cond: [
                            { $ne: ["$utmCampaign", ""] },
                            "$utmCampaign",
                            "(organic/direct)",
                        ],
                    },
                },
                leads: { $sum: 1 },
            },
        },
    ]).exec();

    const leadsMap = new Map();
    for (const cl of campaignLeads) {
        const s = cl._id?.source || "(direct)";
        const m = cl._id?.medium || "(none)";
        const c = cl._id?.campaign || "(organic/direct)";
        leadsMap.set(`${s}|${m}|${c}`, cl.leads || 0);
    }

    const enrichedCampaigns = campaigns.map((c) => {
        const source = String(c.source || "(direct)");
        const medium = String(c.medium || "(none)");
        const campaign = String(c.campaign || "(organic/direct)");
        const leads = leadsMap.get(`${source}|${medium}|${campaign}`) || 0;
        const conversionRate = c.visitors > 0 ? Math.round((leads / c.visitors) * 1000) / 10 : 0;
        return {
            ...c,
            source,
            medium,
            campaign,
            leads,
            conversionRate,
        };
    });

    return {
        sources,
        topReferrers,
        devices,
        browsers,
        os,
        regions,
        cities,
        campaigns: enrichedCampaigns,
    };
}

/**
 * GaavConnect Local Business Discovery Insights:
 * Business views, CTAs (call, whatsapp, directions, website), Category/Location views, Search analytics.
 */
export async function getBusinessDiscoveryInsights({ startDate, endDate }) {
    await connectDB();

    const timeMatch = { timestamp: { $gte: startDate, $lte: endDate } };

    // 1. Most viewed business profiles
    const topBusinesses = await AnalyticsEvent.aggregate([
        {
            $match: {
                ...timeMatch,
                eventType: "business_view",
                entitySlug: { $ne: "" },
            },
        },
        {
            $group: {
                _id: "$entitySlug",
                views: { $sum: 1 },
                visitors: { $addToSet: "$visitorHash" },
            },
        },
        {
            $project: {
                _id: 0,
                slug: "$_id",
                views: 1,
                uniqueVisitors: { $size: "$visitors" },
            },
        },
        { $sort: { views: -1 } },
        { $limit: 15 },
    ]).exec();

    // Fetch actual Business names and status from database for enriched reporting
    const slugs = topBusinesses.map((b) => b.slug);
    const bizRecords = await Business.find({ slug: { $in: slugs } })
        .select("name slug status category location metrics")
        .populate("category", "name")
        .populate("location", "name")
        .lean()
        .exec();

    const bizMap = new Map();
    for (const b of bizRecords) {
        bizMap.set(b.slug, b);
    }

    const enrichedBusinesses = topBusinesses.map((item) => {
        const found = bizMap.get(item.slug);
        const lifetimeViews = Math.max(
            (found?.metrics?.lifetimeViews || 0) + (found?.metrics?.baselineViewsOffset || 0),
            item.views || 0
        );
        const lifetimeInquiries = found?.metrics?.lifetimeInquiries || 0;
        return {
            ...item,
            name: found?.name || item.slug,
            categoryName: found?.category?.name || "General",
            locationName: found?.location?.name || "Nashik District",
            status: found?.status || "unknown",
            businessId: found?._id ? found._id.toString() : null,
            lifetimeViews,
            lifetimeInquiries,
        };
    });

    // 2. High-Intent Direct Action CTAs
    const ctaAgg = await AnalyticsEvent.aggregate([
        {
            $match: {
                ...timeMatch,
                eventType: {
                    $in: ["phone_click", "whatsapp_click", "directions_click", "website_click"],
                },
            },
        },
        {
            $group: {
                _id: "$eventType",
                count: { $sum: 1 },
            },
        },
    ]).exec();

    const ctaCounts = {
        phoneClicks: 0,
        whatsappClicks: 0,
        directionsClicks: 0,
        websiteClicks: 0,
    };

    for (const cta of ctaAgg) {
        if (cta._id === "phone_click") ctaCounts.phoneClicks = cta.count;
        if (cta._id === "whatsapp_click") ctaCounts.whatsappClicks = cta.count;
        if (cta._id === "directions_click") ctaCounts.directionsClicks = cta.count;
        if (cta._id === "website_click") ctaCounts.websiteClicks = cta.count;
    }

    // 3. Category & Location page view performance
    const categoryViews = await AnalyticsEvent.aggregate([
        {
            $match: {
                ...timeMatch,
                eventType: "category_view",
                entitySlug: { $ne: "" },
            },
        },
        {
            $group: {
                _id: "$entitySlug",
                views: { $sum: 1 },
            },
        },
        { $sort: { views: -1 } },
        { $limit: 10 },
    ]).exec();

    const locationViews = await AnalyticsEvent.aggregate([
        {
            $match: {
                ...timeMatch,
                eventType: "location_view",
                entitySlug: { $ne: "" },
            },
        },
        {
            $group: {
                _id: "$entitySlug",
                views: { $sum: 1 },
            },
        },
        { $sort: { views: -1 } },
        { $limit: 10 },
    ]).exec();

    // 4. Search Usage & Zero-Result Searches
    const searches = await AnalyticsEvent.aggregate([
        {
            $match: {
                ...timeMatch,
                eventType: "search",
                "metadata.searchQuery": { $exists: true, $ne: "" },
            },
        },
        {
            $group: {
                _id: "$metadata.searchQuery",
                count: { $sum: 1 },
                zeroResultsCount: {
                    $sum: { $cond: [{ $eq: ["$metadata.resultsCount", 0] }, 1, 0] },
                },
            },
        },
        {
            $project: {
                _id: 0,
                query: "$_id",
                count: 1,
                zeroResultsCount: 1,
            },
        },
        { $sort: { count: -1 } },
        { $limit: 15 },
    ]).exec();

    const totalBusinessProfileViews = await AnalyticsEvent.countDocuments({
        ...timeMatch,
        eventType: "business_view",
    });

    // 5. Scroll Depth Milestones across businesses
    const scrollMilestonesAgg = await AnalyticsEvent.aggregate([
        {
            $match: {
                ...timeMatch,
                eventType: "scroll_depth",
                "metadata.milestone": { $exists: true },
            },
        },
        {
            $group: {
                _id: "$metadata.milestone",
                count: { $sum: 1 },
            },
        },
        { $sort: { _id: 1 } },
    ]).exec();

    const scrollDepthStats = {
        m25: 0,
        m50: 0,
        m75: 0,
        m100: 0,
    };
    for (const sm of scrollMilestonesAgg) {
        if (sm._id === 25) scrollDepthStats.m25 = sm.count;
        if (sm._id === 50) scrollDepthStats.m50 = sm.count;
        if (sm._id === 75) scrollDepthStats.m75 = sm.count;
        if (sm._id === 100) scrollDepthStats.m100 = sm.count;
    }

    // 6. Photo Gallery Opens
    const totalGalleryOpens = await AnalyticsEvent.countDocuments({
        ...timeMatch,
        eventType: "gallery_open",
    });

    return {
        totalBusinessViews: totalBusinessProfileViews,
        topBusinesses: enrichedBusinesses,
        ctaCounts,
        categoryViews: categoryViews.map((c) => ({ slug: c._id, views: c.views })),
        locationViews: locationViews.map((l) => ({ slug: l._id, views: l.views })),
        searches,
        scrollDepthStats,
        totalGalleryOpens,
    };
}

/**
 * Merchant Performance Snapshot & WhatsApp Report:
 * Prepares verified discovery proof, leads, view counts, and a 1-click formatted WhatsApp text.
 */
export async function getMerchantReport({ slug, range = "7d", customStart, customEnd }) {
    await connectDB();
    const dateRange = resolveDateRange(range, customStart, customEnd);
    const { startDate, endDate } = dateRange;

    let biz = await Business.findOne({ slug })
        .populate("category", "name")
        .populate("location", "name")
        .lean()
        .exec();

    if (!biz) {
        biz = await Business.findOne({ slug: new RegExp(`^${slug}$`, "i") })
            .populate("category", "name")
            .populate("location", "name")
            .lean()
            .exec();
    }

    if (!biz) {
        const words = slug.split(/[-_]/).filter(Boolean);
        const autoName = words
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(" ");

        biz = {
            _id: slug,
            name: autoName || "Local Business",
            slug,
            contact: { phone: "", whatsapp: "" },
            category: { name: "Local Service / Business" },
            location: { name: "Nashik Region" },
        };
    }

    const timeMatch = {
        timestamp: { $gte: startDate, $lte: endDate },
        $or: [
            { entitySlug: slug },
            { pagePath: { $regex: `^/businesses/${slug}($|[/?#])` } },
        ],
    };

    // Metric counts
    const eventCounts = await AnalyticsEvent.aggregate([
        { $match: timeMatch },
        {
            $group: {
                _id: "$eventType",
                count: { $sum: 1 },
                uniqueVisitors: { $addToSet: "$visitorHash" },
            },
        },
    ]).exec();

    let views = 0;
    let phoneClicks = 0;
    let whatsappClicks = 0;
    let directionsClicks = 0;
    let websiteClicks = 0;
    let galleryOpens = 0;
    let scrollDepths = 0;
    const allVisitors = new Set();

    for (const ec of eventCounts) {
        if (ec.uniqueVisitors && Array.isArray(ec.uniqueVisitors)) {
            ec.uniqueVisitors.forEach((v) => allVisitors.add(v));
        }
        if (ec._id === "business_view" || ec._id === "page_view") {
            views += ec.count;
        } else if (ec._id === "phone_click") {
            phoneClicks += ec.count;
        } else if (ec._id === "whatsapp_click") {
            whatsappClicks += ec.count;
        } else if (ec._id === "directions_click") {
            directionsClicks += ec.count;
        } else if (ec._id === "website_click") {
            websiteClicks += ec.count;
        } else if (ec._id === "gallery_open") {
            galleryOpens += ec.count;
        } else if (ec._id === "scroll_depth") {
            scrollDepths += ec.count;
        }
    }

    // Deep scrolls (75%+ or 100%)
    const deepScrollsCount = await AnalyticsEvent.countDocuments({
        ...timeMatch,
        eventType: "scroll_depth",
        "metadata.milestone": { $gte: 75 },
    });

    // Top traffic / UTM source for this business
    const topSourceAgg = await AnalyticsEvent.aggregate([
        {
            $match: {
                ...timeMatch,
                $or: [{ utmSource: { $ne: "" } }, { referrerSource: { $nin: ["unknown", "internal"] } }],
            },
        },
        {
            $group: {
                _id: {
                    $cond: [
                        { $ne: ["$utmSource", ""] },
                        "$utmSource",
                        "$referrerSource",
                    ],
                },
                count: { $sum: 1 },
            },
        },
        { $sort: { count: -1 } },
        { $limit: 3 },
    ]).exec();

    const topChannels = topSourceAgg.map((s) => s._id).filter(Boolean);
    const topChannelText = topChannels.length > 0 ? topChannels.join(", ") : "स्थानिक शोध (Direct & Search)";

    const totalInquiries = phoneClicks + whatsappClicks + directionsClicks;
    const uniqueVisitorsCount = allVisitors.size;
    const engagementRate = uniqueVisitorsCount > 0
        ? Math.round((totalInquiries / uniqueVisitorsCount) * 1000) / 10
        : 0;

    const createdAtDate = biz.createdAt ? new Date(biz.createdAt) : null;
    const isNewListing = createdAtDate && !Number.isNaN(createdAtDate.getTime()) && createdAtDate > startDate;
    const displayStartDate = isNewListing ? createdAtDate : startDate;
    const daysSinceJoining = isNewListing
        ? Math.max(1, Math.ceil((endDate.getTime() - createdAtDate.getTime()) / (1000 * 60 * 60 * 24)))
        : 7;

    const periodLabel = isNewListing
        ? `मागील ${daysSinceJoining} दिवस (Since Joining)`
        : range === "30d"
        ? "मागील ३० दिवस (Monthly Snapshot)"
        : "मागील ७ दिवस (Weekly Snapshot)";
    const dateFormatted = `${new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" }).format(displayStartDate)} - ${new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(endDate)}`;

    const lifetimeViews = Math.max(
        (biz.metrics?.lifetimeViews || 0) + (biz.metrics?.baselineViewsOffset || 0),
        views
    );
    const lifetimeInquiries = Math.max(
        biz.metrics?.lifetimeInquiries || 0,
        totalInquiries
    );

    const whatsappMessage = `*🌟 GaavConnect Merchant Report 🌟*
🏢 *${biz.name}*
📅 *कालावधी:* ${periodLabel} (${dateFormatted})

नमस्कार! GaavConnect वर आपल्या व्यवसायाची / दुकानाची कामगिरी खालीलप्रमाणे आहे:

✨ *एकूण लाईफटाईम व्ह्यूज (All-Time Discovery):* *${lifetimeViews}+ स्थानिक ग्राहक*
👁️ *${periodLabel} नवीन व्ह्यूज:* ${views} ग्राहक
👥 *थेट शोध घेणारे ग्राहक:* ${uniqueVisitorsCount}
📞 *थेट फोन कॉल्सचे प्रयत्न:* ${phoneClicks}
💬 *व्हॉट्सॲप चौकशी (Direct Leads):* ${whatsappClicks}
📍 *दुकानाचे लोकेशन / मॅप डायरेक्शन पाहिले:* ${directionsClicks}
🖼️ *फोटो गॅलरी पाहिली:* ${galleryOpens}
🔥 *ग्राहकांनी माहिती सविस्तर वाचली:* ${deepScrollsCount}

📊 *एकूण थेट ग्राहक संपर्क:* *${totalInquiries} Leads*
🚀 *प्रमुख माध्यम:* ${topChannelText}
🌐 *तुमचे लाईव्ह प्रोफाईल:* https://www.gaavconnect.in/businesses/${biz.slug}

_GaavConnect - आपल्या नाशिक आणि इगतपुरी भागातील हक्काचे डिजिटल मार्केट!_`;

    const rawPhone = biz.contact?.whatsapp || biz.contact?.phone || "";
    const normalizedPhone = normalizeWhatsAppNumber(rawPhone);
    const cleanPhone = normalizedPhone.slice(-10);

    return {
        business: {
            id: biz._id.toString(),
            name: biz.name,
            slug: biz.slug,
            phone: biz.contact?.phone || "",
            whatsapp: biz.contact?.whatsapp || "",
            cleanPhone: cleanPhone || "",
            categoryName: biz.category?.name || "General",
            locationName: biz.location?.name || "Nashik District",
        },
        dateRange: {
            range,
            startDate: startDate.toISOString(),
            endDate: endDate.toISOString(),
            formatted: dateFormatted,
            periodLabel,
        },
        metrics: {
            lifetimeViews,
            lifetimeInquiries,
            views,
            uniqueVisitors: uniqueVisitorsCount,
            phoneClicks,
            whatsappClicks,
            directionsClicks,
            websiteClicks,
            galleryOpens,
            deepScrolls: deepScrollsCount,
            totalInquiries,
            engagementRate,
            topChannel: topChannelText,
        },
        whatsappMessage,
        whatsappShareUrl: normalizedPhone
            ? `https://api.whatsapp.com/send/?phone=${normalizedPhone}&text=${encodeURIComponent(whatsappMessage)}`
            : `https://api.whatsapp.com/send/?text=${encodeURIComponent(whatsappMessage)}`,
    };
}

/**
 * Generate CSV export data for tables.
 */
export function generateCsv(headers, rows) {
    const escape = (val) => {
        if (val === null || val === undefined) return '""';
        const str = String(val).replace(/"/g, '""');
        return `"${str}"`;
    };

    const headerLine = headers.map(escape).join(",");
    const rowLines = rows.map((row) => row.map(escape).join(","));

    return [headerLine, ...rowLines].join("\r\n");
}

/**
 * Detailed Performance & Google AdSense Metrics for Places, Locations, and Guides.
 */
export async function getContentPerformanceMetrics({ startDate, endDate, range = "7d" }) {
    await connectDB();

    const timeMatch = { timestamp: { $gte: startDate, $lte: endDate } };

    // 1. Content event query: Places, Locations, Guides
    const contentEvents = await AnalyticsEvent.aggregate([
        {
            $match: {
                ...timeMatch,
                $or: [
                    { pageType: { $in: ["place", "location", "guide"] } },
                    { eventType: { $in: ["place_view", "location_view", "guide_view"] } },
                    { pagePath: { $regex: "^/(places|locations|guides)/" } },
                ],
            },
        },
        {
            $project: {
                visitorHash: 1,
                sessionId: 1,
                durationSeconds: 1,
                referrerSource: 1,
                pagePath: 1,
                pageTitle: 1,
                pageType: 1,
                eventType: 1,
                entitySlug: {
                    $cond: [
                        { $and: [{ $ne: ["$entitySlug", ""] }, { $ne: ["$entitySlug", null] }] },
                        "$entitySlug",
                        {
                            $arrayElemAt: [
                                { $split: [{ $arrayElemAt: [{ $split: ["$pagePath", "?"] }, 0] }, "/"] },
                                2,
                            ],
                        },
                    ],
                },
                inferredKind: {
                    $switch: {
                        branches: [
                            {
                                case: {
                                    $or: [
                                        { $eq: ["$pageType", "place"] },
                                        { $eq: ["$eventType", "place_view"] },
                                        { $regexMatch: { input: "$pagePath", regex: "^/places/" } },
                                    ],
                                },
                                then: "place",
                            },
                            {
                                case: {
                                    $or: [
                                        { $eq: ["$pageType", "location"] },
                                        { $eq: ["$eventType", "location_view"] },
                                        { $regexMatch: { input: "$pagePath", regex: "^/locations/" } },
                                    ],
                                },
                                then: "location",
                            },
                            {
                                case: {
                                    $or: [
                                        { $eq: ["$pageType", "guide"] },
                                        { $eq: ["$eventType", "guide_view"] },
                                        { $regexMatch: { input: "$pagePath", regex: "^/guides/" } },
                                    ],
                                },
                                then: "guide",
                            },
                        ],
                        default: "other",
                    },
                },
            },
        },
        {
            $group: {
                _id: {
                    kind: "$inferredKind",
                    slug: "$entitySlug",
                },
                views: { $sum: 1 },
                uniqueVisitors: { $addToSet: "$visitorHash" },
                sessions: { $addToSet: "$sessionId" },
                totalDuration: { $sum: "$durationSeconds" },
                durationCount: {
                    $sum: { $cond: [{ $gt: ["$durationSeconds", 0] }, 1, 0] },
                },
                searchReferrals: {
                    $sum: { $cond: [{ $eq: ["$referrerSource", "search"] }, 1, 0] },
                },
                directReferrals: {
                    $sum: { $cond: [{ $eq: ["$referrerSource", "direct"] }, 1, 0] },
                },
                socialReferrals: {
                    $sum: { $cond: [{ $eq: ["$referrerSource", "social"] }, 1, 0] },
                },
                lastTitle: { $last: "$pageTitle" },
            },
        },
    ]).exec();

    // 2. Scroll Depth on Content
    const scrollEvents = await AnalyticsEvent.aggregate([
        {
            $match: {
                ...timeMatch,
                eventType: "scroll_depth",
                $or: [
                    { pageType: { $in: ["place", "location", "guide"] } },
                    { pagePath: { $regex: "^/(places|locations|guides)/" } },
                ],
            },
        },
        {
            $group: {
                _id: {
                    slug: {
                        $cond: [
                            { $and: [{ $ne: ["$entitySlug", ""] }, { $ne: ["$entitySlug", null] }] },
                            "$entitySlug",
                            {
                                $arrayElemAt: [
                                    { $split: [{ $arrayElemAt: [{ $split: ["$pagePath", "?"] }, 0] }, "/"] },
                                    2,
                                ],
                            },
                        ],
                    },
                    milestone: "$metadata.milestone",
                },
                count: { $sum: 1 },
            },
        },
    ]).exec();

    const scrollMap = new Map();
    for (const item of scrollEvents) {
        const slug = item._id?.slug;
        const milestone = item._id?.milestone;
        if (!slug) continue;
        if (!scrollMap.has(slug)) {
            scrollMap.set(slug, { s25: 0, s50: 0, s75: 0, s100: 0 });
        }
        const data = scrollMap.get(slug);
        if (milestone === 25) data.s25 += item.count;
        if (milestone === 50) data.s50 += item.count;
        if (milestone === 75) data.s75 += item.count;
        if (milestone === 100) data.s100 += item.count;
    }

    // 3. Active Realtime Viewers on content in the last 15 minutes
    const fifteenMinsAgo = new Date(Date.now() - 15 * 60 * 1000);
    const activeContentVisitorsCount = await AnalyticsEvent.distinct("visitorHash", {
        timestamp: { $gte: fifteenMinsAgo },
        $or: [
            { pageType: { $in: ["place", "location", "guide"] } },
            { eventType: { $in: ["place_view", "location_view", "guide_view"] } },
            { pagePath: { $regex: "^/(places|locations|guides)/" } },
        ],
    }).then((hashes) => hashes.length);

    // 4. Fetch all DB places, guides, and locations to ensure complete inventory
    const [dbPlaces, dbGuides, dbLocations] = await Promise.all([
        ContentItem.find({ kind: "place" })
            .select("title slug status location metrics publishedAt")
            .populate("location", "name slug")
            .lean()
            .exec(),
        ContentItem.find({ kind: "guide" })
            .select("title slug status location metrics publishedAt")
            .populate("location", "name slug")
            .lean()
            .exec(),
        Location.find({})
            .select("name slug type status address metrics")
            .lean()
            .exec(),
    ]);

    const placeEventsMap = new Map();
    const guideEventsMap = new Map();
    const locationEventsMap = new Map();

    let totalContentViews = 0;
    const allVisitorsSet = new Set();
    let totalContentDuration = 0;
    let totalDurationCount = 0;
    let totalSearchReferrals = 0;
    let totalDirectReferrals = 0;
    let totalSocialReferrals = 0;

    for (const ev of contentEvents) {
        const { kind, slug } = ev._id || {};
        if (!slug) continue;
        const cleanSlug = slug.split(/[?#]/)[0].toLowerCase().trim();
        const views = ev.views || 0;
        const uniqueVisitors = ev.uniqueVisitors ? ev.uniqueVisitors.length : 0;
        const avgDuration = ev.durationCount > 0 ? Math.round(ev.totalDuration / ev.durationCount) : 0;

        totalContentViews += views;
        if (Array.isArray(ev.uniqueVisitors)) {
            for (const v of ev.uniqueVisitors) allVisitorsSet.add(v);
        }
        totalContentDuration += ev.totalDuration || 0;
        totalDurationCount += ev.durationCount || 0;
        totalSearchReferrals += ev.searchReferrals || 0;
        totalDirectReferrals += ev.directReferrals || 0;
        totalSocialReferrals += ev.socialReferrals || 0;

        const record = {
            views,
            uniqueVisitors,
            avgDuration,
            searchReferrals: ev.searchReferrals || 0,
            directReferrals: ev.directReferrals || 0,
            socialReferrals: ev.socialReferrals || 0,
            title: ev.lastTitle || cleanSlug,
        };

        if (kind === "place") placeEventsMap.set(cleanSlug, record);
        else if (kind === "guide") guideEventsMap.set(cleanSlug, record);
        else if (kind === "location") locationEventsMap.set(cleanSlug, record);
    }

    function getAdRpmPotential(views, avgDuration, scroll75) {
        if (avgDuration >= 50 || views >= 20 || scroll75 >= 5) {
            return {
                level: "high",
                label: "High Ad RPM",
                color: "emerald",
                badge: "🟢 High",
                tip: "Strong reading dwell time maximizes Google Active View ad impressions.",
            };
        }
        if (avgDuration >= 20 || views >= 5 || scroll75 >= 2) {
            return {
                level: "medium",
                label: "Moderate RPM",
                color: "amber",
                badge: "🟡 Medium",
                tip: "Good baseline engagement. Adding in-article display units will boost revenue.",
            };
        }
        return {
            level: "emerging",
            label: "Emerging",
            color: "slate",
            badge: "⚪ Emerging",
            tip: "Traffic building up. Ready for ad placements once search volume increases.",
        };
    }

    const places = dbPlaces.map((p) => {
        const stats = placeEventsMap.get(p.slug) || {
            views: 0,
            uniqueVisitors: 0,
            avgDuration: 0,
            searchReferrals: 0,
            directReferrals: 0,
            socialReferrals: 0,
        };
        const scrolls = scrollMap.get(p.slug) || { s25: 0, s50: 0, s75: 0, s100: 0 };
        const lifetimeViews = Math.max(
            (p.metrics?.lifetimeViews || 0) + (p.metrics?.baselineViewsOffset || 0),
            stats.views
        );
        const rpmPotential = getAdRpmPotential(stats.views, stats.avgDuration, scrolls.s75);

        return {
            id: p._id.toString(),
            kind: "place",
            title: p.title,
            slug: p.slug,
            locationName: p.location?.name || "Nashik Region",
            status: p.status || "published",
            views: stats.views,
            uniqueVisitors: stats.uniqueVisitors,
            lifetimeViews,
            avgDuration: stats.avgDuration,
            scrolls,
            rpmPotential,
            liveUrl: `/places/${p.slug}`,
        };
    });

    for (const [slug, stats] of placeEventsMap.entries()) {
        if (!places.some((p) => p.slug === slug)) {
            const scrolls = scrollMap.get(slug) || { s25: 0, s50: 0, s75: 0, s100: 0 };
            places.push({
                id: `dynamic-${slug}`,
                kind: "place",
                title: stats.title || slug,
                slug,
                locationName: "Nashik Region",
                status: "published",
                views: stats.views,
                uniqueVisitors: stats.uniqueVisitors,
                lifetimeViews: stats.views,
                avgDuration: stats.avgDuration,
                scrolls,
                rpmPotential: getAdRpmPotential(stats.views, stats.avgDuration, scrolls.s75),
                liveUrl: `/places/${slug}`,
            });
        }
    }
    places.sort((a, b) => b.views - a.views || b.lifetimeViews - a.lifetimeViews);

    const guides = dbGuides.map((g) => {
        const stats = guideEventsMap.get(g.slug) || {
            views: 0,
            uniqueVisitors: 0,
            avgDuration: 0,
            searchReferrals: 0,
            directReferrals: 0,
            socialReferrals: 0,
        };
        const scrolls = scrollMap.get(g.slug) || { s25: 0, s50: 0, s75: 0, s100: 0 };
        const lifetimeViews = Math.max(
            (g.metrics?.lifetimeViews || 0) + (g.metrics?.baselineViewsOffset || 0),
            stats.views
        );
        const rpmPotential = getAdRpmPotential(stats.views, stats.avgDuration, scrolls.s75);

        return {
            id: g._id.toString(),
            kind: "guide",
            title: g.title,
            slug: g.slug,
            locationName: g.location?.name || "Nashik District",
            status: g.status || "published",
            views: stats.views,
            uniqueVisitors: stats.uniqueVisitors,
            lifetimeViews,
            avgDuration: stats.avgDuration,
            scrolls,
            rpmPotential,
            liveUrl: `/guides/${g.slug}`,
        };
    });

    for (const [slug, stats] of guideEventsMap.entries()) {
        if (!guides.some((g) => g.slug === slug)) {
            const scrolls = scrollMap.get(slug) || { s25: 0, s50: 0, s75: 0, s100: 0 };
            guides.push({
                id: `dynamic-${slug}`,
                kind: "guide",
                title: stats.title || slug,
                slug,
                locationName: "Nashik District",
                status: "published",
                views: stats.views,
                uniqueVisitors: stats.uniqueVisitors,
                lifetimeViews: stats.views,
                avgDuration: stats.avgDuration,
                scrolls,
                rpmPotential: getAdRpmPotential(stats.views, stats.avgDuration, scrolls.s75),
                liveUrl: `/guides/${slug}`,
            });
        }
    }
    guides.sort((a, b) => b.views - a.views || b.lifetimeViews - a.lifetimeViews);

    const locations = dbLocations.map((loc) => {
        const stats = locationEventsMap.get(loc.slug) || {
            views: 0,
            uniqueVisitors: 0,
            avgDuration: 0,
            searchReferrals: 0,
            directReferrals: 0,
            socialReferrals: 0,
        };
        const lifetimeViews = Math.max(
            (loc.metrics?.lifetimeViews || 0) + (loc.metrics?.baselineViewsOffset || 0),
            stats.views
        );
        const rpmPotential = getAdRpmPotential(stats.views, stats.avgDuration, 0);

        return {
            id: loc._id.toString(),
            kind: "location",
            title: loc.name,
            slug: loc.slug,
            locationName: loc.address?.taluka || loc.address?.district || "Nashik",
            type: loc.type || "town",
            status: loc.status || "active",
            views: stats.views,
            uniqueVisitors: stats.uniqueVisitors,
            lifetimeViews,
            avgDuration: stats.avgDuration,
            rpmPotential,
            liveUrl: `/locations/${loc.slug}`,
        };
    });

    for (const [slug, stats] of locationEventsMap.entries()) {
        if (!locations.some((l) => l.slug === slug)) {
            locations.push({
                id: `dynamic-${slug}`,
                kind: "location",
                title: stats.title || slug,
                slug,
                locationName: "Nashik",
                type: "town",
                status: "active",
                views: stats.views,
                uniqueVisitors: stats.uniqueVisitors,
                lifetimeViews: stats.views,
                avgDuration: stats.avgDuration,
                rpmPotential: getAdRpmPotential(stats.views, stats.avgDuration, 0),
                liveUrl: `/locations/${slug}`,
            });
        }
    }
    locations.sort((a, b) => b.views - a.views || b.lifetimeViews - a.lifetimeViews);

    const totalPlaceViews = places.reduce((sum, p) => sum + p.views, 0);
    const totalLocationViews = locations.reduce((sum, l) => sum + l.views, 0);
    const totalGuideViews = guides.reduce((sum, g) => sum + g.views, 0);

    const overallAvgReadingTime =
        totalDurationCount > 0 ? Math.round(totalContentDuration / totalDurationCount) : 0;

    const totalReferrals = totalSearchReferrals + totalDirectReferrals + totalSocialReferrals;
    const trafficSources = {
        search: totalReferrals > 0 ? Math.round((totalSearchReferrals / totalReferrals) * 100) : 0,
        direct: totalReferrals > 0 ? Math.round((totalDirectReferrals / totalReferrals) * 100) : 0,
        social: totalReferrals > 0 ? Math.round((totalSocialReferrals / totalReferrals) * 100) : 0,
        other:
            totalReferrals > 0
                ? Math.max(
                      0,
                      100 -
                          (Math.round((totalSearchReferrals / totalReferrals) * 100) +
                              Math.round((totalDirectReferrals / totalReferrals) * 100) +
                              Math.round((totalSocialReferrals / totalReferrals) * 100))
                  )
                : 0,
    };

    return {
        summary: {
            totalContentViews,
            totalUniqueVisitors: allVisitorsSet.size,
            totalPlaceViews,
            totalLocationViews,
            totalGuideViews,
            overallAvgReadingTime,
            activeRealtimeVisitors: activeContentVisitorsCount,
            trafficSources,
            totalPlacesCount: places.length,
            totalLocationsCount: locations.length,
            totalGuidesCount: guides.length,
        },
        places,
        locations,
        guides,
    };
}
