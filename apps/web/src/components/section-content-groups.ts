import type { PageBlock, SectionContent } from '@joey/content';

export type SectionPanel = {
  block: PageBlock;
  title: SectionContent['title'];
  background: 'striped' | 'colored';
  showHeading: boolean;
  mediaOnly: boolean;
};

// These legacy intro blocks are editions within Admission-pedia, not new projects.
const HANDBOOK_EDITIONS = new Set([
  'admission-pedia-simplified-2025',
  'admission-pedia-english-2019',
  'admission-pedia-traditional-2019',
  'admission-pedia-simplified-2019',
]);

/** Stripes introduce projects; their media and subsections live on color. */
export function sectionPanels(section: SectionContent): SectionPanel[] {
  let projectTitle = section.title;
  return section.blocks.flatMap((block): SectionPanel[] => {
    const main =
      block.type === 'intro' &&
      block.role !== 'subsection' &&
      (block.role === 'project' ||
        !(section.slug === 'handbooks' && HANDBOOK_EDITIONS.has(block.id)));
    if (main) {
      projectTitle = block.title ?? section.title;
      const intro: SectionPanel = {
        block,
        title: projectTitle,
        background: 'striped',
        showHeading: true,
        mediaOnly: false,
      };
      return block.images?.length
        ? [intro, { ...intro, background: 'colored', showHeading: false, mediaOnly: true }]
        : [intro];
    }
    const title = block.title ?? projectTitle;
    const repeatedTitle = title.en === projectTitle.en && title.zh === projectTitle.zh;
    return [
      {
        block,
        title,
        background: 'colored',
        showHeading: !!block.title && !repeatedTitle,
        mediaOnly: false,
      },
    ];
  });
}
