export async function GET() {
  return new Response(null, {
    status: 301,
    headers: {
      Location:
        "https://adstxt-ssp.pubfuture.com/site/6ae37645be5c0e003f88d352/www.gaavconnect.in/ads.txt",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}

