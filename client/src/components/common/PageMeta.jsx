import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Restore the static homepage metadata when a route changes.
export default function PageMeta({ title, description, image, noIndex = false }) {
  const { pathname } = useLocation();
  useEffect(() => {
    const previousTitle = document.title;
    const summary = document.head.querySelector('meta[name="description"]');
    const ogTitle = document.head.querySelector('meta[property="og:title"]');
    const ogDescription = document.head.querySelector('meta[property="og:description"]');
    const previousDescription = summary.content;
    if (title) document.title = title + " | Oakly";
    if (description) summary.content = description;
    ogTitle.content = document.title;
    ogDescription.content = summary.content;
    return () => {
      document.title = previousTitle;
      summary.content = previousDescription;
      ogTitle.content = previousTitle;
      ogDescription.content = previousDescription;
    };
  }, [title, description]);

  if (noIndex) return <meta name="robots" content="noindex" />;
  const url = new URL(pathname, window.location.origin).href;
  return (
    <>
      <link rel="canonical" href={url} />
      <meta property="og:url" content={url} />
      {image && <meta property="og:image" content={new URL(image, window.location.origin).href} />}
    </>
  );
}
