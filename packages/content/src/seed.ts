import type { SiteContent } from "./types";

export const SEED_CONTENT: SiteContent = {
  home: {
    wordLayout: {
      letterX: [-20, 619.3, 1191.5, 1682.4, 2199.6, 2693.8, 3156.7],
      boundaryFrac: 0.65,
      clipLeft: 0.0302,
      clipRight: 0.9207,
      overRight: [false, false, false, false, false, false, true],
    },
    hero: {
      thisIs: { en: "This is", zh: "这里是" },
      title: { en: "Joey Hou's Gallery", zh: "小猴同学作品集" },
      titleLines: {
        en: ["This is", "Joey Hou's Gallery"],
        zh: ["这里是", "小猴同学作品集"],
      },
      subtitle: {
        en: "Welcome to my gallery! Here you can find arts, videos, handbooks, and posters designed by me!",
        zh: "欢迎来到我的作品集！这里有不少我设计的画、视频、手册以及海报哦！",
      },
    },
    pageTitle: {
      en: "Welcome to Joey Hou's Gallery",
      zh: "欢迎光临小猴同学作品集",
    },
    loading: {
      title: { en: "Welcome to", zh: "欢迎来到" },
      subtitle: { en: "Joey Hou's Gallery", zh: "小猴同学作品集" },
    },
    logo: { en: "/logos/logo_en.png", zh: "/logos/logo_cn.png" },
    backgroundImage: "/backgrounds/homepage_background.png",
  },

  sections: {
    apps: {
      wordLayout: {
        letterX: [-21, 611.2, 1174.3, 1752.9],
        boundaryFrac: 0.5792,
        clipLeft: 0.0427,
        clipRight: 0.9286,
        overRight: [false, false, false, true],
      },
      slug: "apps",
      title: { en: "Apps", zh: "程序" },
      blocks: [
        {
          type: "intro",
          id: "stickyar",
          title: {
            en: "StickyAR - An iOS AR App",
            zh: "StickyAR - AR手机程序",
          },
          time: "2022.04",
          body: {
            en: [
              "This is an iOS application integrated with AR techniques. It is a group project I did as a group of 4 in Columbia University.",
              "This application is posted on my GitHub page.",
            ],
            zh: [
              "这个iOS手机程序使用了AR（增强现实）技术。我和3名哥伦比亚大学同学合作完成了这个小组项目。",
              "请前往我的GitHub查看代码。",
            ],
          },
          links: [
            {
              label: { en: "Go to my GitHub", zh: "前往我的GitHub" },
              href: "https://github.com/joeyhou0804/StickyAR",
            },
          ],
        },
        {
          type: "gallery",
          id: "application-idea",
          title: { en: "Application Idea", zh: "创作初衷" },
          body: {
            en: [
              "The idea of our iOS AR application is to recreate the functionality of sticky notes on smartphones.",
            ],
            zh: ["利用这个AR手机程序，在智能手机上再现便利贴的功能。"],
          },
          images: [
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1663653460/joeyhougallery/applications/%E6%88%AA%E5%B1%8F2022-09-19_%E4%B8%8B%E5%8D%8810.54.23_pv2ni6.png",
          ],
        },
        {
          type: "gallery",
          id: "high-level-overview",
          title: { en: "High Level Overview", zh: "程序概览" },
          body: {
            en: [
              "As a group of 4, we have assigned work for everyone based on the four sections.",
            ],
            zh: ["程序分为四个部分，大家分工合作完成。"],
          },
          images: [
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1663653460/joeyhougallery/applications/%E6%88%AA%E5%B1%8F2022-09-19_%E4%B8%8B%E5%8D%8810.54.33_upkbhu.png",
          ],
        },
        {
          type: "gallery",
          id: "manipulation",
          title: { en: "Manipulation", zh: "操作演示" },
          body: {
            en: [
              "Functions: Sticky notes creation, keyboard input, selection, deletion, texture changing, note size changing.",
            ],
            zh: [
              "程序功能包括：便利贴的创建、键盘输入、选择、删除、背景更改、便签大小更改。",
            ],
          },
          images: [
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1663653461/joeyhougallery/applications/%E6%88%AA%E5%B1%8F2022-09-19_%E4%B8%8B%E5%8D%8810.55.00_lmwf4y.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1663653460/joeyhougallery/applications/%E6%88%AA%E5%B1%8F2022-09-19_%E4%B8%8B%E5%8D%8810.55.04_kgugak.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1663653459/joeyhougallery/applications/%E6%88%AA%E5%B1%8F2022-09-19_%E4%B8%8B%E5%8D%8810.54.51_km1gfy.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1663653459/joeyhougallery/applications/%E6%88%AA%E5%B1%8F2022-09-19_%E4%B8%8B%E5%8D%8810.54.55_k0mz0g.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1663653460/joeyhougallery/applications/%E6%88%AA%E5%B1%8F2022-09-19_%E4%B8%8B%E5%8D%8810.54.38_umtn54.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1663653460/joeyhougallery/applications/%E6%88%AA%E5%B1%8F2022-09-19_%E4%B8%8B%E5%8D%8810.54.44_adhipq.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1663653461/joeyhougallery/applications/%E6%88%AA%E5%B1%8F2022-09-19_%E4%B8%8B%E5%8D%8810.55.11_eqfa2s.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1663653461/joeyhougallery/applications/%E6%88%AA%E5%B1%8F2022-09-19_%E4%B8%8B%E5%8D%8810.55.16_dxuiqf.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1663653462/joeyhougallery/applications/%E6%88%AA%E5%B1%8F2022-09-19_%E4%B8%8B%E5%8D%8810.55.07_dui1yc.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1663653462/joeyhougallery/applications/%E6%88%AA%E5%B1%8F2022-09-19_%E4%B8%8B%E5%8D%8810.55.19_nehmqs.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1663653462/joeyhougallery/applications/%E6%88%AA%E5%B1%8F2022-09-19_%E4%B8%8B%E5%8D%8810.55.28_uupbyc.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1663653462/joeyhougallery/applications/%E6%88%AA%E5%B1%8F2022-09-19_%E4%B8%8B%E5%8D%8810.55.32_uovebk.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1663653462/joeyhougallery/applications/%E6%88%AA%E5%B1%8F2022-09-19_%E4%B8%8B%E5%8D%8810.55.36_jvdkkj.png",
          ],
          layout: "carousel",
        },
      ],
    },

    arts: {
      wordLayout: {
        letterX: [-21, 611.9, 1086, 1655.4],
        boundaryFrac: 0.6643,
        clipLeft: 0.05357142857142857,
        clipRight: 0.925,
        overRight: [false, false, false, true],
      },
      slug: "arts",
      title: { en: "Arts", zh: "画作" },
      blocks: [
        {
          type: "intro",
          id: "chinese-characters",
          title: {
            en: "Chinese Characters & Western Art",
            zh: "汉字与西方经典艺术",
          },
          time: "2020.08",
          body: {
            en: ["Columbia Art Humanities Individual Creative Project"],
            zh: ["哥伦比亚大学艺术人文个人创作项目"],
          },
        },
        {
          type: "gallery",
          id: "chinese-characters-works",
          images: [
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638399168/joeyhougallery/arts/1597601129319_obvqqm.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638399153/joeyhougallery/arts/1597601129623_xu5gy3.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638399161/joeyhougallery/arts/1597601129522_rzpqgu.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638399175/joeyhougallery/arts/1597601129386_tbwdji.jpg",
          ],
          captions: [
            { en: "Renaissance", zh: "文艺复兴" },
            { en: "Cubism", zh: "立体主义" },
            { en: "Modernism", zh: "现代主义" },
            { en: "Impressionism", zh: "印象派" },
          ],
        },
        {
          type: "intro",
          id: "travel-journals",
          title: { en: "Travel Journals — Italy", zh: "意大利画图游记" },
          time: "2017.08",
          body: {
            en: ["I drew these during a summer trip to Italy with my mom."],
            zh: ["有一年夏天，我和妈妈在意大利旅游，每天都画了画图游记。"],
          },
          images: [
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638406455/joeyhougallery/arts/Trip%202017/IMG_0661_dizzso.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638406455/joeyhougallery/arts/Trip%202017/IMG_0662_sjlnsx.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638406455/joeyhougallery/arts/Trip%202017/IMG_0660_vtjmfn.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638406455/joeyhougallery/arts/Trip%202017/IMG_0663_a8nmkd.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638406455/joeyhougallery/arts/Trip%202017/IMG_0664_aqshzq.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638406455/joeyhougallery/arts/Trip%202017/IMG_0665_cpckpl.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638407305/joeyhougallery/arts/Trip%202017/IMG_0676_sqewbq.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638407306/joeyhougallery/arts/Trip%202017/IMG_0677_xro2ck.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638407306/joeyhougallery/arts/Trip%202017/IMG_0678_pcmnuo.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638407306/joeyhougallery/arts/Trip%202017/IMG_0679_kblrgh.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638407306/joeyhougallery/arts/Trip%202017/IMG_0680_uqoog8.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638428104/joeyhougallery/arts/Trip%202017/IMG_0694_vbwwn0.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638428105/joeyhougallery/arts/Trip%202017/IMG_0695_kohldb.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638428105/joeyhougallery/arts/Trip%202017/IMG_0698_f5ffks.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638428105/joeyhougallery/arts/Trip%202017/IMG_0699_ftuswv.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638428106/joeyhougallery/arts/Trip%202017/IMG_0696_gz7muc.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638428109/joeyhougallery/arts/Trip%202017/IMG_0697_aogxip.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638428409/joeyhougallery/arts/Trip%202017/IMG_0717_ksn5i4.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638428409/joeyhougallery/arts/Trip%202017/IMG_0718_g58kuo.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638428410/joeyhougallery/arts/Trip%202017/IMG_0716_vykwdm.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638428765/joeyhougallery/arts/Trip%202017/IMG_0719_al9nqd.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638428765/joeyhougallery/arts/Trip%202017/IMG_0721_tsnplr.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638428765/joeyhougallery/arts/Trip%202017/IMG_0723_sgjqek.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638428766/joeyhougallery/arts/Trip%202017/IMG_0720_jrp5th.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638428767/joeyhougallery/arts/Trip%202017/IMG_0722_jyyxsp.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638428767/joeyhougallery/arts/Trip%202017/IMG_0724_zkr3wd.jpg",
          ],
        },
      ],
    },

    handbooks: {
      wordLayout: {
        letterX: [-29, 639.1, 1287.6, 1828.9, 2472.2],
        boundaryFrac: 0.6272,
        clipLeft: 0.0439,
        clipRight: 0.9439,
        overRight: [false, false, false, false, true],
      },
      slug: "handbooks",
      title: { en: "Handbooks", zh: "手册" },
      blocks: [
        {
          type: "intro",
          id: "admission-pedia",
          title: { en: "Admission‑pedia", zh: "报读百科" },
          time: "2019‑2025",
          body: {
            en: [
              "In the first semester at Columbia, Mainland Chinese students of cohort 2017 cooperated and composed two volumes of admission handbooks.",
              "'Admission‑Pedia' covers preparation steps for the CityU–Columbia Joint Bachelor's Degree Program. It contains the necessary introduction and detailed explanations of the application process, with comments and tips from students.",
            ],
            zh: [
              "2017级的内地学生们，在到达哥伦比亚大学后的第一个学期里合作编写了两卷报读流程的参考手册。",
              "《报读百科》介绍了城大-哥大双联学士学位项目的准备步骤。手册包括了申请过程的介绍和详细说明，以及大家的经验和建议。",
            ],
          },
        },
        {
          type: "intro",
          id: "admission-pedia-simplified-2025",
          title: { en: "Simplified Chinese Version", zh: "简体中文版" },
          time: "2025",
          accent: "red",
          links: [
            {
              label: { en: "Download Volume of Columbia", zh: "下载哥大卷" },
              href: "/volume_columbia_2025_zh_cn.pdf",
            },
          ],
          images: [
            "/zh_cn_1.png",
            "/zh_cn_2.png",
            "/zh_cn_3.png",
            "/zh_cn_4.png",
            "/zh_cn_5.png",
          ],
        },
        {
          type: "intro",
          id: "admission-pedia-english-2019",
          title: { en: "English Version", zh: "英文版" },
          time: "2019",
          accent: "blue",
          backgroundImage: "/backgrounds/subsection_background_3.png",
          links: [
            {
              label: { en: "Download Volume of CityU", zh: "下载城大卷" },
              href: "/volume_cityu_2019_en.pdf",
            },
          ],
          images: [
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638409684/joeyhougallery/handbooks/Admission-pedia/English/IMG_8216.PNG_y5afkq.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638409683/joeyhougallery/handbooks/Admission-pedia/English/IMG_8217.PNG_coztwk.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638409683/joeyhougallery/handbooks/Admission-pedia/English/IMG_8218.PNG_sfmprt.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638409683/joeyhougallery/handbooks/Admission-pedia/English/IMG_8219_fmdvkz.png",
          ],
        },
        {
          type: "intro",
          id: "admission-pedia-traditional-2019",
          title: { en: "Traditional Chinese Version", zh: "繁体中文版" },
          time: "2019",
          accent: "green",
          backgroundImage: "/backgrounds/subsection_background_2.png",
          links: [
            {
              label: { en: "Download Volume of CityU", zh: "下载城大卷" },
              href: "/volume_cityu_2019_zh_hk.pdf",
            },
            {
              label: { en: "Download Volume of Columbia", zh: "下载哥大卷" },
              href: "/volume_columbia_2019_zh_hk.pdf",
            },
          ],
          images: [
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638409685/joeyhougallery/handbooks/Admission-pedia/%E7%B9%81%E4%BD%93/IMG_7702.PNG_jvmn4n.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638409683/joeyhougallery/handbooks/Admission-pedia/%E7%B9%81%E4%BD%93/IMG_7703.PNG_sg1xd8.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638409684/joeyhougallery/handbooks/Admission-pedia/%E7%B9%81%E4%BD%93/IMG_7704.PNG_l0rzap.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638409684/joeyhougallery/handbooks/Admission-pedia/%E7%B9%81%E4%BD%93/IMG_7705.PNG_cvmlj4.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638409685/joeyhougallery/handbooks/Admission-pedia/%E7%B9%81%E4%BD%93/IMG_7706.PNG_enwuh6.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638409687/joeyhougallery/handbooks/Admission-pedia/%E7%B9%81%E4%BD%93/IMG_7707.PNG_h7udmw.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638409684/joeyhougallery/handbooks/Admission-pedia/%E7%B9%81%E4%BD%93/IMG_7708.PNG_jhxa1t.png",
          ],
        },
        {
          type: "intro",
          id: "admission-pedia-simplified-2019",
          title: { en: "Simplified Chinese Version", zh: "简体中文版" },
          time: "2019",
          accent: "red",
          links: [
            {
              label: { en: "Download Volume of CityU", zh: "下载城大卷" },
              href: "/volume_cityu_2019_zh_cn.pdf",
            },
            {
              label: { en: "Download Volume of Columbia", zh: "下载哥大卷" },
              href: "/volume_columbia_2019_zh_cn.pdf",
            },
          ],
          images: [
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638409686/joeyhougallery/handbooks/Admission-pedia/%E7%AE%80%E4%BD%93/IMG_7695.PNG_h0fnln.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638409683/joeyhougallery/handbooks/Admission-pedia/%E7%AE%80%E4%BD%93/IMG_7696.PNG_utqe5e.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638409683/joeyhougallery/handbooks/Admission-pedia/%E7%AE%80%E4%BD%93/IMG_7697.PNG_npawrf.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638409683/joeyhougallery/handbooks/Admission-pedia/%E7%AE%80%E4%BD%93/IMG_7698.PNG_er8mgj.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638409684/joeyhougallery/handbooks/Admission-pedia/%E7%AE%80%E4%BD%93/IMG_7699.PNG_chhlad.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638409685/joeyhougallery/handbooks/Admission-pedia/%E7%AE%80%E4%BD%93/IMG_7700.PNG_jc51yy.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638409683/joeyhougallery/handbooks/Admission-pedia/%E7%AE%80%E4%BD%93/IMG_7701.PNG_xycp5f.png",
          ],
        },
        {
          type: "intro",
          id: "music-textbook",
          title: { en: "Music Tutorial Textbook", zh: "合唱团音乐教材" },
          time: "2018.06",
          body: {
            en: [
              "I wrote a music tutorial textbook for my choir during summer. The textbook helps newcoming members to quickly learn music theory and sheet reading.",
            ],
            zh: [
              "我在合唱团的时候，利用暑假时间给团员们编写了音乐教材，用来帮助新成员快速学习乐理和读谱。",
            ],
          },
          links: [
            {
              label: { en: "Download Textbook", zh: "下载音乐教材" },
              href: "/Music Reading Tutorial.pdf",
            },
          ],
          images: [
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638423030/joeyhougallery/handbooks/Music/IMG_4255_rwycth.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638423030/joeyhougallery/handbooks/Music/IMG_4256_ioek0q.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638423034/joeyhougallery/handbooks/Music/IMG_4257_h8k7no.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638423030/joeyhougallery/handbooks/Music/IMG_4258_jo8j9t.jpg",
          ],
        },
      ],
    },

    posters: {
      wordLayout: {
        letterX: [-31, 462, 1061.7, 1485.5, 2047.2, 2566.5, 3096.1],
        boundaryFrac: 0.62,
        clipLeft: 0.0293,
        clipRight: 0.9532,
        overRight: [true, true, true, true, true, true, true],
      },
      slug: "posters",
      title: { en: "Posters", zh: "海报" },
      blocks: [
        {
          type: "intro",
          id: "capstone",
          title: { en: "Capstone Project", zh: "毕业设计项目" },
          time: "2023.05",
          body: {
            en: [
              "In University of California Berkeley (UC Berkeley), I finished a capstone project as a part of my master degree program.",
              "One important part of the project is to design a poster so that people with no science background can easily understand our academic project details.",
            ],
            zh: [
              "在加州大学伯克利分校（伯克利）的时候，我参加过一个硕士学位项目的毕业设计。",
              "伯克利硕士项目的其中一个重要组成部分是海报的设计，目标是让没有科学背景的人也能轻松理解硕士项目的专业细节。",
            ],
          },
        },
        {
          type: "gallery",
          id: "project-poster",
          title: { en: "Project Poster", zh: "项目海报" },
          body: {
            en: [
              "I led a group of 3 and finished this poster. It contains delicately drawn explanation figures and carefully designed contents.",
            ],
            zh: [
              "我带领3人小组完成了这张海报。海报包含了精心绘制的说明图和仔细设计的内容。",
            ],
          },
          images: ["/181B-poster.png"],
          layout: "centered-single",
        },
        {
          type: "intro",
          id: "wall-newspapers",
          title: { en: "Wall Newspapers", zh: "板报" },
          time: "2014-2017",
          body: {
            en: [
              "I was in charge of designing and making class wall newspaper/bulletin boards for over 6 years. In my middle school and high school, these wall newspapers are made in huge colored papers. Some of the designs are displayed here.",
            ],
            zh: [
              "中学的六年里，我一直负责设计和制作班级板报。在我们中学，板报是用大幅彩纸制作的。这里展示我的一些设计。",
            ],
          },
        },
        {
          type: "gallery",
          id: "high-school-1",
          title: { en: "High School Design 1", zh: "高中设计1" },
          body: {
            en: [
              "A career planning themed bulletin board (background) design.",
            ],
            zh: ["职业规划主题板报（背景）设计。"],
          },
          images: [
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638407917/joeyhougallery/posters/IMG_0949_wm7cwx.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638407917/joeyhougallery/posters/IMG_0950_w7fhod.jpg",
          ],
          layout: "centered-stacked",
        },
        {
          type: "gallery",
          id: "high-school-2",
          title: { en: "High School Design 2", zh: "高中设计2" },
          body: {
            en: [
              "A friendship/classmates themed bulletin board (background) design.",
            ],
            zh: ["友谊/同学主题板报（背景）设计。"],
          },
          images: [
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638407917/joeyhougallery/posters/IMG_0953_vuilc2.jpg",
          ],
          layout: "centered-single",
        },
        {
          type: "gallery",
          id: "high-school-3",
          title: { en: "High School Design 3", zh: "高中设计3" },
          body: {
            en: [
              "A Gao Kao (Chinese College Entrance Exam) themed bulletin board design.",
            ],
            zh: ["高考主题板报设计。"],
          },
          images: [
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1638407917/joeyhougallery/posters/IMG_0955_s8ia2h.jpg",
          ],
          layout: "centered-single",
        },
      ],
    },

    reports: {
      wordLayout: {
        letterX: [22.3, 664.3, 1190.3, 1505.4, 2182.8, 2660.7, 3240],
        boundaryFrac: 0.6466,
        clipLeft: 0.05357142857142857,
        clipRight: 0.9464285714285714,
        overRight: [true, true, true, true, true, true, true],
      },
      slug: "reports",
      title: { en: "Reports", zh: "报告" },
      blocks: [
        {
          type: "intro",
          id: "featured",
          title: { en: "Featured Assignments", zh: "作业精选" },
          time: "2019-2022",
          body: {
            en: [
              "Here are some featured courseworks I finish at Columbia University.",
            ],
            zh: ["这里展示了一部分我在哥伦比亚大学完成的课程作业。"],
          },
        },
        {
          type: "gallery",
          id: "assignment-template",
          title: { en: "Assignment Template", zh: "作业封面模板" },
          time: "2020-2022",
          accent: "blue",
          backgroundImage: "/backgrounds/subsection_background_1.png",
          body: {
            en: [
              "I designed these cover templates for my assignments. It's finished by Microsoft Publisher.",
            ],
            zh: [
              "这是我给本科作业设计的封面模板。文件是用Microsoft Publisher制作的。",
            ],
          },
          images: [
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1639372416/joeyhougallery/reports/IMG_8757_bkgvdc.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1639372417/joeyhougallery/reports/IMG_8758_nabudq.jpg",
          ],
        },
        {
          type: "gallery",
          id: "hungarian-grammar",
          title: { en: "Descriptive Hungarian Grammar", zh: "匈牙利语语法" },
          time: "Course 1 - 2020",
          accent: "red",
          backgroundImage: "/backgrounds/subsection_background_2.png",
          body: {
            en: [
              "This is the handout for the final presentation. It's a comparison of grammers between Hungarian and Mandarin Chinese. The report is finished by LaTeX.",
            ],
            zh: [
              "这是我期末展示的讲义，展示的主题是：匈牙利语和普通话语法的比较。这份报告是用LaTeX制作的。",
            ],
          },
          images: [
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1639376152/joeyhougallery/reports/Hungarian/IMG_8767_jdqdw4.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1639376161/joeyhougallery/reports/Hungarian/IMG_8768_cwlfmh.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1639376171/joeyhougallery/reports/Hungarian/IMG_8769_q5dsry.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1639376185/joeyhougallery/reports/Hungarian/IMG_8770_tm7iji.jpg",
          ],
        },
        {
          type: "gallery",
          id: "cs-theory",
          title: { en: "Computer Science Theory", zh: "计算机科学理论" },
          time: "Course 2 - 2020",
          accent: "green",
          backgroundImage: "/backgrounds/subsection_background_3.png",
          body: {
            en: [
              "Here are selected pages from my homework. The figures are drawn in Microsoft Word, and the file is compiled by LaTeX.",
            ],
            zh: [
              "这里展示了一部分作业页面。其中的图形是用Microsoft Word绘制的，文件是由LaTeX制作的。",
            ],
          },
          images: [
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1639373173/joeyhougallery/reports/CS%20Theory/IMG_8763_hjk0om.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1639373166/joeyhougallery/reports/CS%20Theory/IMG_8760_jdlaye.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1639373169/joeyhougallery/reports/CS%20Theory/IMG_8762_ozmopo.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1639373178/joeyhougallery/reports/CS%20Theory/%E7%85%A7%E7%89%87_2021-12-13_12.25.18_%E4%B8%8A%E5%8D%88_wunz16.jpg",
          ],
        },
        {
          type: "gallery",
          id: "ordinary-differential-equations",
          title: { en: "Ordinary Differential Equations", zh: "常微分方程" },
          time: "Course 3 - 2020",
          accent: "blue",
          backgroundImage: "/backgrounds/subsection_background_1.png",
          body: {
            en: ["It's finished by LaTeX."],
            zh: ["这份作业是由LaTeX完成的。"],
          },
          images: [
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1639375168/joeyhougallery/reports/ODE/IMG_8765_n7zgq7.jpg",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1639375176/joeyhougallery/reports/ODE/IMG_8766_syxy0a.jpg",
          ],
        },
      ],
    },

    videos: {
      wordLayout: {
        letterX: [-124.2, 576.8, 807.4, 1486.7, 2019.8, 2655.9],
        boundaryFrac: 0.65,
        clipLeft: 0.0487,
        clipRight: 0.9443,
        overRight: [true, true, true, true, true, true],
      },
      slug: "videos",
      title: { en: "Videos", zh: "视频" },
      blocks: [
        {
          type: "intro",
          id: "video-essay",
          title: { en: "Video Essay", zh: "简介视频" },
          time: "2021.12",
          body: {
            en: [
              "I made this video essay for master degree program applications. It is also a nice 2-minute introduction video!",
            ],
            zh: [
              "为了准备申请硕士学位项目，我做了这个简介视频。也可以算做我的2分钟个人介绍呢！",
            ],
          },
        },
        {
          type: "videos",
          id: "video-essay-list",
          title: { en: "Video Essay", zh: "简介视频" },
          items: [
            {
              id: "video-essay-intro",
              title: { en: "Introduction video", zh: "介绍视频" },
              videoId: "Xz08rpOaU0M",
              description: { en: "Video Essay", zh: "简介视频" },
              body: {
                en: "This is a 2-minute introduction video I made in 2021 for master program applications.",
                zh: "这是我在2021年为硕士项目申请制作的2分钟介绍视频。",
              },
            },
          ],
        },
        {
          type: "intro",
          id: "orientation",
          title: { en: "Orientation Videos", zh: "迎新视频" },
          time: "2020-2021",
          body: {
            en: [
              "I was in a Joint Bachelors Degree Program (JBDP) during 2019-2022. It's a program between Columbia University and City University of Hong Kong.",
              "For every year the program has a pre-departure orientation session for admitted students. I recorded and finished two videos for two of the sessions.",
            ],
            zh: [
              "在2019-2022年期间，我参加了哥伦比亚大学和香港城市大学之间的双联学士学位项目（双学位项目）。",
              "每年春天，这个项目都为录取学生举办行前说明会。我给其中的两次说明会录制并剪辑了视频。",
            ],
          },
        },
        {
          type: "videos",
          id: "orientation-list",
          title: {
            en: "Columbia & CityU HK JBDP Pre-departure Orientation Session",
            zh: "Columbia & CityU HK JBDP Pre-departure Orientation Session",
          },
          items: [
            {
              id: "orientation-2021",
              title: { en: "2021 - Episode 2", zh: "2021年 - 第二集" },
              videoId: "8d3AIE3-kQA",
              description: {
                en: "Joey's Question & Answer",
                zh: "小猴同学问与答",
              },
              body: {
                en: "This is for the orientation session in 2021.",
                zh: "2021年行前说明会",
              },
            },
            {
              id: "orientation-2020",
              title: { en: "2020 - Episode 1", zh: "2020年 - 第一集" },
              videoId: "DNJFN6HK7MQ",
              description: {
                en: "Joey's Question & Answer",
                zh: "小猴同学问与答",
              },
              body: {
                en: "This is for the orientation session in 2020.",
                zh: "2020年行前说明会",
              },
            },
          ],
        },
        {
          type: "intro",
          id: "course-creative",
          title: { en: "Course Creative Project", zh: "音乐课创意项目" },
          time: "2020.08",
          body: {
            en: [
              "I took a required music course at Columbia University. It's called Masterpieces of Western Music.",
              "It provides a creative way of finishing its final interdisciplinary project. I made this video as this project. This video was inspired by the game Just Shapes & Beats (JSAB).",
            ],
            zh: [
              "我在哥伦比亚大学修读了一门必修音乐课。课程名叫《西方音乐名作》。",
              "期末的跨学科结课项目可以用多元化的方式完成。我剪了这个视频作为结课作品。视频的灵感来自游戏《Just Shapes & Beats (JSAB)》。",
            ],
          },
        },
        {
          type: "videos",
          id: "course-creative-list",
          title: { en: "Course Creative Project", zh: "音乐课创意项目" },
          items: [
            {
              id: "course-creative-video",
              title: { en: "Course Creative Project", zh: "音乐课创意项目" },
              videoId: "hPJm2Xb1Wd0",
              description: {
                en: "The Visualization of MUSIC",
                zh: "音乐的可视化",
              },
              body: {
                en: "The video includes three musical works. They are from the Medieval period, the Classical period, and European Modernism.",
                zh: "视频里包含三首音乐作品。分别代表了中世纪时期、古典主义时期和欧洲现代主义时期。",
              },
            },
          ],
        },
      ],
    },

    websites: {
      wordLayout: {
        letterX: [316.2, 992.6, 988.5, 1551.9, 2132.3],
        boundaryFrac: 0.65,
        clipLeft: 0.1669,
        clipRight: 0.9352,
        overRight: [true, true, true, true, true],
      },
      slug: "websites",
      title: { en: "Websites", zh: "网站" },
      blocks: [
        {
          type: "intro",
          id: "black-box-institute",
          title: { en: "Consulting Company Website", zh: "咨询公司网站" },
          time: "2021.07",
          body: {
            en: [
              "The Black Box Institute is a Canadian boutique advisory company based in Toronto.",
              "I built the full website in one week with Wix.com. The website balances professional design and the efficiency of future updates. It got positive feedback from supervisors and partners.",
            ],
            zh: [
              "The Black Box Institute是一家位于加拿大多伦多的精品咨询公司。",
              "我用Wix.com在一周内建成了全站。网站综合考虑了设计的专业性和更新的便捷性。公司主管和合作伙伴对我的网站做出了高度评价。",
            ],
          },
          links: [
            {
              label: { en: "Visit the official site", zh: "前往官方网站" },
              href: "https://www.theblackboxinstitute.com/",
            },
          ],
        },
        {
          type: "gallery",
          id: "black-box-screenshots",
          title: {
            en: "Screenshots — The Black Box Institute",
            zh: "Screenshots — The Black Box Institute",
          },
          images: [
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1663659501/joeyhougallery/websites/%E6%88%AA%E5%B1%8F2022-09-20_%E4%B8%8A%E5%8D%8812.36.02_qbr2dx.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1663659501/joeyhougallery/websites/%E6%88%AA%E5%B1%8F2022-09-20_%E4%B8%8A%E5%8D%8812.37.30_qnazeo.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1663659501/joeyhougallery/websites/%E6%88%AA%E5%B1%8F2022-09-20_%E4%B8%8A%E5%8D%8812.36.45_s3i8nk.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1663659501/joeyhougallery/websites/%E6%88%AA%E5%B1%8F2022-09-20_%E4%B8%8A%E5%8D%8812.37.16_nbjxwi.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1663659501/joeyhougallery/websites/%E6%88%AA%E5%B1%8F2022-09-20_%E4%B8%8A%E5%8D%8812.36.35_aacpfs.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1663659502/joeyhougallery/websites/%E6%88%AA%E5%B1%8F2022-09-20_%E4%B8%8A%E5%8D%8812.36.12_e7gmir.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1663659502/joeyhougallery/websites/%E6%88%AA%E5%B1%8F2022-09-20_%E4%B8%8A%E5%8D%8812.37.47_d3joal.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1663659502/joeyhougallery/websites/%E6%88%AA%E5%B1%8F2022-09-20_%E4%B8%8A%E5%8D%8812.37.57_nwzdgs.png",
          ],
          layout: "carousel",
        },
        {
          type: "intro",
          id: "music-theory-site",
          title: { en: "Music Theory Learning Website", zh: "乐理学习网站" },
          time: "2022.04",
          body: {
            en: [
              "I designed a syllabus to help my friends learn basic music theory knowledge. Then I led a group of 4 at Columbia University to finish this website. This website is implemented with simple HTML, CSS, and Javascript.",
            ],
            zh: [
              "为了帮助朋友学习基础乐理知识，我设计了一份教学大纲，然后在哥伦比亚大学带领了一个4人小组完成了这个网站。网站是用基本的HTML、CSS和Javascript实现的。",
            ],
          },
          links: [
            {
              label: { en: "Code on GitHub", zh: "GitHub上的代码" },
              href: "https://github.com/joeyhou0804",
            },
          ],
        },
        {
          type: "gallery",
          id: "music-site-screenshots",
          title: {
            en: "Screenshots — Music Site",
            zh: "Screenshots — Music Site",
          },
          images: [
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1663660204/joeyhougallery/websites/%E6%88%AA%E5%B1%8F2022-09-17_%E4%B8%8B%E5%8D%889.28.17_edxifz.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1663660204/joeyhougallery/websites/%E6%88%AA%E5%B1%8F2022-09-17_%E4%B8%8B%E5%8D%889.28.45_hqnvqh.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1663660205/joeyhougallery/websites/%E6%88%AA%E5%B1%8F2022-09-17_%E4%B8%8B%E5%8D%889.28.33_asv7cz.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1663660205/joeyhougallery/websites/%E6%88%AA%E5%B1%8F2022-09-17_%E4%B8%8B%E5%8D%889.28.54_e6aaln.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1663660205/joeyhougallery/websites/%E6%88%AA%E5%B1%8F2022-09-17_%E4%B8%8B%E5%8D%889.29.03_eplxto.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1663660206/joeyhougallery/websites/%E6%88%AA%E5%B1%8F2022-09-17_%E4%B8%8B%E5%8D%889.29.25_tz6dqd.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1663660205/joeyhougallery/websites/%E6%88%AA%E5%B1%8F2022-09-17_%E4%B8%8B%E5%8D%889.29.10_aou7wo.png",
            "https://res.cloudinary.com/joey-hou-homepage/image/upload/v1663660205/joeyhougallery/websites/%E6%88%AA%E5%B1%8F2022-09-17_%E4%B8%8B%E5%8D%889.29.37_djjaki.png",
          ],
          layout: "carousel",
        },
        {
          type: "intro",
          id: "columbia-china-forum",
          title: {
            en: "Columbia China Forum Website",
            zh: "哥伦比亚中国论坛网站",
          },
          time: "2022.04",
          body: {
            en: [
              "Columbia China Forum (CCF) is Columbia's undergraduate-led, China-focused Forum. I built the official website for CCF as their first website. It contains the forum introduction, schedules, and contact infos.",
              "You can visit the archived website on Wix.com below.",
            ],
            zh: [
              "哥伦比亚中国论坛（CCF）是由哥伦比亚大学本科生主导的、聚焦中国的论坛。我搭建了CCF的第一个官方网站。网站包含了论坛介绍、日程安排和联系方式。",
              "点击下方按钮，访问Wix.com上的存档网站。",
            ],
          },
          links: [
            {
              label: {
                en: "Archived website on Wix.com",
                zh: "Wix.com存档网站",
              },
              href: "https://cityucolumbiaresou.wixsite.com/website-copy",
            },
          ],
        },
        {
          type: "gallery",
          id: "ccf-screenshots",
          title: {
            en: "Screenshots — Columbia China Forum",
            zh: "Screenshots — Columbia China Forum",
          },
          images: [
            "/websites/ccf/ccf-1.png",
            "/websites/ccf/ccf-2.png",
            "/websites/ccf/ccf-3.png",
            "/websites/ccf/ccf-4.png",
            "/websites/ccf/ccf-5.png",
            "/websites/ccf/ccf-6.png",
            "/websites/ccf/ccf-7.png",
            "/websites/ccf/ccf-8.png",
            "/websites/ccf/ccf-9.png",
          ],
          layout: "carousel",
        },
      ],
    },
  },

  chrome: {
    siteTitle: { en: "Joey Hou Gallery", zh: "小猴同学作品集" },
    siteDescription: {
      en: "Photography, art prints, and projects by Joey Hou",
      zh: "小猴同学的作品及项目展示",
    },
    metadata: {
      title: "Joey Hou's Gallery",
      description: "Welcome to my gallery! 欢迎来到小猴同学作品集！",
      keywords:
        "Joey Hou, gallery, portfolio, art, design, photography, projects, 小猴同学, 作品集",
      url: "https://www.joeyhou.gallery",
      siteName: "Joey Hou's Gallery",
      twitterHandle: "@joeyhou",
    },
    nav: {
      home: { en: "Home", zh: "首页" },
      sections: {
        apps: { en: "Apps", zh: "程序" },
        arts: { en: "Arts", zh: "画作" },
        handbooks: { en: "Handbooks", zh: "手册" },
        posters: { en: "Posters", zh: "海报" },
        reports: { en: "Reports", zh: "报告" },
        videos: { en: "Videos", zh: "视频" },
        websites: { en: "Websites", zh: "网站" },
      },
    },
    ui: {
      changeLanguage: { en: "Change Language", zh: "切换语言" },
      switchLanguage: { en: "Switch to Chinese", zh: "切换到英文" },
      switchToLight: { en: "Switch to light", zh: "切换到明亮模式" },
      switchToDark: { en: "Switch to dark", zh: "切换到深色模式" },
      visitSite: { en: "Visit Site", zh: "访问网站" },
      goToGitHub: { en: "Go to my GitHub", zh: "访问我的GitHub" },
      defaultAlt: { en: "Art {number}", zh: "艺术作品 {number}" },
      loading: { en: "Loading...", zh: "加载中..." },
      downloadVolumeCityU: {
        en: "Download Volume of CityU",
        zh: "下载城大版本",
      },
    },
    footer: {
      madeBy: { en: "Made by Joey Hou in 2025.", zh: "小猴同学 2025年制作" },
      logo: { en: "/logos/logo_plain_en.png", zh: "/logos/logo_plain_cn.png" },
      socials: [
        { id: "linkedin", href: "https://www.linkedin.com/in/joey1m/" },
        { id: "facebook", href: "https://www.facebook.com/JoeyHouKun" },
        { id: "instagram", href: "https://www.instagram.com/joeyhou0804/" },
        { id: "github", href: "https://github.com/joeyhou0804" },
      ],
    },
    languageButton: {
      en: "/buttons/button_homepage_en_8.png",
      zh: "/buttons/button_homepage_cn_8.png",
    },
    languageNames: { en: "English", zh: "中文" },
  },
};
