'use client';

/** Refined C exploration. Uses the same saved layouts, renderer and editor as admin. */
import * as React from 'react';
import { SiteLink } from '@/components/navigation';
import { useRouter } from 'next/navigation';
import {
  BlockWord,
  C,
  COLLECTION_PALETTES,
  collectionPalette,
  EDITORIAL_STRIPES,
  ChunkyButton,
  PatternBg,
  PreviewImage,
  StarSvg,
  TypographyCanvas,
  normalizeWordLayout,
  lighten,
  useCenteredReveal,
  type PatternVariant,
  type WordLayoutInput,
} from '@joey/ui';
import { SECTIONS, type SiteContent, type SectionSlug } from '@joey/content';
import { useLocale } from '@/i18n';

type Layout = Required<WordLayoutInput>;
type DividerName = 'GALLERY' | 'CREATE';
const HERO_BG = C.pageBlue;
const MAIN_BG = EDITORIAL_STRIPES;
const CHARACTERS = ['art', 'app', 'video', 'handbook', 'website', 'poster', 'report'];
const DIVIDER_SKINS = {
  GALLERY: { above: HERO_BG, below: MAIN_BG, face: lighten(C.pageBlue, 0.18), edge: C.pageBlue },
  CREATE: { above: MAIN_BG, below: C.pinkDeep, face: lighten(C.pinkDeep, 0.18), edge: C.pinkDeep },
};

function useCopy() {
  const { locale } = useLocale();
  return (en: string, zh: string) => (locale === 'zh' ? zh : en);
}

function previews(content: SiteContent, slug: SectionSlug) {
  return content.sections[slug].blocks.flatMap((block) =>
    block.type === 'videos'
      ? block.items.flatMap((item) =>
          item.image
            ? [item.image]
            : item.videoId
              ? [`https://i.ytimg.com/vi/${item.videoId}/hqdefault.jpg`]
              : [],
        )
      : (block.images ?? []),
  );
}

function FrontendPattern({
  variant = 'gallery',
  color = C.pageBlue,
  opacity = 0.09,
}: {
  variant?: PatternVariant;
  color?: string;
  opacity?: number;
}) {
  const id = React.useId().replace(/:/g, '');
  return (
    <PatternBg
      id={`c-pattern-${id}`}
      variant={variant}
      color={color}
      opacity={opacity}
      scale={0.85}
      style={{ zIndex: -1 }}
    />
  );
}

function EditableDivider({ word, layout }: { word: DividerName; layout: Layout }) {
  const skin = DIVIDER_SKINS[word];
  return (
    <div className="gc-divider" aria-hidden="true" data-divider={word}>
      <div
        className="gc-divider-above"
        style={{
          height: `${layout.boundaryFrac * 100}%`,
          background: skin.above,
        }}
      />
      <div
        className="gc-divider-below"
        style={{
          top: `${layout.boundaryFrac * 100}%`,
          background: skin.below,
        }}
      />
      <BlockWord word={word} layout={layout} color={skin.face} borderColor={skin.edge} />
    </div>
  );
}

function CollectionLink({
  slug,
  className,
  children,
}: {
  slug: SectionSlug;
  className: string;
  children: React.ReactNode;
}) {
  const { t } = useLocale();
  const copy = useCopy();
  const section = SECTIONS.find((item) => item.slug === slug)!;
  const palette = COLLECTION_PALETTES[slug];
  const action =
    slug === 'websites' || slug === 'apps' ? copy('Visit', '访问') : copy('Explore', '探索');
  return (
    <SiteLink
      className={`${className} gc-collection-link`}
      href={section.path}
      data-scroll-card
      style={
        {
          '--collection-top': palette.top,
          '--collection-bottom': palette.bottom,
          '--collection-ink': palette.ink,
        } as React.CSSProperties
      }
      aria-label={`${action} ${t(section.title)}`}
    >
      <FrontendPattern variant="portfolio" color="#fff" opacity={0.22} />
      <div className="gc-compact-heading">
        <h3>{t(section.title)}</h3>
        <img src={section.character} alt="" loading="lazy" decoding="async" />
      </div>
      <div className="gc-collection-details" data-scroll-details>
        <div className="gc-collection-details-inner">
          <div className={`${className} gc-card-layout`}>{children}</div>
        </div>
      </div>
    </SiteLink>
  );
}

