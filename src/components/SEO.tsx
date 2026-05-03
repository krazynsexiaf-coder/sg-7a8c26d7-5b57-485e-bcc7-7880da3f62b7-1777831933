import Head from "next/head";

interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
}

export function SEO({
  title = "ChooSolv - AI-Powered DIY Task Guides & Repair Solutions",
  description = "Snap a photo, get instant AI-generated step-by-step guides for any DIY task. Complete materials lists, cost estimates, and professional quotes. Perfect for homeowners, landlords, and DIY enthusiasts.",
  image = "https://www.choosolv.com/og-image.png",
  url = "https://www.choosolv.com"
}: SEOProps) {
  const fullTitle = title.includes("ChooSolv") ? title : `${title} | ChooSolv`;
  
  return (
    <Head>
      {/* Primary Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="title" content={fullTitle} />
      <meta name="description" content={description} />
      <meta name="keywords" content="DIY guide, home repair, task management, AI repair guide, materials list, home maintenance, landlord tools, contractor quotes, step-by-step instructions, home improvement" />
      
      {/* Open Graph / Facebook */}
      <meta property="og:type" content="website" />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:site_name" content="ChooSolv" />
      
      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={url} />
      <meta property="twitter:title" content={fullTitle} />
      <meta property="twitter:description" content={description} />
      <meta property="twitter:image" content={image} />
      
      {/* Additional Meta Tags */}
      <meta name="robots" content="index, follow" />
      <meta name="language" content="English" />
      <meta name="author" content="ChooSolv" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta httpEquiv="Content-Type" content="text/html; charset=utf-8" />
      
      {/* Canonical URL */}
      <link rel="canonical" href={url} />
    </Head>
  );
}

// Fragment version for static use in _document.tsx
export function SEOElements({
  title = "ChooSolv - AI-Powered DIY Task Guides & Repair Solutions",
  description = "Snap a photo, get instant AI-generated step-by-step guides for any DIY task. Complete materials lists, cost estimates, and professional quotes. Perfect for homeowners, landlords, and DIY enthusiasts.",
  image = "https://www.choosolv.com/og-image.png",
  url = "https://www.choosolv.com"
}: SEOProps) {
  const fullTitle = title.includes("ChooSolv") ? title : `${title} | ChooSolv`;
  
  return (
    <>
      <title>{fullTitle}</title>
      <meta name="title" content={fullTitle} />
      <meta name="description" content={description} />
      <meta name="keywords" content="DIY guide, home repair, task management, AI repair guide, materials list, home maintenance, landlord tools, contractor quotes, step-by-step instructions, home improvement" />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:site_name" content="ChooSolv" />
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={url} />
      <meta property="twitter:title" content={fullTitle} />
      <meta property="twitter:description" content={description} />
      <meta property="twitter:image" content={image} />
      <meta name="robots" content="index, follow" />
      <meta name="language" content="English" />
      <meta name="author" content="ChooSolv" />
      <link rel="canonical" href={url} />
    </>
  );
}
