import { Html, Head, Main, NextScript } from "next/document";
import { SEOElements } from "@/components/SEO";

export default function Document() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "ChooSolv",
    "applicationCategory": "UtilitiesApplication",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    },
    "description": "AI-powered DIY task guides and repair solutions. Get instant step-by-step instructions, materials lists, and professional quotes for any home repair or improvement project.",
    "operatingSystem": "Web Browser",
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.8",
      "ratingCount": "1250"
    },
    "featureList": [
      "AI-generated repair guides",
      "Photo-based task analysis",
      "Complete materials lists with costs",
      "Professional service quotes",
      "Maintenance workflow management",
      "Professional contractor marketplace"
    ]
  };

  return (
    <Html lang="en">
      <Head>
        <SEOElements />
        <link rel="icon" href="/favicon.ico" />
        <meta name="theme-color" content="#4299E1" />
        
        {/* Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </Head>
      <body className="antialiased">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
