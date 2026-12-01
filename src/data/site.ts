/**
 * Social media and contact details shown on the site (footer, menu, video page).
 * Change a link here and it updates everywhere.
 */
export const SOCIAL_LINKS = {
  youtube: 'https://www.youtube.com/@CreativeCornerTamil',
  /** "Thirukkural" playlist */
  playlist: 'https://youtube.com/playlist?list=PLWBMZK97f4Ew',
  instagram: 'https://www.instagram.com/isaiyil.thirukkural/',
  facebook: 'https://www.facebook.com/profile.php?id=61596153747050',
};

/** Opens a direct message to the page in the Instagram / Messenger app. */
export const MESSAGE_LINKS = {
  instagram: 'https://ig.me/m/isaiyil.thirukkural',
  facebook: 'https://m.me/61596153747050',
};

/** Public contact address (forwarded to the owner's inbox by Cloudflare Email Routing). */
export const CONTACT_EMAIL = 'contact@isaikural.com';

/**
 * iPhone app on the App Store. Fill in the numeric app id (from the App Store link
 * https://apps.apple.com/app/id<NUMBER>) and the site shows an "App Store" link and the
 * iPhone smart banner on every page. Leave it empty to hide them.
 */
export const IOS_APP_ID = '6837872033';
export const IOS_APP_URL = IOS_APP_ID ? `https://apps.apple.com/app/id${IOS_APP_ID}` : '';
