export type Locale = "en" | "zh";

export type Localized<T = string> = { en: T; zh: T };

export type SectionSlug =
  | "apps"
  | "arts"
  | "handbooks"
  | "posters"
  | "reports"
  | "videos"
  | "websites";

export type Hue = "red" | "yellow" | "blue" | "green";

export type ContentLink = {
  label: Localized;
  href: string;
};

export type GalleryItem = {
  id: string;
  title: Localized;
  year?: string;
  description?: Localized;
  body?: Localized;
  image?: string;
  images?: string[];
  links?: ContentLink[];
  // YouTube video ID
  videoId?: string;
};

export type IntroBlock = {
  role?: "project" | "subsection";
  type: "intro";
  id: string;
  title: Localized;
  // year capsule text as shown on the page, e.g. '2022.04', '2014-2017', 'Course 1 - 2020'
  time?: string;
  body?: Localized<string[]>;
  links?: ContentLink[];
  images?: string[];
  accent?: Hue;
  backgroundImage?: string;
};

export type GalleryLayout =
  | "default"
  | "centered-single"
  | "centered-stacked"
  | "carousel";

export type GalleryBlock = {
  type: "gallery";
  id: string;
  title?: Localized;
  body?: Localized<string[]>;
  images: string[];
  // per-image captions, same order as `images`
  captions?: Localized[];
  time?: string;
  accent?: Hue;
  backgroundImage?: string;
  layout?: GalleryLayout;
};

export type VideosBlock = {
  type: "videos";
  id: string;
  title: Localized;
  // every item carries a `videoId` (YouTube)
  items: GalleryItem[];
};

export type PageBlock = IntroBlock | GalleryBlock | VideosBlock;

/* Layout of the giant block-letter word used as a section separator.
   Adjustable in the admin typography editor; absent fields fall back to the
   computed per-word defaults in @joey/ui (computeDefaultLayout). */
export type WordLayout = {
  // absolute x position per letter, in 1000-em font units
  letterX?: number[];
  // fraction of the word's height above the section boundary (hero/white transition)
  boundaryFrac?: number;
  // fractions of the word's full width where the page edges cut through it
  clipLeft?: number;
  clipRight?: number;
  // per junction i: true = letter i paints over its right neighbor
  overRight?: boolean[];
};

export type SectionContent = {
  slug: string;
  meta?: SectionMeta;
  title: Localized;
  // ordered content blocks as rendered top-to-bottom on the page
  blocks: PageBlock[];
  // separator word layout for this page's hero (word = section title word)
  wordLayout?: WordLayout;
};

export type SectionMeta = {
  slug: string;
  palette?: "blue" | "pink" | "mint";
  path: string;
  // giant decorative separator word on the page (always English — ornament)
  word: string;
  // character PNG shown next to the page title
  character: string;
  hue: Hue;
  // index of the homepage/footer button image (button_homepage_{en,cn}_<n>.png)
  buttonIndex: number;
  buttonImage: Localized;
  title: Localized;
  // short card description for the homepage
  blurb: Localized;
};

export type HomeContent = {
  hero: {
    thisIs: Localized;
    title: Localized;
    titleLines: Localized<string[]>;
    subtitle: Localized;
  };
  pageTitle: Localized;
  // copy shown on the loading screen
  loading: {
    title: Localized;
    subtitle: Localized;
  };
  logo: Localized;
  backgroundImage: string;
  // separator word layout for the homepage GALLERY word
  wordLayout?: WordLayout;
  // Secondary CREATE divider on the refined homepage.
  secondaryWordLayout?: WordLayout;
};

export type SocialLink = {
  id: "linkedin" | "facebook" | "instagram" | "github";
  href: string;
};

export type ChromeContent = {
  siteTitle: Localized;
  siteDescription: Localized;
  // SEO metadata from the root layout (single locale, mixed-language strings as in source)
  metadata: {
    title: string;
    description: string;
    keywords: string;
    url: string;
    siteName: string;
    twitterHandle: string;
  };
  nav: {
    home: Localized;
    sections: Record<SectionSlug, Localized>;
  };
  ui: {
    changeLanguage: Localized;
    // label of the language toggle: 'Switch to Chinese' (en) / '切换到英文' (zh)
    switchLanguage: Localized;
    switchToLight: Localized;
    switchToDark: Localized;
    visitSite: Localized;
    goToGitHub: Localized;
    defaultAlt: Localized;
    loading: Localized;
    downloadVolumeCityU: Localized;
  };
  footer: {
    madeBy: Localized;
    logo: Localized;
    socials: SocialLink[];
  };
  // language toggle button image (button_homepage_{en,cn}_8.png)
  languageButton: Localized;
  languageNames: Record<Locale, string>;
};

export type SiteContent = {
  home: HomeContent;
  sections: Record<SectionSlug, SectionContent> & Record<string, SectionContent>;
  categories?: SectionMeta[];
  chrome: ChromeContent;
};
