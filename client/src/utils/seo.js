/**
 * Lightweight Client-Side SEO & Meta Tags Manager
 * Updates document.title and Open Graph/meta description tags on route navigation.
 */
export function setPageSEO({ title, description, path = '' }) {
  if (typeof document === 'undefined') return;

  const fullTitle = title.includes('CodeLABS') ? title : `${title} • CodeLABS`;
  document.title = fullTitle;

  // Update or create meta description
  let metaDesc = document.querySelector('meta[name="description"]');
  if (!metaDesc) {
    metaDesc = document.createElement('meta');
    metaDesc.name = 'description';
    document.head.appendChild(metaDesc);
  }
  if (description) {
    metaDesc.content = description;
  }

  // Update or create Open Graph title
  let ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) {
    ogTitle.content = fullTitle;
  }

  // Update or create Open Graph description
  let ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc && description) {
    ogDesc.content = description;
  }

  // Update canonical URL if path provided
  if (path) {
    let canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.href = `https://thecodelabs.org${path.startsWith('/') ? path : `/${path}`}`;
    }
  }
}
