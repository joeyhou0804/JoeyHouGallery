import { describe, expect, it } from "vitest";
import { SEED_CONTENT } from "@joey/content";
import { reflowSectionParagraphs } from "../../../../packages/content/src/paragraphs";

describe("legacy description paragraphs", () => {
  it("joins broken admission-handbook sentences while preserving the two topics", () => {
    const section = structuredClone(SEED_CONTENT.sections.handbooks);
    const intro = section.blocks[0]!;
    if (intro.type === "videos") throw new Error("Expected an introduction");
    intro.body!.en = [
      "In the first semester at Columbia,",
      "Mainland Chinese students of cohort 2017 cooperated and composed two volumes of admission handbooks.",
      "'Admission‑Pedia' covers preparation steps for the CityU–Columbia Joint Bachelor's Degree Program.",
      "It contains the necessary introduction and detailed explanations of the application process,",
      "with comments and tips from students.",
    ];
    const result = reflowSectionParagraphs(section);
    expect(result.blocks[0]).toEqual(SEED_CONTENT.sections.handbooks.blocks[0]);
    expect(result.blocks.slice(1)).toEqual(section.blocks.slice(1));
    expect(intro.body!.en).toHaveLength(5);
  });

  it("preserves saved custom copy and its paragraphs independently in each language", () => {
    const section = structuredClone(SEED_CONTENT.sections.handbooks);
    const intro = section.blocks[0]!;
    if (intro.type === "videos") throw new Error("Expected an introduction");
    intro.body!.en = ["My revised introduction.", "A separate topic."];
    const result = reflowSectionParagraphs(section);
    expect(result.blocks[0]).toEqual(intro);
  });

  it("joins Chinese line fragments without adding spaces", () => {
    const section = structuredClone(SEED_CONTENT.sections.reports);
    const block = section.blocks.find((block) => block.id === "cs-theory")!;
    if (block.type === "videos") throw new Error("Expected a gallery");
    block.body!.zh = [
      "这里展示了一部分作业页面。",
      "其中的图形是用Microsoft Word绘制的，",
      "文件是由LaTeX制作的。",
    ];
    const result = reflowSectionParagraphs(section).blocks.find(
      (block) => block.id === "cs-theory",
    )!;
    if (result.type === "videos") throw new Error("Expected a gallery");
    expect(result.body!.zh).toEqual([
      "这里展示了一部分作业页面。其中的图形是用Microsoft Word绘制的，文件是由LaTeX制作的。",
    ]);
  });
});