function CollectionMenu({ content }: { content: SiteContent }) {
  const copy = useCopy();
  const { t } = useLocale();
  const arts = previews(content, 'arts');
  return (
    <div className="gc-menu">
      <CollectionLink slug="arts" className="gc-art-feature gc-pattern">
        <div className="gc-art-intro">
          <h3>
            {copy('Arts', '画作')}
            <span className="gc-squiggle" />
          </h3>
          <p>{t(SECTIONS.find((item) => item.slug === 'arts')!.blurb)}</p>
          <img
            className="gc-art-mascot"
            src="/titles/character_art.png"
            alt=""
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="gc-art-spread">
          {arts.slice(0, 3).map((src, index) => (
            <div key={src} className={`gc-print gc-print-${index}`}>
              <PreviewImage
                deferUntilReveal
                icon="palette"
                errorLabel={copy('Image unavailable', '图片暂时无法加载')}
                sizes="(max-width: 760px) 28vw, 280px"
                src={src}
                alt={
                  [
                    copy('Renaissance', '文艺复兴'),
                    copy('Cubism', '立体主义'),
                    copy('Modernism', '现代主义'),
                  ][index]
                }
                loading="lazy"
                decoding="async"
              />
              <span>
                {
                  [
                    copy('Renaissance', '文艺复兴'),
                    copy('Cubism', '立体主义'),
                    copy('Modernism', '现代主义'),
                  ][index]
                }
              </span>
            </div>
          ))}
        </div>
      </CollectionLink>

      <div className="gc-project-pair">
        <CollectionLink slug="apps" className="gc-app-feature gc-pattern">
          <div className="gc-project-title">
            <h3>{copy('Apps', '程序')}</h3>
          </div>
          <div className="gc-app-stage">
            <img src="/titles/character_app.png" alt="" loading="lazy" decoding="async" />
            <span className="gc-note gc-note-one">{copy('What if…?', '如果……？')}</span>
            <span className="gc-note gc-note-two">{copy('Let’s build it!', '做出来吧！')}</span>
            <StarSvg size={42} color={C.paper} />
          </div>
          <p>{t(SECTIONS.find((item) => item.slug === 'apps')!.blurb)}</p>
        </CollectionLink>
        <CollectionLink slug="websites" className="gc-web-feature gc-pattern">
          <div className="gc-project-title">
            <h3>{copy('Websites', '网站')}</h3>
          </div>
          <div className="gc-browser-preview">
            <span className="gc-browser-bar" aria-hidden="true">
              <i />
              <i />
              <i />
              <span>joeyhou / websites</span>
            </span>
            <PreviewImage
              deferUntilReveal
              icon="browser"
              fit="cover"
              errorLabel={copy('Image unavailable', '图片暂时无法加载')}
              sizes="(max-width: 760px) calc(100vw - 80px), 640px"
              src={previews(content, 'websites')[0]}
              alt={copy('Consulting company website', '咨询公司网站')}
              loading="lazy"
              decoding="async"
            />
          </div>
          <img
            className="gc-web-mascot"
            src="/titles/character_website.png"
            alt=""
            loading="lazy"
            decoding="async"
          />
          <p>{t(SECTIONS.find((item) => item.slug === 'websites')!.blurb)}</p>
        </CollectionLink>
      </div>

      <div className="gc-extra-pair">
        <CollectionLink slug="posters" className="gc-large-feature gc-posters gc-pattern">
          <div className="gc-feature-heading">
            <h3>{copy('Posters', '海报')}</h3>
            <img src="/titles/character_poster.png" alt="" loading="lazy" decoding="async" />
          </div>
          <div className="gc-poster-wall">
            {previews(content, 'posters')
              .slice(0, 2)
              .map((src, i) => (
                <div key={src}>
                  <span className="gc-paper-tape" aria-hidden="true" />
                  <PreviewImage
                    deferUntilReveal
                    icon="poster"
                    errorLabel={copy('Image unavailable', '图片暂时无法加载')}
                    src={src}
                    alt={copy(`Poster preview ${i + 1}`, `海报预览 ${i + 1}`)}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              ))}
          </div>
          <p>{t(SECTIONS.find((item) => item.slug === 'posters')!.blurb)}</p>
        </CollectionLink>
        <CollectionLink slug="handbooks" className="gc-large-feature gc-handbooks gc-pattern">
          <div className="gc-feature-heading">
            <h3>{copy('Handbooks', '手册')}</h3>
            <img src="/titles/character_handbook.png" alt="" loading="lazy" decoding="async" />
          </div>
          <div className="gc-book-shelf">
            {previews(content, 'handbooks')
              .slice(0, 2)
              .map((src, i) => (
                <div key={src}>
                  <PreviewImage
                    deferUntilReveal
                    icon="book"
                    errorLabel={copy('Image unavailable', '图片暂时无法加载')}
                    src={src}
                    alt={copy(`Handbook preview ${i + 1}`, `手册预览 ${i + 1}`)}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              ))}
          </div>
          <p>{t(SECTIONS.find((item) => item.slug === 'handbooks')!.blurb)}</p>
        </CollectionLink>
      </div>
      <CollectionLink slug="videos" className="gc-large-feature gc-videos gc-pattern">
        <div className="gc-video-intro">
          <h3>{copy('Videos', '视频')}</h3>
          <p>{t(SECTIONS.find((item) => item.slug === 'videos')!.blurb)}</p>
          <img src="/titles/character_video.png" alt="" loading="lazy" decoding="async" />
        </div>
        <div className="gc-film-strip">
          {previews(content, 'videos')
            .slice(0, 3)
            .map((src, i) => (
              <div key={src}>
                <div className="gc-film-image">
                  <PreviewImage
                    deferUntilReveal
                    icon="film"
                    fit="cover"
                    errorLabel={copy('Image unavailable', '图片暂时无法加载')}
                    sizes={
                      i === 0
                        ? '(max-width: 760px) calc(100vw - 80px), 640px'
                        : '(max-width: 760px) 40vw, 320px'
                    }
                    src={src}
                    alt={copy(`Video preview ${i + 1}`, `视频预览 ${i + 1}`)}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <span className="gc-film-caption">
                  {copy('MOTION & STORIES', '影像与故事')}
                  <b>0{i + 1}</b>
                </span>
              </div>
            ))}
        </div>
      </CollectionLink>
      <CollectionLink slug="reports" className="gc-large-feature gc-reports gc-pattern">
        <div className="gc-report-intro">
          <h3>{copy('Reports', '报告')}</h3>
          <p>{t(SECTIONS.find((item) => item.slug === 'reports')!.blurb)}</p>
          <img src="/titles/character_report.png" alt="" loading="lazy" decoding="async" />
        </div>
        <div className="gc-report-pages">
          {previews(content, 'reports')
            .slice(0, 3)
            .map((src, i) => (
              <div key={src}>
                <span className="gc-report-tab">
                  {copy('FIELD NOTES', '研究笔记')} / 0{i + 1}
                </span>
                <PreviewImage
                  deferUntilReveal
                  icon="report"
                  errorLabel={copy('Image unavailable', '图片暂时无法加载')}
                  sizes="(max-width: 760px) 28vw, 280px"
                  src={src}
                  alt={copy(`Report preview ${i + 1}`, `报告预览 ${i + 1}`)}
                  loading="lazy"
                  decoding="async"
                />
              </div>
            ))}
        </div>
      </CollectionLink>
    </div>
  );
}

