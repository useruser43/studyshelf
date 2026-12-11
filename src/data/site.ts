// Site-wide settings. Edit here, not in the pages.

export const site = {
  name: 'StudyLedge',
  tagline: 'Search the web or jump straight to the best study sites.',
  description:
    'StudyLedge is a study start page: one search bar and a ledge of the best free study sites.',
  supportEmail: 'support@studyledge.com',
};

// Adsterra units. Native + Social Bar: studyledge.com units (2026-12-10).
// Banners: still the old site's units until new studyledge.com banner codes are added.
// Ads only load on these hostnames, so local dev and preview URLs never show ads
// (prevents accidental invalid traffic on your Adsterra account).
export const ads = {
  enabledHosts: ['studyledge.com', 'www.studyledge.com'],
  banner728: {
    key: 'fc1ad9486d646132115aab08842b39f1',
    width: 728,
    height: 90,
    src: 'https://bauval.org/22/fc1ad9486d646132115aab08842b39f1',
  },
  banner320: {
    key: '78207749b234fdb5b06ac5e8a26d59fa',
    width: 320,
    height: 50,
    src: 'https://bauval.org/22/78207749b234fdb5b06ac5e8a26d59fa',
  },
  native: {
    src: 'https://bauval.org/21/3c343823404d9e83a87c7c149d72b8b4',
    container: 'container-3c343823404d9e83a87c7c149d72b8b4',
  },
  socialBar: 'https://bauval.org/14/5d21f979ca00dc3efa61e544b885bf26',
};
