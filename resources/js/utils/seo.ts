export const SITE_BASE_URL = 'https://jualinn.my.id';

export function formatProductAlt(name: string, location?: string | null): string {
  const cleanLocation = (location || '').trim() || 'Kampus Indonesia';
  return `${name} dijual di ${cleanLocation} via Jualin`;
}

export function updateClientSeo(options: {
  title: string;
  description?: string;
  canonicalPath?: string;
}): void {
  if (typeof document === 'undefined') return;

  document.title = options.title;

  if (options.description) {
    let metaDesc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.name = 'description';
      document.head.appendChild(metaDesc);
    }
    metaDesc.content = options.description;
  }

  if (options.canonicalPath !== undefined) {
    const cleanPath = options.canonicalPath.startsWith('/') ? options.canonicalPath : `/${options.canonicalPath}`;
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = `${SITE_BASE_URL}${cleanPath}`;
  }
}
