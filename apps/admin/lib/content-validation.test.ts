import { describe, expect, it } from 'vitest';
import { SEED_CONTENT, SECTIONS } from '@joey/content';
import { validateContent, validateCategory } from './content-validation';

describe('publish validation', () => {
  it('accepts every existing document', () => {
    expect(validateContent('home', SEED_CONTENT.home)).toBeNull();
    expect(validateContent('chrome', SEED_CONTENT.chrome)).toBeNull();
    for (const s of SECTIONS)
      expect(validateContent(s.slug, SEED_CONTENT.sections[s.slug])).toBeNull();
  });
  it('accepts added projects, subsections, galleries and videos', () => {
    const title = { en: 'New project', zh: '新项目' };
    expect(
      validateContent('apps', {
        slug: 'apps',
        title,
        blocks: [
          { id: 'project', type: 'intro', title, role: 'project' },
          {
            id: 'child',
            type: 'intro',
            title,
            role: 'subsection',
            body: { en: ['Details'], zh: ['详情'] },
          },
          { id: 'images', type: 'gallery', images: ['https://example.com/image.jpg'] },
          { id: 'videos', type: 'videos', title, items: [{ id: 'movie', title, videoId: 'abc' }] },
        ],
      }),
    ).toBeNull();
  });
  it('rejects duplicate IDs, invalid links and impossible letter crops', () => {
    const section = structuredClone(SEED_CONTENT.sections.apps);
    section.blocks.push(section.blocks[0]!);
    expect(validateContent('apps', section)).toMatch(/unique ID/);
    section.blocks.pop();
    section.wordLayout = { clipLeft: 0.8, clipRight: 0.2 };
    expect(validateContent('apps', section)).toMatch(/positive width/);
    delete section.wordLayout;
    const first = section.blocks[0]!;
    if (first.type === 'intro')
      first.links = [{ label: { en: 'Bad', zh: '坏' }, href: 'javascript:alert(1)' }];
    expect(validateContent('apps', section)).toMatch(/http/);
  });
  it('rejects incomplete bilingual content and malformed media', () => {
    expect(
      validateContent('apps', { slug: 'apps', title: { en: 'Only' }, blocks: [] }),
    ).not.toBeNull();
    const section = structuredClone(SEED_CONTENT.sections.apps);
    section.blocks.push({ id: 'broken', type: 'gallery', images: null } as never);
    expect(validateContent('apps', section)).not.toBeNull();
  });
});

describe('custom categories', () => {
  const category = {
    slug: 'photography',
    title: { en: 'Photography', zh: '摄影' },
    blurb: { en: '', zh: '' },
    word: 'PHOTOS',
    palette: 'blue',
    character: '/titles/character_art.png',
  };
  it('accepts a new category and its persisted document', () => {
    expect(validateCategory(category)).toBeNull();
    expect(
      validateContent('photography', {
        slug: 'photography',
        title: category.title,
        blocks: [],
        meta: { ...category, path: '/photography' },
      }),
    ).toBeNull();
  });
  it.each(['admin', 'api', 'home', '../apps', 'Hello World'])(
    'reserves unsafe or application URLs: %s',
    (slug) => {
      expect(validateCategory({ ...category, slug })).not.toBeNull();
    },
  );
  it('rejects unsupported words and unsafe character URLs', () => {
    expect(validateCategory({ ...category, word: '中文' })).not.toBeNull();
    expect(validateCategory({ ...category, character: 'javascript:alert(1)' })).not.toBeNull();
    expect(validateCategory({ ...category, palette: 'gold' })).not.toBeNull();
  });
});