function LetterLab({
  layouts,
  setLayouts,
  reset,
}: {
  layouts: Record<DividerName, Layout>;
  setLayouts: React.Dispatch<React.SetStateAction<Record<DividerName, Layout>>>;
  reset: () => void;
}) {
  const [word, setWord] = React.useState<DividerName>('GALLERY');
  const router = useRouter();
  return (
    <details className="gc-letter-lab">
      <summary>
        Adjust lettering <span aria-hidden="true">↗</span>
      </summary>
      <div className="gc-letter-panel">
        <div className="gc-letter-panel-head">
          <div>
            <p className="gp-eyebrow">LIVE DESIGN PREVIEW</p>
            <h2>Place every letter.</h2>
          </div>
          <select
            aria-label="Separator to adjust"
            value={word}
            onChange={(event) => setWord(event.target.value as DividerName)}
          >
            <option>GALLERY</option>
            <option>CREATE</option>
          </select>
        </div>
        <p className="gc-letter-help">
          The outline blends into the{' '}
          {word === 'GALLERY' ? 'blue hero above' : 'pink section below'}. Keep the dashed section
          edge inside a continuous band of letters, including both page edges. Hide guides to check
          the join.
        </p>
        <TypographyCanvas
          key={word}
          word={word}
          layout={layouts[word]}
          onChange={(layout) => setLayouts((previous) => ({ ...previous, [word]: layout }))}
          {...DIVIDER_SKINS[word]}
        />
        <div className="gc-letter-panel-footer">
          <span>Preview changes stay in this page. Use the admin editor to save.</span>
          <button type="button" onClick={reset}>
            Reset preview
          </button>
          <button type="button" onClick={() => router.refresh()}>
            Reload saved layouts
          </button>
          <a href="http://localhost:3000/typography" target="_blank" rel="noreferrer">
            Open saved-layout editor ↗
          </a>
        </div>
      </div>
    </details>
  );
}

