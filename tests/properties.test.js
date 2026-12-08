import test from "node:test";
import assert from "node:assert/strict";
import {
  buildGoogleMapsEmbedUrl,
  buildGoogleMapsHref,
  buildPropertyInquiryWhatsappUrl,
  buildPropertyWhatsappShareUrl,
  detectVideoSourceType,
  extractCoordinatesFromInput,
  extractYouTubeVideoId,
  getYouTubeEmbedUrl,
  slugifyPropertyTitle,
} from "../lib/properties/helpers.js";
import { propertyCreateSchema, propertyUpdateSchema } from "../lib/properties/validation.js";
import { createSignedVideoUpload, VIDEO_UPLOAD_PURPOSES } from "../lib/cloudinary/upload-signature.js";

test("slugifyPropertyTitle generates clean lowercase URL slugs", () => {
  assert.equal(
    slugifyPropertyTitle("🏞️ LAND FOR SALE – VAITARNA (4 Acres)"),
    "land-for-sale-vaitarna-4-acres"
  );
});

test("extractYouTubeVideoId and getYouTubeEmbedUrl support watch, shorts, and youtu.be links", () => {
  assert.equal(extractYouTubeVideoId("https://www.youtube.com/watch?v=dQw4w9WgXcQ"), "dQw4w9WgXcQ");
  assert.equal(extractYouTubeVideoId("https://youtu.be/dQw4w9WgXcQ"), "dQw4w9WgXcQ");
  assert.equal(extractYouTubeVideoId("https://www.youtube.com/shorts/dQw4w9WgXcQ"), "dQw4w9WgXcQ");
  assert.equal(
    getYouTubeEmbedUrl("https://youtu.be/dQw4w9WgXcQ"),
    "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0"
  );
  assert.equal(detectVideoSourceType("https://www.youtube.com/shorts/dQw4w9WgXcQ"), "youtube");
  assert.equal(
    detectVideoSourceType("https://res.cloudinary.com/demo/video/upload/v1/site.mp4"),
    "cloudinary"
  );
});

test("extractCoordinatesFromInput parses Google Maps links and raw coordinate pairs safely", () => {
  assert.deepEqual(
    extractCoordinatesFromInput("https://www.google.com/maps/@19.712345,73.512345,15z"),
    { latitude: 19.712345, longitude: 73.512345 }
  );
  assert.deepEqual(
    extractCoordinatesFromInput("https://maps.google.com/?q=19.721,73.514"),
    { latitude: 19.721, longitude: 73.514 }
  );
  assert.deepEqual(extractCoordinatesFromInput("19.721, 73.514"), {
    latitude: 19.721,
    longitude: 73.514,
  });
  assert.equal(extractCoordinatesFromInput("https://www.google.com/maps/@199.7,73.5,15z"), null);
});

test("buildGoogleMapsHref and buildGoogleMapsEmbedUrl fall back to coordinates", () => {
  const prop = {
    googleMapsUrl: "",
    coordinates: { latitude: 19.721, longitude: 73.514 },
  };
  assert.equal(
    buildGoogleMapsHref(prop),
    "https://www.google.com/maps/search/?api=1&query=19.721,73.514"
  );
  assert.equal(
    buildGoogleMapsEmbedUrl(prop),
    "https://maps.google.com/maps?q=19.721,73.514&z=15&output=embed"
  );
});

test("WhatsApp inquiry and share URLs include property details and canonical link", () => {
  const prop = {
    title: "Land for Sale – Vaitarna",
    slug: "land-for-sale-vaitarna",
    locationText: "Vaitarna, Nashik District",
    totalLand: "12 Acres",
    landForSale: "4 Acres",
    expectedPrice: "₹45 Lakh per Acre",
    negotiationLabel: "Open to Negotiation",
    specialFeature: "Beautiful Dam-Front View",
    connectivity: "Approximately 17 km from Ghoti Highway",
    contactPhone: "9373545169",
    contactWhatsapp: "919373545169",
  };
  const inquiryUrl = decodeURIComponent(buildPropertyInquiryWhatsappUrl(prop, "https://www.gaavconnect.in"));
  assert.match(inquiryUrl, /^https:\/\/wa\.me\/919373545169\?text=/);
  assert.match(inquiryUrl, /Land for Sale – Vaitarna/);
  assert.match(inquiryUrl, /https:\/\/www\.gaavconnect\.in\/properties\/land-for-sale-vaitarna/);

  const shareUrl = decodeURIComponent(buildPropertyWhatsappShareUrl(prop, "https://www.gaavconnect.in"));
  assert.match(shareUrl, /₹45 Lakh per Acre/);
  assert.match(shareUrl, /Beautiful Dam-Front View/);
});

test("propertyCreateSchema and propertyUpdateSchema validate property payloads cleanly", () => {
  const valid = propertyCreateSchema.parse({
    title: "Land for Sale – Vaitarna",
    locationText: "Vaitarna, Nashik District",
    totalLand: "12 Acres",
    landForSale: "4 Acres",
    expectedPrice: "₹45 Lakh per Acre",
    negotiationStatus: "open",
    specialFeature: "Beautiful Dam-Front View",
    connectivity: "Approximately 17 km from Ghoti Highway",
  });
  assert.equal(valid.slug, "land-for-sale-vaitarna");
  assert.equal(valid.negotiationLabel, "Open to Negotiation");

  assert.throws(() =>
    propertyUpdateSchema.parse({
      coordinates: { latitude: 19.7, longitude: null },
    })
  );
});

test("createSignedVideoUpload generates a valid Cloudinary video upload payload", () => {
  const config = {
    cloudName: "demo-cloud",
    apiKey: "123456789012345",
    apiSecret: "a-secret-that-is-long-enough",
    uploadPreset: "seo_product_signed",
  };
  const upload = createSignedVideoUpload({
    purpose: "property-video",
    config,
    now: 1_800_000_000_000,
  });
  assert.equal(upload.folder, VIDEO_UPLOAD_PURPOSES["property-video"]);
  assert.equal(upload.uploadUrl, "https://api.cloudinary.com/v1_1/demo-cloud/video/upload");
  assert.equal(upload.resourceType, "video");
  assert.throws(() =>
    createSignedVideoUpload({ purpose: "bad-purpose", config })
  );
});
