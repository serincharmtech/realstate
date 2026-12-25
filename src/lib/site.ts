// Fixed content. Contact details, areas and home-page text are NOT here: staff
// edit those in /admin/settings (src/lib/settings.ts).
// ⚠ PLACEHOLDER name: change it here, in logo.tsx and in src/app/icon.svg.

export const SITE = { name: 'Thalo Properties', shortName: 'Thalo', nameNe: 'थलो', region: 'Udayapur' };

export const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3016';

/** What happens between liking a property and owning it. */
export const BUYING_STEPS = [
  { title: 'Visit', ne: 'अवलोकन', text: 'Walk the boundary with us and the owner. Check the road, water, electricity and neighbours.' },
  { title: 'Check the papers', ne: 'कागजात', text: 'Match the lalpurja and naksa to the plot. Confirm at the Malpot and Napi offices that nothing is owed or disputed.' },
  { title: 'Sign the baina', ne: 'बैना', text: 'Agree the price and the date in writing, with an advance and witnesses for both sides.' },
  { title: 'Register', ne: 'राजीनामा', text: 'Both sides sign at the Malpot office, taxes are paid, and the lalpurja is issued in your name.' },
];