export function VariantC({ content }: { content: SiteContent }) {
  const copy = useCopy();
  const collectionsRef = useCenteredReveal();
  const initial = React.useMemo(
    () => ({
      GALLERY: normalizeWordLayout('GALLERY', content.home.wordLayout),
      CREATE: normalizeWordLayout('CREATE', content.home.secondaryWordLayout),
    }),
    [content.home.wordLayout, content.home.secondaryWordLayout],
  );
  const [layouts, setLayouts] = React.useState(initial);
  React.useEffect(() => {
    setLayouts(initial);
  }, [initial]);
  return (
    <>
      <section className="gp-index-hero gc-hero gc-pattern" id="top">
        <FrontendPattern variant="portfolio" color="#fff" opacity={0.18} />
        <div className="gp-index-title gc-pattern">
          <p className="gp-eyebrow">
            {copy('A PERSONAL COLLECTION BY JOEY HOU', '小猴同学的个人作品集')}
          </p>
          <h1>
            <span>{copy('Art.', '画画。')}</span>
            <span>{copy('Play.', '玩乐。')}</span>
            <span>{copy('Create.', '创造。')}</span>
          </h1>
          <p>
            {copy(
              'Follow your curiosity. There’s a little of everything here.',
              '跟着好奇心走，这里什么都有一点。',
            )}
          </p>
          <ChunkyButton href="#collection" variant="white" dir="down">
            {copy('Find something good', '发现有趣的作品')}
          </ChunkyButton>
        </div>
        <div className="gp-index-art gc-pattern">
          <div className="gc-character-cloud" aria-hidden="true">
            {CHARACTERS.map((name, index) => (
              <img
                key={name}
                src={`/titles/character_${name}.png`}
                alt=""
                style={{
                  ['--float-delay' as string]: `${index * -1.3}s`,
                  ['--float-duration' as string]: `${6 + (index % 3)}s`,
                }}
              />
            ))}
          </div>
        </div>
      </section>
      <EditableDivider word="GALLERY" layout={layouts.GALLERY} />
      <section id="collection" className="gc-index gc-pattern">
        <div className="gp-container">
          <div className="gc-index-heading">
            <div>
              <p className="gp-eyebrow">{copy('THE COMPLETE INDEX', '完整作品索引')}</p>
              <h2>
                {copy('Where shall', '从哪里')}
                <br />
                <span>{copy('we start?', '开始呢？')}</span>
              </h2>
              <p>
                {copy(
                  'Drawn, designed, written, and built. Pick whatever catches your eye.',
                  '画出来的、设计的、写下的、搭建的。挑一个你喜欢的吧。',
                )}
              </p>
            </div>
            <span className="gc-index-doodle" aria-hidden="true">
              ↘
            </span>
          </div>
          <div ref={collectionsRef} className="gc-collections">
            <CollectionMenu content={content} />
            <div className="gc-menu gc-custom-menu">
              {content.categories
                ?.filter((s) => !SECTIONS.some((builtIn) => builtIn.slug === s.slug))
                .map((s) => {
                  const palette = collectionPalette(s.slug, s.palette);
                  return (
                    <SiteLink
                      key={s.slug}
                      href={s.path}
                      className="gc-custom-category gc-collection-link"
                      data-scroll-card
                      aria-label={`${copy('Explore', '探索')} ${copy(s.title.en, s.title.zh)}`}
                      style={
                        {
                          '--collection-top': palette.top,
                          '--collection-bottom': palette.bottom,
                          '--collection-ink': palette.ink,
                        } as React.CSSProperties
                      }
                    >
                      <FrontendPattern variant="portfolio" color="#fff" opacity={0.2} />
                      <div className="gc-compact-heading">
                        <h3>{copy(s.title.en, s.title.zh)}</h3>
                        <img src={s.character} alt="" loading="lazy" decoding="async" />
                      </div>
                      <div className="gc-collection-details" data-scroll-details>
                        <div className="gc-collection-details-inner">
                          <div className="gc-custom-category gc-card-layout">
                            <div>
                              <p className="gp-eyebrow">{s.word}</p>
                              <h3>{copy(s.title.en, s.title.zh)}</h3>
                              <p>{copy(s.blurb.en, s.blurb.zh)}</p>
                            </div>
                            <img src={s.character} alt="" loading="lazy" decoding="async" />
                          </div>
                        </div>
                      </div>
                    </SiteLink>
                  );
                })}
            </div>
          </div>
        </div>
      </section>
      <EditableDivider word="CREATE" layout={layouts.CREATE} />
      <section className="gp-index-note gc-about gc-pattern">
        <FrontendPattern variant="portfolio" color="#fff" opacity={0.22} />
        <div className="gc-outro-cloud" aria-hidden="true">
          {CHARACTERS.map((name, index) => (
            <img
              key={name}
              src={`/titles/character_${name}.png`}
              alt=""
              loading="lazy"
              decoding="async"
              style={{ ['--outro-delay' as string]: `${index * -3}s` }}
            />
          ))}
        </div>
        <div className="gc-about-copy">
          <p className="gp-eyebrow">{copy('ON PAPER & ON SCREEN', '在纸上，也在屏幕上')}</p>
          <h2>{copy('Same curiosity. Different canvas.', '一样的好奇，不一样的画布。')}</h2>
          <p>
            {copy(
              'Some ideas become drawings. Others become apps, handbooks, or films. This is where I keep them all.',
              '有些灵感变成画，有些变成程序、手册或视频。它们都被收藏在这里。',
            )}
          </p>
        </div>
      </section>
      {process.env.NODE_ENV !== 'production' && (
        <LetterLab layouts={layouts} setLayouts={setLayouts} reset={() => setLayouts(initial)} />
      )}
    </>
  );
}
