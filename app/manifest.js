export default function manifest() {
  return {
    name: "GaavConnect — Local Businesses & Places",
    short_name: "GaavConnect",
    description: "Discover verified local businesses, highway dhabas, farmstays, shops, healthcare, and trusted services across Ghoti, Igatpuri, and Nashik District.",
    start_url: "/",
    display: "standalone",
    background_color: "#081811",
    theme_color: "#174b35",
    icons: [
      {
        src: "/favicon-48x48.png",
        sizes: "48x48",
        type: "image/png",
      },
      {
        src: "/favicon-96x96.png",
        sizes: "96x96",
        type: "image/png",
      },
      {
        src: "/favicon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable any",
      },
      {
        src: "/logo-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable any",
      },
    ],
  };
}
