// Site-wide settings. Edit here, not in the pages.

export const site = {
  name: 'StudyShelf',
  tagline: 'Your shelf for studying, with a Break Room for when you need to cool off.',
  description:
    'StudyShelf is a study companion with a Break Room for short, refreshing breaks.',
  supportEmail: 'support@studyshelf.org',
};

// Adsterra units (copied from the original studyshelf.org).
// Ads only load on these hostnames, so local dev and preview URLs never show ads
// (prevents accidental invalid traffic on your Adsterra account).
export const ads = {
  enabledHosts: ['studyshelf.org', 'www.studyshelf.org'],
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
    src: 'https://bauval.org/21/805d202094bf0f090893bd2cdb9fb26c',
    container: 'container-805d202094bf0f090893bd2cdb9fb26c',
  },
  socialBar: 'https://bauval.org/14/17f4f5ec106bb922cec5d05423d1f336',
};
