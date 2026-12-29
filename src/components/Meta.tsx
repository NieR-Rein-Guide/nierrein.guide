"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type JSX } from "react";
import { meta as defaultMeta, SITE_URL } from "@config/constants";

interface MetaProps {
  title?: string;
  description?: string;
  url?: string;
  cover?: string;
}

interface MetaTagsProps extends MetaProps {
  currentUrl: string;
}

function MetaTags({
  title,
  description,
  currentUrl,
  cover,
}: MetaTagsProps): JSX.Element {
  const metaTitle = title || defaultMeta.title;
  const metaDescription = description || defaultMeta.description;
  const metaImage = cover || defaultMeta.cover;

  return (
    <>
      <title>
        {title ? `${metaTitle} - ${defaultMeta.title}` : defaultMeta.title}
      </title>
      <meta name="description" content={metaDescription} />

      {/* Open Graph */}
      <meta property="og:type" content="website" />
      {metaImage && <meta property="og:image" content={metaImage} />}
      <meta property="og:title" content={metaTitle} />
      <meta property="og:url" content={currentUrl} />
      <meta property="og:description" content={metaDescription} />

      {/* Twitter */}
      <meta property="twitter:url" content={currentUrl} />
      <meta property="twitter:title" content={metaTitle} />
      <meta property="twitter:description" content={metaDescription} />
      <meta property="twitter:image" content={metaImage} />
      <meta
        name="twitter:card"
        content={metaImage ? "summary_large_image" : "summary"}
      />
    </>
  );
}

export default function Meta(props: MetaProps): JSX.Element {
  const pathname = usePathname();
  const fallbackUrl = props.url || `${SITE_URL}${pathname}`;
  const [currentUrl, setCurrentUrl] = useState(fallbackUrl);

  // Search params are only known in the browser on prerendered routes. Keep the
  // metadata itself in the static HTML, then refine its URL after hydration.
  useEffect(() => {
    const query = window.location.search;
    setCurrentUrl(
      props.url || `${SITE_URL}${window.location.pathname}${query}`
    );
  });

  return <MetaTags {...props} currentUrl={currentUrl} />;
}
