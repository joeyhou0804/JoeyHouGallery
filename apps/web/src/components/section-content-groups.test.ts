import { describe, expect, it } from 'vitest';
import { SEED_CONTENT, SECTIONS } from '@joey/content';
import { sectionPanels } from './section-content-groups';

describe('project background hierarchy', () => {
  it.each(SECTIONS.map((section) => section.slug))(
    'preserves every %s block and media item in order',
    (slug) => {
      const section = SEED_CONTENT.sections[slug];
      const panels = sectionPanels(section);
      expect(panels.filter((panel) => !panel.mediaOnly).map((panel) => panel.block)).toEqual(
        section.blocks,
      );
      const media = (block: (typeof section.blocks)[number]): unknown[] =>
        block.type === 'videos' ? block.items : (block.images ?? []);
      expect(
        panels
          .filter((panel) => panel.background === 'colored')
          .flatMap((panel) => media(panel.block)),
      ).toEqual(section.blocks.flatMap(media));
    },
  );

  it('keeps all StickyAR subsections colored after its striped introduction', () => {
    expect(
      sectionPanels(SEED_CONTENT.sections.apps).map((panel) => [panel.block.id, panel.background]),
    ).toEqual([
      ['stickyar', 'striped'],
      ['application-idea', 'colored'],
      ['high-level-overview', 'colored'],
      ['manipulation', 'colored'],
    ]);
  });

  it('treats handbook editions as children and the music textbook as a new project', () => {
    const panels = sectionPanels(SEED_CONTENT.sections.handbooks);
    expect(
      panels.filter((panel) => panel.background === 'striped').map((panel) => panel.block.id),
    ).toEqual(['admission-pedia', 'music-textbook']);
    expect(
      panels
        .filter((panel) => panel.block.id.startsWith('admission-pedia-'))
        .every((panel) => panel.background === 'colored'),
    ).toBe(true);
  });

  it('gives each website introduction stripes and its screenshots color', () => {
    expect(sectionPanels(SEED_CONTENT.sections.websites).map((panel) => panel.background)).toEqual([
      'striped',
      'colored',
      'striped',
      'colored',
      'striped',
      'colored',
    ]);
  });

  it('places an intro’s embedded media on color without repeating the heading', () => {
    const panels = sectionPanels(SEED_CONTENT.sections.arts).filter(
      (panel) => panel.block.id === 'travel-journals',
    );
    expect(panels.map((panel) => [panel.background, panel.showHeading, panel.mediaOnly])).toEqual([
      ['striped', true, false],
      ['colored', false, true],
    ]);
  });
});

it('uses the authored section level for new custom categories', () => {
  const title = { en: 'New', zh: '新' };
  const panels = sectionPanels({ slug: 'photography', title, blocks: [
    { type: 'intro', id: 'main', title, role: 'project' },
    { type: 'intro', id: 'details', title, role: 'subsection' },
    { type: 'gallery', id: 'photos', images: ['/image.png'] },
  ] });
  expect(panels.map((p) => p.background)).toEqual(['striped', 'colored', 'colored']);
});
