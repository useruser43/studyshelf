// Site-wide settings. Edit here, not in the pages.

export const site = {
  name: 'StudyLedge',
  tagline: 'Search the web or jump straight to the best study sites.',
  description:
    'StudyLedge is a study start page: one search bar and a ledge of the best free study sites.',
  supportEmail: 'support@studyledge.com',
};

// Adsterra units, all for studyledge.com (native 2026-12-10, banners 2026-12-11).
// The Social Bar was removed 2026-12-12 (it showed a full-screen scam/adult ad) and came back the same day,
// boxed: SocialBar.astro keeps it in a small corner frame with our own close button.
// Every unit runs inside a sandboxed frame (public/ad-frame.html, used by AdBanner, NativeAd and SocialBar) so an ad can
// never cover, redirect or pop up over the page; only a click opens a new tab.
// Ads only load on these hostnames, so local dev and preview URLs never show ads
// (prevents accidental invalid traffic on your Adsterra account).
export const ads = {
  enabledHosts: ['studyledge.com', 'www.studyledge.com'],
  // No ads for visitors whose device clock is set to a European time zone:
  // EU/UK law would need a cookie-consent banner for them, and nearly all
  // visitors are in the US. Remove the entry to show ads there too.
  skipTimeZones: ['Europe/'],
  banner728: {
    key: 'be0c5558d7aaa6cddaf782f99deafee8',
    width: 728,
    height: 90,
    src: 'https://bauval.org/22/be0c5558d7aaa6cddaf782f99deafee8',
  },
  banner320: {
    key: '2051b7d3b4bfd96d6d664dbb4a68ec38',
    width: 320,
    height: 50,
    src: 'https://bauval.org/22/2051b7d3b4bfd96d6d664dbb4a68ec38',
  },
  native: {
    src: 'https://bauval.org/21/3c343823404d9e83a87c7c149d72b8b4',
    container: 'container-3c343823404d9e83a87c7c149d72b8b4',
  },
  // Break Room pages only. Never load this script straight into a page: only through SocialBar.astro.
  socialBar: { key: '5d21f979ca00dc3efa61e544b885bf26' },
};
