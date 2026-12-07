'use client';

/** PROTOTYPE: three whole-page directions on /?variant=A|B|C.
 * Question: how can giant section type join the Gallery palette to the Journal's design language?
 * A: character-led editorial. B: cover stack + horizontal gallery. C: browsable collection index.
 * Read-only, development-only; keep the current homepage intact until a direction is chosen.
 */
import * as React from 'react';
import { useRouter } from 'next/navigation';
import { SECTIONS, type SiteContent, type SectionSlug } from '@joey/content';
import { PrototypeWord, C, ChunkyButton, PrototypeSwitcher, StarSvg } from '@joey/ui';
import { useLocale } from '@/i18n';
import { VariantC } from '@/home/home-index-prototype';
import './home-prototype.css';
import './home-index-prototype.css';

const DIRECTIONS = [
  {
    key: 'A',
    name: 'The playful gallery',
    description: 'Character-led · overlapping type · pastel chapters',
  },
  {
    key: 'B',
    name: 'The cover collection',
    description: 'Cover stack · outlined type · horizontal browsing',
  },
  {
    key: 'C',
    name: 'The creative index',
    description: 'Colored dividers · varied collections · editable letters',
  },
];
const PALETTES = [C.sky, C.pink, C.mint, C.sky, C.pink, C.mint, C.sky];
type Props = { content: SiteContent };

function useCopy() {
  const { locale } = useLocale();
  return (en: string, zh: string) => (locale === 'zh' ? zh : en);
}

