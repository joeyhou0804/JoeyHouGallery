'use client';

/** Journal-style collection pages, continuing homepage direction C. */
import * as React from 'react';
import {
  BtnArrow,
  collectionPalette,
  EDITORIAL_PALETTES,
  EditorialGallery,
  DocumentReader,
  EditorialHeading,
  EditorialVideoCard,
  PatternBg,
  WaveDivider,
} from '@joey/ui';
import type { PageBlock, SectionContent } from '@joey/content';
import { useLocale } from '@/i18n';
import { sectionPanels } from './section-content-groups';
import './section-content-prototype.css';

const PALETTES = [EDITORIAL_PALETTES.pink, EDITORIAL_PALETTES.mint, EDITORIAL_PALETTES.blue];

export function SectionContentPrototype({ section }: { section: SectionContent }) {
  const { t, locale } = useLocale();
  const panels = sectionPanels(section);
  const hero = collectionPalette(section.slug, section.meta?.palette);
  const heroIndex = PALETTES.indexOf(hero);
  let contentIndex = 0;
  const palettes = panels.map((panel) =>
    panel.background === 'striped'
      ? hero
      : PALETTES[(heroIndex + 1 + contentIndex++) % PALETTES.length]!,
  );
  const copy = (en: string, zh: string) => (locale === 'zh' ? zh : en);
  const format =
    section.slug === 'apps' || section.slug === 'websites'
      ? 'screen'
      : section.slug === 'arts'
        ? 'art'
        : 'document';
  const labels = {
    unavailable: copy('Image unavailable', '图片暂时无法加载'),
    open: format === 'art' ? copy('View artwork', '查看画作') : copy('View image', '查看大图'),
    page: format === 'screen' ? copy('Preview', '预览') : copy('Page', '页'),
    browse: copy(
      'Drag or swipe to browse · Select an image to see it full size',
      '拖动或滑动浏览 · 点击图片查看大图',
    ),
  };
  const titleOf = (block: PageBlock) => (block.title ? t(block.title) : t(section.title));

  return (
    <div className="gallery-projects">
      {panels.map((panel, index) => {
        const first = panel.block;
        const blocks = [first];
        const title = t(panel.title);
        const palette = palettes[index]!;
        return (
          <section
            key={`${first.id}-${panel.background}`}
            className={`gallery-project gallery-project-${panel.background}`}
            aria-label={title}
            style={
              {
                '--section-top': palette.top,
                '--section-bottom': palette.bottom,
                '--editorial-ink': palette.ink,
              } as React.CSSProperties
            }
          >
            {panel.background === 'colored' && (
              <PatternBg
                id={`project-${section.slug}-${first.id}`}
                variant="portfolio"
                scale={0.85}
                opacity={0.2}
                color="#FFFFFF"
              />
            )}
            <div className="gallery-project-inner">
              {panel.showHeading && (
                <EditorialHeading
                  title={title}
                  date={first.type !== 'videos' ? first.time : undefined}
                >
                  {first.type !== 'videos' &&
                    first.body &&
                    t(first.body).map((text, i) => <p key={i}>{text}</p>)}
                </EditorialHeading>
              )}
              {blocks.map((block) => {
                const blockTitle = block.title ? titleOf(block) : title;
                return (
                  <div
                    className="gallery-project-media"
                    key={block.id}
                    data-content-block={block.id}
                  >
                    {!panel.mediaOnly && block.type === 'intro' && block.links?.length ? (
                      <div className="gallery-project-links">
                        {block.links.map((link) => (
                          <a
                            className="jg-gallery-action"
                            key={link.href}
                            href={link.href}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {t(link.label)}
                            <BtnArrow size={18} />
                          </a>
                        ))}
                      </div>
                    ) : null}
                    {panel.background === 'colored' &&
                      (block.type === 'videos' ? (
                        <div
                          className={`jg-editorial-videos${block.items.length === 1 ? ' jg-editorial-videos-single' : ''}`}
                        >
                          {block.items.map((item) => (
                            <EditorialVideoCard
                              key={item.id}
                              videoId={item.videoId || ''}
                              title={t(item.title)}
                              year={item.year}
                              description={item.description ? t(item.description) : undefined}
                              body={item.body ? t(item.body) : undefined}
                              links={item.links?.map((link) => ({
                                href: link.href,
                                label: t(link.label),
                              }))}
                            />
                          ))}
                        </div>
                      ) : (
                        <GalleryMedia
                          reader={section.slug === 'reports' || section.slug === 'handbooks'}
                          locale={locale}
                          images={(block.images ?? []).map((src, i) => ({
                            src,
                            alt:
                              block.type === 'gallery' && block.captions?.[i]
                                ? t(block.captions[i]!)
                                : `${blockTitle} ${i + 1}`,
                            caption:
                              block.type === 'gallery' && block.captions?.[i]
                                ? t(block.captions[i]!)
                                : `${labels.page} ${String(i + 1).padStart(2, '0')}`,
                          }))}
                          label={blockTitle}
                          labels={labels}
                          format={format}
                          mode={
                            block.type === 'gallery' &&
                            (block.layout === 'centered-single' ||
                              block.layout === 'centered-stacked')
                              ? 'stack'
                              : (block.images?.length ?? 0) > 8 ||
                                  (block.type === 'gallery' && block.layout === 'carousel')
                                ? 'rail'
                                : (block.images?.length ?? 0) === 1
                                  ? 'stack'
                                  : 'prints'
                          }
                        />
                      ))}
                  </div>
                );
              })}
            </div>
            {index === panels.length - 1 ? null : panels[index + 1]!.background === 'striped' ? (
              <div className="gallery-project-colored-end" aria-hidden="true" />
            ) : (
              <WaveDivider fill={palettes[index + 1]!.top} />
            )}
          </section>
        );
      })}
    </div>
  );
}

function GalleryMedia({
  reader,
  locale,
  ...props
}: React.ComponentProps<typeof EditorialGallery> & { reader: boolean; locale: string }) {
  return reader ? (
    <DocumentReader
      images={props.images}
      label={props.label}
      locale={locale === 'zh' ? 'zh' : 'en'}
    />
  ) : (
    <EditorialGallery {...props} />
  );
}
