import { SEED_CONTENT } from "./seed";
import type { SectionContent } from "./types";

/** Apply editorial paragraph breaks to unchanged legacy copy in saved content.
 * Authored edits keep their own wording and paragraph boundaries.
 */
export function reflowSectionParagraphs(
  section: SectionContent,
): SectionContent {
  const reference = SEED_CONTENT.sections[section.slug];
  if (!reference) return section;
  const sameCopy = (value: string | string[], locale: "en" | "zh") =>
    (Array.isArray(value) ? value.join(locale === "zh" ? "" : " ") : value)
      .replace(/\s*\n\s*/g, locale === "zh" ? "" : " ")
      .replace(/\s+/g, " ")
      .trim();
  function reflow<T extends string | string[]>(
    body: { en: T; zh: T } | undefined,
    original: { en: T; zh: T } | undefined,
  ) {
    if (!body || !original) return body;
    return Object.fromEntries(
      (["en", "zh"] as const).map((locale) => [
        locale,
        sameCopy(body[locale], locale) === sameCopy(original[locale], locale)
          ? original[locale]
          : body[locale],
      ]),
    ) as { en: T; zh: T };
  }
  return {
    ...section,
    blocks: section.blocks.map((block) => {
      const original = reference.blocks.find(
        (candidate) => candidate.id === block.id,
      );
      if (block.type === "videos") {
        return {
          ...block,
          items: block.items.map((item) => ({
            ...item,
            body: reflow(
              item.body,
              original?.type === "videos"
                ? original.items.find((candidate) => candidate.id === item.id)
                    ?.body
                : undefined,
            ),
          })),
        };
      }
      return {
        ...block,
        body: reflow(
          block.body,
          original?.type !== "videos" ? original?.body : undefined,
        ),
      };
    }),
  };
}
