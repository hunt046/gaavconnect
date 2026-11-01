export const dynamic = "force-static";

export async function GET() {
  const content = [
    "# Google AdSense Publisher Record for GaavConnect",
    "google.com, pub-7778964423995383, DIRECT, f08c47fec0942fa0",
    "",
  ].join("\n");

  return new Response(content, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
