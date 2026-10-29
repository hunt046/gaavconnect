const CLOUDINARY_PREFIX_REGEX = /^https?:\/\/res\.cloudinary\.com\/[a-z0-9_-]+\/image\/upload\/(.+)$/i;

/**
 * Transforms an external Cloudinary media URL to the site's own domain reverse-proxy URL:
 * e.g., https://res.cloudinary.com/dxqpqgu8s/image/upload/v123/file.jpg
 * => https://www.gaavconnect.in/media/v123/file.jpg (or /media/v123/file.jpg in client components)
 *
 * Benefits:
 * 1. 100% same-domain image authority on gaavconnect.in
 * 2. Proper Google Image Search attribution & Search Console visibility
 * 3. Elimination of cross-domain CDN indexing delays
 * 4. Automatic Vercel Edge caching closer to Indian visitors
 */
export function toDomainImageUrl(url, siteUrl = "") {
  if (!url || typeof url !== "string") return "";
  const match = url.match(CLOUDINARY_PREFIX_REGEX);
  if (match) {
    const base = (siteUrl || (typeof window === "undefined" ? process.env.NEXT_PUBLIC_SITE_URL || "https://www.gaavconnect.in" : "")).replace(/\/$/, "");
    return base ? `${base}/media/${match[1]}` : `/media/${match[1]}`;
  }
  return url;
}
