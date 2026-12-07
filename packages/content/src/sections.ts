import type { SectionMeta, SectionSlug } from './types';

export const SECTIONS: (SectionMeta & { slug: SectionSlug })[] = [
  {
    slug: 'apps',
    path: '/apps',
    word: 'APPS',
    character: '/titles/character_app.png',
    hue: 'red',
    buttonIndex: 1,
    buttonImage: {
      en: '/buttons/button_homepage_en_1.png',
      zh: '/buttons/button_homepage_cn_1.png',
    },
    title: { en: 'Apps', zh: '程序' },
    blurb: {
      en: 'An iOS AR app that recreates the functionality of sticky notes on smartphones.',
      zh: '利用 AR 技术，在智能手机上再现便利贴的功能。',
    },
  },
  {
    slug: 'arts',
    path: '/arts',
    word: 'ARTS',
    character: '/titles/character_art.png',
    hue: 'yellow',
    buttonIndex: 2,
    buttonImage: {
      en: '/buttons/button_homepage_en_2.png',
      zh: '/buttons/button_homepage_cn_2.png',
    },
    title: { en: 'Arts', zh: '画作' },
    blurb: {
      en: 'Chinese characters meet Western art, plus travel journals from a summer in Italy.',
      zh: '汉字与西方经典艺术，以及意大利画图游记。',
    },
  },
  {
    slug: 'handbooks',
    path: '/handbooks',
    word: 'BOOKS',
    character: '/titles/character_handbook.png',
    hue: 'green',
    buttonIndex: 3,
    buttonImage: {
      en: '/buttons/button_homepage_en_3.png',
      zh: '/buttons/button_homepage_cn_3.png',
    },
    title: { en: 'Handbooks', zh: '手册' },
    blurb: {
      en: "Admission-Pedia handbooks for the CityU–Columbia Joint Bachelor's Degree Program, and a choir music tutorial textbook.",
      zh: '城大–哥大双联学士学位项目《报读百科》，以及合唱团音乐教材。',
    },
  },
  {
    slug: 'posters',
    path: '/posters',
    word: 'POSTERS',
    character: '/titles/character_poster.png',
    hue: 'blue',
    buttonIndex: 4,
    buttonImage: {
      en: '/buttons/button_homepage_en_4.png',
      zh: '/buttons/button_homepage_cn_4.png',
    },
    title: { en: 'Posters', zh: '海报' },
    blurb: {
      en: 'A capstone project poster and years of class bulletin board designs.',
      zh: '毕业设计项目海报与中学班级板报设计。',
    },
  },
  {
    slug: 'reports',
    path: '/reports',
    word: 'REPORTS',
    character: '/titles/character_report.png',
    hue: 'red',
    buttonIndex: 5,
    buttonImage: {
      en: '/buttons/button_homepage_en_5.png',
      zh: '/buttons/button_homepage_cn_5.png',
    },
    title: { en: 'Reports', zh: '报告' },
    blurb: {
      en: 'Featured coursework from Columbia University.',
      zh: '哥伦比亚大学课程作业精选。',
    },
  },
  {
    slug: 'videos',
    path: '/videos',
    word: 'VIDEOS',
    character: '/titles/character_video.png',
    hue: 'yellow',
    buttonIndex: 6,
    buttonImage: {
      en: '/buttons/button_homepage_en_6.png',
      zh: '/buttons/button_homepage_cn_6.png',
    },
    title: { en: 'Videos', zh: '视频' },
    blurb: {
      en: 'A video essay, orientation videos, and a music course creative project.',
      zh: '简介视频、迎新视频与音乐课创意项目。',
    },
  },
  {
    slug: 'websites',
    path: '/websites',
    word: 'SITES',
    character: '/titles/character_website.png',
    hue: 'green',
    buttonIndex: 7,
    buttonImage: {
      en: '/buttons/button_homepage_en_7.png',
      zh: '/buttons/button_homepage_cn_7.png',
    },
    title: { en: 'Websites', zh: '网站' },
    blurb: {
      en: 'Websites built for a consulting company, music theory learning, and Columbia China Forum.',
      zh: '为咨询公司、乐理学习和哥伦比亚中国论坛搭建的网站。',
    },
  },
];

export const SECTION_SLUGS: SectionSlug[] = SECTIONS.map((s) => s.slug);

export const SECTION_BY_SLUG: Record<SectionSlug, SectionMeta> = Object.fromEntries(
  SECTIONS.map((s) => [s.slug, s]),
) as Record<SectionSlug, SectionMeta>;
