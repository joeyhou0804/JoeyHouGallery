import { SEED_CONTENT, SECTION_SLUGS } from '@joey/content';

const object = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v);
const localized = (v: unknown) => object(v) && typeof v.en === 'string' && typeof v.zh === 'string';
const strings = (v: unknown) => Array.isArray(v) && v.every((x) => typeof x === 'string');
const safeUrl = (v: unknown) =>
  typeof v === 'string' && (v === '' || /^\/(?!\/)/.test(v) || /^https?:\/\//i.test(v));

/** Reject malformed documents before they can break a public page. */
export function validateContent(key: string, data: unknown): string | null {
  if (!object(data)) return 'Content must be an object.';
  if (JSON.stringify(data).length > 2_000_000)
    return 'Content is too large. Upload images using the media library.';
  if (key === 'home') {
    if (
      !object(data.hero) ||
      !localized(data.hero.thisIs) ||
      !localized(data.hero.title) ||
      !localized(data.hero.subtitle) ||
      !object(data.hero.titleLines) ||
      !strings(data.hero.titleLines.en) ||
      !strings(data.hero.titleLines.zh)
    )
      return 'Complete the homepage title and introduction in both languages.';
    for (const name of ['pageTitle', 'logo']) if (!localized(data[name])) return `Invalid ${name}.`;
    if (
      !object(data.loading) ||
      !localized(data.loading.title) ||
      !localized(data.loading.subtitle)
    )
      return 'Invalid loading text.';
  } else if (key === 'chrome') {
    if (
      !object(data.nav) ||
      !localized(data.nav.home) ||
      !object(data.nav.sections) ||
      SECTION_SLUGS.some(
        (slug) => !localized((data.nav as { sections: Record<string, unknown> }).sections[slug]),
      )
    )
      return 'Invalid navigation labels.';
    if (
      !object(data.footer) ||
      !localized(data.footer.madeBy) ||
      !localized(data.footer.logo) ||
      !Array.isArray(data.footer.socials) ||
      data.footer.socials.some(
        (s) =>
          !object(s) ||
          !['linkedin', 'facebook', 'instagram', 'github'].includes(String(s.id)) ||
          !safeUrl(s.href),
      )
    )
      return 'Invalid footer links.';
    if (
      !object(data.ui) ||
      Object.keys(SEED_CONTENT.chrome.ui).some(
        (k) => !localized((data.ui as Record<string, unknown>)[k]),
      )
    )
      return 'Invalid interface labels.';
    if (
      !object(data.metadata) ||
      Object.keys(SEED_CONTENT.chrome.metadata).some(
        (k) => typeof (data.metadata as Record<string, unknown>)[k] !== 'string',
      )
    )
      return 'Invalid site metadata.';
  } else {
    if (
      data.meta !== undefined &&
      (validateCategory(data.meta) ||
        !object(data.meta) ||
        data.meta.slug !== key ||
        data.meta.path !== `/${key}`)
    )
      return 'Invalid category settings.';
    if (data.slug !== key || !localized(data.title) || !Array.isArray(data.blocks))
      return 'Invalid page title or sections.';
    const ids = new Set();
    for (const block of data.blocks) {
      if (!object(block) || typeof block.id !== 'string' || !block.id || ids.has(block.id))
        return 'Every section needs a unique ID.';
      ids.add(block.id);
      if (!['intro', 'gallery', 'videos'].includes(String(block.type)))
        return 'Unknown section type.';
      if ((block.type !== 'gallery' || block.title !== undefined) && !localized(block.title))
        return 'Invalid section title.';
      if (
        block.body !== undefined &&
        (!object(block.body) || !strings(block.body.en) || !strings(block.body.zh))
      )
        return 'Invalid paragraphs.';
      if (block.role !== undefined && !['project', 'subsection'].includes(String(block.role)))
        return 'Invalid section level.';
      if (
        (block.type === 'gallery' || block.images !== undefined) &&
        (!Array.isArray(block.images) || !block.images.every(safeUrl))
      )
        return 'Use image URLs or uploaded images.';
      if (
        block.layout !== undefined &&
        !['default', 'centered-single', 'centered-stacked', 'carousel'].includes(
          String(block.layout),
        )
      )
        return 'Invalid gallery layout.';
      if (
        block.captions !== undefined &&
        (!Array.isArray(block.captions) || !block.captions.every(localized))
      )
        return 'Invalid image captions.';
      if (
        block.links !== undefined &&
        (!Array.isArray(block.links) ||
          block.links.some(
            (link) => !object(link) || !localized(link.label) || !safeUrl(link.href),
          ))
      )
        return 'Links must use http, https, or a local path.';
      if (block.type === 'videos') {
        if (
          !Array.isArray(block.items) ||
          block.items.some(
            (item) =>
              !object(item) ||
              typeof item.id !== 'string' ||
              !localized(item.title) ||
              (item.description !== undefined && !localized(item.description)) ||
              (item.body !== undefined && !localized(item.body)) ||
              (item.videoId !== undefined && typeof item.videoId !== 'string') ||
              (item.image !== undefined && !safeUrl(item.image)),
          )
        )
          return 'Invalid video details.';
      }
    }
  }
  for (const name of ['wordLayout', 'secondaryWordLayout']) {
    const layout = data[name];
    if (layout === undefined) continue;
    if (!object(layout)) return 'Invalid letter layout.';
    for (const k of ['clipLeft', 'clipRight', 'boundaryFrac'])
      if (
        layout[k] !== undefined &&
        (typeof layout[k] !== 'number' ||
          !Number.isFinite(layout[k]) ||
          Number(layout[k]) < 0 ||
          Number(layout[k]) > 1)
      )
        return 'Invalid letter boundary.';
    if (Number(layout.clipRight ?? 1) <= Number(layout.clipLeft ?? 0))
      return 'Letter crop must have a positive width.';
    if (
      layout.letterX !== undefined &&
      (!Array.isArray(layout.letterX) ||
        !layout.letterX.every((v) => typeof v === 'number' && Number.isFinite(v)))
    )
      return 'Invalid letter positions.';
    if (
      layout.overRight !== undefined &&
      (!Array.isArray(layout.overRight) || !layout.overRight.every((v) => typeof v === 'boolean'))
    )
      return 'Invalid letter layers.';
  }
  return null;
}

export function validateCategory(data: unknown): string | null {
  if (!object(data)) return 'Invalid category.';
  if (
    typeof data.slug !== 'string' ||
    !/^[a-z][a-z0-9-]{1,39}$/.test(data.slug) ||
    [
      'api',
      'admin',
      'login',
      'home',
      'chrome',
      'content',
      'media',
      'settings',
      'typography',
      'favicon',
      'robots',
      'sitemap',
    ].includes(data.slug)
  )
    return 'Choose a unique URL using lowercase letters, numbers, and hyphens.';
  if (!localized(data.title) || !(data.title as { en: string }).en.trim())
    return 'Enter a category name.';
  if (!localized(data.blurb)) return 'Invalid category description.';
  if (typeof data.word !== 'string' || !/^[A-Z]{3,12}$/.test(data.word))
    return 'Use 3–12 English capital letters for the large divider.';
  if (!['pink', 'blue', 'mint'].includes(String(data.palette))) return 'Choose a category palette.';
  if (!safeUrl(data.character) || !data.character) return 'Choose a character image.';
  return null;
}
