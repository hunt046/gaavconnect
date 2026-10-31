export const dynamic = "force-dynamic";

/**
 * Lightweight, production-grade API endpoint for accurate network speed tests.
 * GET: Handles latency ping probes and download data chunks without caching.
 * POST: Handles upload throughput measurement and instantly discards payload.
 */

// Generate deterministic pseudo-random chunk for download testing
function generateChunk(bytes) {
  const safeBytes = Math.min(Math.max(1024, bytes), 5 * 1024 * 1024); // Cap between 1KB and 5MB
  const buffer = new Uint8Array(safeBytes);
  // Fill with repeating byte patterns
  for (let i = 0; i < safeBytes; i++) {
    buffer[i] = (i * 31 + 17) & 0xff;
  }
  return buffer;
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "ping";
  const bytes = parseInt(searchParams.get("bytes") || "0", 10);

  // 1. Ultra-fast ping probe (near 0ms server overhead)
  if (type === "ping" || bytes <= 0) {
    return new Response(JSON.stringify({ ok: true, timestamp: Date.now() }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0, proxy-revalidate",
        Pragma: "no-cache",
        Expires: "0",
      },
    });
  }

  // 2. Real download data payload
  const buffer = generateChunk(bytes);
  return new Response(buffer, {
    status: 200,
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Length": buffer.byteLength.toString(),
      "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0, proxy-revalidate",
      Pragma: "no-cache",
      Expires: "0",
    },
  });
}

export async function POST(request) {
  const startTime = Date.now();
  let receivedBytes = 0;

  try {
    if (request.body) {
      const reader = request.body.getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          receivedBytes += value.byteLength;
        }
      }
    }
  } catch {
    // Stream closed or completed
  }

  const durationMs = Math.max(1, Date.now() - startTime);

  return new Response(
    JSON.stringify({
      ok: true,
      receivedBytes,
      durationMs,
      timestamp: Date.now(),
    }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
      },
    }
  );
}
