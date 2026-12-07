'use client';

import * as React from 'react';
import {
  BlockWordBackdrop,
  C,
  collectionPalette,
  collectionStripes,
  CharacterFloat,
  PatternBg,
  SectionHeading,
  blockWordMetrics,
  lighten,
} from '@joey/ui';
import type { ChromeContent, SectionContent, SectionMeta, WordLayout } from '@joey/content';
import { useLocale } from '@/i18n';
import { SectionContentPrototype } from './section-content-prototype';

function PageHero({ meta, wordLayout }: { meta: SectionMeta; wordLayout?: WordLayout }) {
  const { t } = useLocale();
  const title = t(meta.title);
  const word = meta.word;
  // The giant word is crossed by the hero/band boundary at the layout's
  // boundaryFrac height; its tops rise this far into the hero.
  const { riseVw, topInsetVw } = blockWordMetrics(word, wordLayout);
  const palette = collectionPalette(meta.slug, meta.palette);
  const background = `linear-gradient(180deg, ${palette.top} 0%, ${palette.bottom} calc(100% - ${riseVw - topInsetVw}vw - 16px), ${palette.bottom} 100%)`;

  return (
    <section style={{ position: 'relative', overflow: 'hidden', background }}>
      <PatternBg
        id={`jg-hero-${meta.slug}`}
        variant="portfolio"
        scale={0.85}
        color="#FFFFFF"
        opacity={0.18}
        style={{
          maskImage: `linear-gradient(180deg, #000 calc(100% - ${riseVw}vw - 80px), transparent calc(100% - ${riseVw}vw))`,
        }}
      />

      {/* The original section title (white on the section palette) + mascot. No generated
          kickers, intros, or nav buttons. */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: 24,
          maxWidth: 1152,
          margin: '0 auto',
          width: '100%',
          padding: `clamp(44px, 6vw, 76px) 24px calc(${riseVw - topInsetVw}vw + clamp(8px, 1vw, 16px))`,
        }}
      >
        <SectionHeading
          line1={title}
          tone="light"
          align="left"
          accentColor={C.paper}
          squiggleColor="#FFFFFF"
          style={{ marginBottom: 0 }}
        />
        <div style={{ flexShrink: 0, pointerEvents: 'none' }}>
          <CharacterFloat
            src={meta.character}
            size={200}
            rotation={4}
            className="jg-pagehero-char"
            eager
          />
        </div>
      </div>
    </section>
  );
}

/* Giant decorative English word acting as the section separator: the
   boundary crosses it at the layout's boundaryFrac and the page edges cut
   through it at the layout's clip lines — all adjustable in the admin
   typography editor. Faces are slightly lighter than the hero's solid
   lower edge; borders match that edge so the letters merge into the hero. */
function WordSeparator({ meta, wordLayout }: { meta: SectionMeta; wordLayout?: WordLayout }) {
  const { t } = useLocale();
  const word = meta.word;
  const riseVw = blockWordMetrics(word, wordLayout).riseVw;
  const edgeColor = collectionPalette(meta.slug, meta.palette).bottom;
  return (
    <div style={{ position: 'relative', zIndex: 3, margin: `calc(-${riseVw}vw) 0 0` }}>
      <BlockWordBackdrop
        word={word}
        color={lighten(edgeColor, 0.18)}
        shadowColor={edgeColor}
        bevel
        layout={wordLayout}
        ariaLabel={t(meta.title)}
        parallax={0}
        style={{ padding: 0, overflow: 'visible', position: 'relative' }}
      />
    </div>
  );
}

export function SectionPage({
  meta,
  section,
}: {
  meta: SectionMeta;
  section: SectionContent;
  chrome: ChromeContent;
}) {
  return (
    <div
      className="gallery-section-page"
      style={{ '--section-stripes': collectionStripes(meta.slug, meta.palette) } as React.CSSProperties}
    >
      <PageHero meta={{ ...meta, title: section.title }} wordLayout={section.wordLayout} />
      <WordSeparator meta={meta} wordLayout={section.wordLayout} />
      <SectionContentPrototype section={section} />
    </div>
  );
}
