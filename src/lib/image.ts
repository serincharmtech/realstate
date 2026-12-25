// Plain <img> everywhere (no next/image): Cloudinary and Unsplash resize on
// their own servers, so phones on slow data only download what they need.

/** URL resized to `width`; with `ratio`, cropped to height = width × ratio. */
export function img(url: string, width: number, ratio?: number): string {
  const height = ratio ? Math.round(width * ratio) : undefined;
  if (url.includes('res.cloudinary.com') && url.includes('/upload/')) {
    const t = height ? `c_fill,g_auto,w_${width},h_${height}` : `c_limit,w_${width}`;
    return url.replace('/upload/', `/upload/f_auto,q_auto,${t}/`);
  }
  if (url.startsWith('https://images.unsplash.com/')) {
    const q = `w=${width}&q=70&auto=format&fit=crop${height ? `&h=${height}` : ''}`;
    return `${url.split('?')[0]}?${q}`;
  }
  return url;
}

export function imgSrcSet(url: string, widths: number[], ratio?: number): string {
  return widths.map((w) => `${img(url, w, ratio)} ${w}w`).join(', ');
}

/** Hosts allowed by the CSP in next.config.mjs. Keep the two in step. */
export const isAllowedPhoto = (url: string) => /^https:\/\/(res\.cloudinary\.com|images\.unsplash\.com)\/[^\s"'<>]+$/.test(url);