function firstImages(content: SiteContent, slug: SectionSlug): string[] {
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

function Thumb({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  return <img className={className} src={src} alt={alt} loading="lazy" decoding="async" />;
}

function ChapterWord({
  word,
  top,
  bottom,
  face,
  edge,
  outline = false,
}: {
  word: string;
  top: string;
  bottom: string;
  face: string;
  edge: string;
  outline?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={`gp-word ${outline ? 'gp-word-outline' : ''}`}
      style={{
        background: `linear-gradient(${top} 0 50%, ${bottom} 50% 100%)`,
        color: face,
        ['--word-edge' as string]: edge,
      }}
    >
      <PrototypeWord word={word} face={face} edge={edge} outline={outline} />
    </div>
  );
}

function Heading({
  number,
  title,
  subtitle,
  href,
  action,
}: {
  number: string;
  title: string;
  subtitle: string;
  href?: string;
  action?: string;
}) {
  return (
    <div className="gp-heading">
      <div>
        <span className="gp-eyebrow">{number}</span>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
      {href && (
        <ChunkyButton variant="white" href={href}>
          {action}
        </ChunkyButton>
      )}
    </div>
  );
}

function CategoryTiles() {
  const { t } = useLocale();
  return (
    <div className="gp-category-tiles">
      {SECTIONS.map((section, index) => (
        <a
          className="gp-category"
          href={section.path}
          key={section.slug}
          style={{ ['--tile-color' as string]: PALETTES[index] }}
        >
          <span className="gp-category-number">0{index + 1}</span>
          <img src={section.character} alt="" loading="lazy" />
          <span>{t(section.title)}</span>
          <span className="gp-category-arrow" aria-hidden="true">
            ↗
          </span>
        </a>
      ))}
    </div>
  );
}

function ArtCards({ content }: Props) {
  const copy = useCopy();
  const names = [
    copy('Renaissance', '文艺复兴'),
    copy('Cubism', '立体主义'),
    copy('Modernism', '现代主义'),
  ];
  return (
    <div className="gp-art-cards">
      {firstImages(content, 'arts')
        .slice(0, 3)
        .map((src, i) => (
          <a href="/arts" className="gp-art-card" key={src}>
            <span className="gp-tape" aria-hidden="true" />
            <Thumb src={src} alt={names[i]!} />
            <span className="gp-art-caption">
              <strong>{names[i]}</strong>
              <span aria-hidden="true">↗</span>
            </span>
            <span className="gp-card-meta">
              {copy('Chinese Characters & Western Art', '汉字与西方经典艺术')}
            </span>
          </a>
        ))}
    </div>
  );
}

function DigitalCards({ content }: Props) {
  const copy = useCopy();
  const { t } = useLocale();
  return (
    <div className="gp-digital-cards">
      {(['websites', 'apps', 'videos'] as const).map((slug, i) => {
        const meta = SECTIONS.find((section) => section.slug === slug)!;
        const title = content.sections[slug].blocks[0]?.title;
        const img = firstImages(content, slug)[0];
        return (
          <a href={meta.path} className="gp-digital-card" key={slug}>
            <div className="gp-digital-image" style={{ backgroundColor: PALETTES[i] }}>
              {img ? (
                <Thumb src={img} alt={title ? t(title) : t(meta.title)} />
              ) : (
                <img src={meta.character} alt="" />
              )}
              <span className="gp-project-pill">{t(meta.title)}</span>
            </div>
            <div className="gp-digital-copy">
              <h3>{title ? t(title) : t(meta.title)}</h3>
              <p>{t(meta.blurb)}</p>
              <strong>
                {copy('Take a look', '去看看')} <span aria-hidden="true">↗</span>
              </strong>
            </div>
          </a>
        );
      })}
    </div>
  );
}

function GalleryNote() {
  const copy = useCopy();
  return (
    <section className="gp-note gp-pattern">
      <StarSvg size={48} />
      <p className="gp-eyebrow">{copy('A LITTLE BIT OF EVERYTHING', '一点创意，一点好奇')}</p>
      <h2>{copy('Always making something.', '总有新的创作。')}</h2>
      <p>
        {copy(
          'A place for the things I draw, design, write, and build.',
          '这里收藏了我的画作、设计、文字与程序。',
        )}
      </p>
      <a href="#top" className="gp-back-top">
        {copy('Back to the top', '返回顶部')} ↑
      </a>
    </section>
  );
}

export function VariantA({ content }: Props) {
  const copy = useCopy();
  const arts = firstImages(content, 'arts');
  return (
    <>
      <section className="gp-hero-a gp-pattern" id="top">
        <div className="gp-hero-inner">
          <div className="gp-hero-copy">
            <p className="gp-eyebrow">{copy('JOEY HOU’S GALLERY', '小猴同学作品集')}</p>
            <h1>
              {copy('Little ideas.', '小小灵感，')}
              <br />
              <span>{copy('Big creations.', '大大创意。')}</span>
            </h1>
            <p>
              {copy(
                'A bit of art. A little code. A lot of curiosity. Welcome to the things I love to make.',
                '画一点画，写一点代码，带着满满的好奇心。欢迎来到我的创作天地。',
              )}
            </p>
            <div className="gp-actions">
              <ChunkyButton variant="blue" href="#collection" dir="down">
                {copy('Explore the collection', '探索作品集')}
              </ChunkyButton>
              <a className="gp-text-link" href="/arts">
                {copy('Start with the art', '先看看画作')} ↗
              </a>
            </div>
          </div>
          <div className="gp-hero-art" aria-hidden="true">
            <span className="gp-art-circle" />
            {arts[0] && <img className="gp-hero-paper gp-paper-one" src={arts[0]} alt="" />}
            {arts[1] && <img className="gp-hero-paper gp-paper-two" src={arts[1]} alt="" />}
            <img className="gp-peach" src="/titles/character_art.png" alt="" />
            <span className="gp-sticker">
              {copy('Made with', '用心创作')}
              <br />
              {copy('curiosity!', '好奇万岁！')} ✦
            </span>
            <span className="gp-drawn-star">
              <StarSvg size={54} />
            </span>
          </div>
        </div>
      </section>
      <ChapterWord word="GALLERY" top="#fff" bottom={C.sky} face="#BCEAF5" edge={C.pageBlue} />
      <section className="gp-collection gp-sky gp-pattern" id="collection">
        <div className="gp-container">
          <Heading
            number={copy('01 / PICK A LITTLE ADVENTURE', '01 / 开启创作之旅')}
            title={copy('Seven ways to explore.', '七种方式，探索创意。')}
            subtitle={copy(
              'From a sketch on paper to an idea on screen.',
              '从纸上的一笔，到屏幕上的一个想法。',
            )}
          />
          <CategoryTiles />
        </div>
      </section>
      <ChapterWord word="ARTS" top={C.sky} bottom={C.pink} face="#FFC1C5" edge={C.pinkDeep} />
      <section className="gp-feature gp-pink gp-pattern">
        <div className="gp-container">
          <Heading
            number={copy('02 / FROM THE SKETCHBOOK', '02 / 翻开画本')}
            title={copy('A different way of seeing.', '换个角度看世界。')}
            subtitle={copy(
              'Chinese characters meet Western art. A few favorites from my sketchbook.',
              '当汉字遇见西方艺术。分享几幅画本里的作品。',
            )}
            href="/arts"
            action={copy('All artwork', '全部画作')}
          />
          <ArtCards content={content} />
        </div>
      </section>
      <ChapterWord word="CREATE" top={C.pink} bottom={C.mint} face="#A4F3DD" edge={C.mintDeep} />
      <section className="gp-feature gp-mint gp-pattern">
        <div className="gp-container">
          <Heading
            number={copy('03 / IDEAS ON SCREEN', '03 / 屏幕上的灵感')}
            title={copy('Things that do things.', '让灵感动起来。')}
            subtitle={copy(
              'Websites, an AR experiment, and stories in motion.',
              '网站、AR 实验，还有会动的故事。',
            )}
          />
          <DigitalCards content={content} />
        </div>
      </section>
      <GalleryNote />
    </>
  );
}

export function VariantB({ content }: Props) {
  const copy = useCopy();
  const { t } = useLocale();
  const [active, setActive] = React.useState(1);
  const meta = SECTIONS[active]!;
  const preview = firstImages(content, meta.slug)[0];
  return (
    <>
      <section className="gp-hero-b gp-pattern" id="top">
        <div className="gp-container gp-studio-hero">
          <div className="gp-cover-stack">
            <span className="gp-back-cover gp-back-cover-one" />
            <span className="gp-back-cover gp-back-cover-two" />
            <a
              className="gp-main-cover"
              href={meta.path}
              style={{ backgroundColor: PALETTES[active] }}
            >
              <span className="gp-eyebrow">JOEY HOU / 0{active + 1}</span>
              <h2>{t(meta.title)}</h2>
              <img src={meta.character} alt="" />
              <span className="gp-cover-open">{copy('Open collection', '打开作品集')} ↗</span>
            </a>
          </div>
          <div className="gp-studio-copy">
            <p className="gp-eyebrow">
              {copy('DRAW. DESIGN. BUILD. REPEAT.', '画画。设计。编程。再来一次。')}
            </p>
            <h1>
              {copy('A collection', '我的创作')}
              <br />
              {copy('of little', '一点一滴，')}
              <br />
              <span>{copy('obsessions.', '充满热爱。')}</span>
            </h1>
            <p>
              {copy(
                'Artwork, experiments, and projects. Pick a cover and see what’s inside.',
                '画作、实验与项目。选一张封面，看看里面有什么。',
              )}
            </p>
            <div className="gp-cover-controls">
              <button
                onClick={() => setActive((active + 6) % 7)}
                aria-label={copy('Previous collection', '上一个作品集')}
              >
                ←
              </button>
              <span aria-live="polite">
                {t(meta.title)} · {active + 1} / 7
              </span>
              <button
                onClick={() => setActive((active + 1) % 7)}
                aria-label={copy('Next collection', '下一个作品集')}
              >
                →
              </button>
            </div>
          </div>
        </div>
      </section>
      <ChapterWord
        word="EXPLORE"
        top={C.purple}
        bottom={C.sky}
        face={C.sky}
        edge={C.purple}
        outline
      />
      <section className="gp-studio-browser gp-sky gp-pattern" id="collection">
        <div className="gp-container">
          <Heading
            number={copy('THE COLLECTION / 01—07', '作品集 / 01—07')}
            title={copy('What are you curious about?', '今天对什么感兴趣？')}
            subtitle={copy(
              'Choose a collection to take a closer look.',
              '选一个作品集，细细看看。',
            )}
          />
          <div
            className="gp-filter-row"
            role="group"
            aria-label={copy('Choose a collection', '选择作品集')}
          >
            {SECTIONS.map((section, i) => (
              <button key={section.slug} aria-pressed={active === i} onClick={() => setActive(i)}>
                {t(section.title)}
              </button>
            ))}
          </div>
          <div className="gp-selected-project">
            <a href={meta.path} className="gp-selected-image">
              {preview ? (
                <Thumb src={preview} alt={t(meta.title)} />
              ) : (
                <img src={meta.character} alt="" />
              )}
            </a>
            <div>
              <p className="gp-eyebrow">0{active + 1} / 07</p>
              <h2>{t(meta.title)}</h2>
              <p>{t(meta.blurb)}</p>
              <ChunkyButton href={meta.path} variant="white">
                {copy('Explore', '探索')} {t(meta.title)}
              </ChunkyButton>
            </div>
          </div>
        </div>
      </section>
      <ChapterWord
        word="ON PAPER"
        top={C.sky}
        bottom={C.pink}
        face={C.pinkDeep}
        edge={C.pinkDeep}
        outline
      />
      <section className="gp-feature gp-pink gp-pattern">
        <div className="gp-container">
          <Heading
            number={copy('A CLOSER LOOK', '走近作品')}
            title={copy('Out of the sketchbook.', '从画本里走出来。')}
            subtitle={copy(
              'Three ways to turn a character into a picture.',
              '把汉字变成画作的三种方式。',
            )}
            href="/arts"
            action={copy('All artwork', '全部画作')}
          />
          <ArtCards content={content} />
        </div>
      </section>
      <GalleryNote />
    </>
  );
}

export function HomePrototype({ content, variant }: Props & { variant: 'A' | 'B' | 'C' }) {
  const router = useRouter();
  const change = React.useCallback(
    (key: string) => {
      const params = new URLSearchParams(window.location.search);
      params.set('variant', key);
      router.replace(`/?${params.toString()}`, { scroll: false });
    },
    [router],
  );
  return (
    <div className={`gallery-prototype gp-variant-${variant}`}>
      {variant === 'A' ? (
        <VariantA content={content} />
      ) : variant === 'B' ? (
        <VariantB content={content} />
      ) : (
        <VariantC content={content} />
      )}
      <PrototypeSwitcher variants={DIRECTIONS} current={variant} onChange={change} />
    </div>
  );
}
