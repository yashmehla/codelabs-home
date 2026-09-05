/**
 * Dynamic Apply URL Resolver
 * Dynamically prefixes 'apply.' to whatever the current domain/subdomain is,
 * allowing seamless domain migration without hardcoded hostnames.
 */
export const getApplyUrl = () => {
  if (typeof window === 'undefined') {
    return 'https://apply.codelabs.mxhl.in';
  }

  if (import.meta.env && import.meta.env.VITE_APPLY_URL) {
    return import.meta.env.VITE_APPLY_URL;
  }

  const hostname = window.location.hostname;
  const protocol = window.location.protocol || 'https:';

  // Localhost development fallback
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return 'https://apply.codelabs.mxhl.in';
  }

  // If already prefixed with apply.
  if (hostname.startsWith('apply.')) {
    return `${protocol}//${hostname}`;
  }

  // Dynamic apply subdomain on current domain
  return `${protocol}//apply.${hostname}`;
};
