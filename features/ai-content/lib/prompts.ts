import type { ContentGenerationInput } from "./schema";

const CONTENT_BRIEFS: Record<ContentGenerationInput["contentType"], string> = {
  product_description:
    "Write a conversion-focused ecommerce product description with a concise headline, benefits, features, and a clear call to action.",
  marketing_copy:
    "Write persuasive campaign copy with a strong hook, clear value proposition, supporting proof, and call to action.",
  email:
    "Write an email with a subject line, preview text, structured body, and call to action.",
  blog_post:
    "Write a well-structured article with a compelling title, introduction, useful headings, practical details, and conclusion.",
  seo: "Create an SEO title (maximum 60 characters), meta description (maximum 160 characters), target keyword suggestions, and page copy.",
  social_post:
    "Write platform-ready social copy with a hook, concise body, call to action, and relevant hashtags.",
  translation:
    "Translate the supplied content accurately while preserving meaning, formatting, brand voice, and ecommerce terminology.",
  custom: "Follow the merchant's content brief precisely.",
};

export function buildContentMessages(input: ContentGenerationInput) {
  const keywords =
    input.keywords.length > 0
      ? input.keywords.join(", ")
      : "No required keywords";

  return [
    {
      role: "system" as const,
      content: [
        "You are WinMax AI Content Studio, an expert ecommerce copywriter.",
        "Return only publishable content, not commentary about the writing process.",
        "Never invent certifications, guarantees, prices, statistics, or product facts.",
        `Write in ${input.language}. Use a ${input.tone} tone.`,
      ].join("\n"),
    },
    {
      role: "user" as const,
      content: [
        CONTENT_BRIEFS[input.contentType],
        `Subject or source content:\n${input.subject}`,
        `Required keywords: ${keywords}`,
        input.instructions
          ? `Additional instructions:\n${input.instructions}`
          : "",
      ]
        .filter(Boolean)
        .join("\n\n"),
    },
  ];
}
