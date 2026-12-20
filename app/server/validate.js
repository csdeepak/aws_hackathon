// One place for the server's input rules.
export const RECIPE_ID = /^[a-z0-9-]{3,64}$/;
export const VIDEO_TYPES = ['.mp4', '.mov', '.webm', '.m4v'];

export function slugify(title) {
  const slug = String(title ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64)
    .replace(/-+$/g, '');
  return slug.length >= 3 ? slug : `recipe-${Date.now()}`;
}

export function cleanTitle(title) {
  return String(title ?? '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 80);
}
