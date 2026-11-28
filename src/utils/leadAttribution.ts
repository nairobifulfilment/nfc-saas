export interface LeadAttribution {
  source: string;
  landing_page: string;
  campaign: string;
}

export function captureLeadAttribution(defaultSource: string): LeadAttribution {
  if (typeof window === 'undefined') {
    return {
      source: defaultSource,
      landing_page: '/',
      campaign: '',
    };
  }

  const params = new URLSearchParams(window.location.search);
  const utmSource = params.get('utm_source')?.trim() || '';
  const utmMedium = params.get('utm_medium')?.trim() || '';
  const utmCampaign = params.get('utm_campaign')?.trim() || '';
  const ref = params.get('ref')?.trim() || '';

  const parts: string[] = [];
  const pathWithQuery = `${window.location.pathname}${window.location.search}`.slice(0, 140);
  parts.push(`landing:${pathWithQuery}`);
  if (utmSource) parts.push(`utm_source:${utmSource}`);
  if (utmMedium) parts.push(`utm_medium:${utmMedium}`);
  if (utmCampaign) parts.push(`utm_campaign:${utmCampaign}`);
  if (ref) parts.push(`ref:${ref}`);
  if (document.referrer && !document.referrer.includes(window.location.host)) {
    try {
      const u = new URL(document.referrer);
      parts.push(`referrer:${u.hostname}`);
    } catch {
      // ignore invalid referrer
    }
  }

  return {
    source: utmSource ? `${defaultSource} (${utmSource})` : defaultSource,
    landing_page: window.location.pathname || '/',
    campaign: parts.join(' | ').slice(0, 240),
  };
}
