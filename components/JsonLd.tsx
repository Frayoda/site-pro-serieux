import { getCompanyName, getSiteUrl } from "@/lib/site";

export function JsonLd() {
  const company = getCompanyName();
  const url = getSiteUrl();

  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: company,
        url,
      },
      {
        "@type": "WebSite",
        name: company,
        url,
        inLanguage: "fr-FR",
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
