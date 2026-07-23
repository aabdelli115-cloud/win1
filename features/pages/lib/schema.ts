import { z } from "zod";
import {
  GLOBAL_COMPONENT_TYPES,
  PAGE_STATUSES,
  SECTION_TYPES,
  TEMPLATE_IDS,
} from "@/features/pages/lib/constants";

export const sectionStylesSchema = z.object({
  paddingTop: z.string().optional(),
  paddingBottom: z.string().optional(),
  paddingStart: z.string().optional(),
  paddingEnd: z.string().optional(),
  marginTop: z.string().optional(),
  marginBottom: z.string().optional(),
  backgroundColor: z.string().optional(),
  backgroundImage: z.string().optional(),
  backgroundSize: z.string().optional(),
  backgroundPosition: z.string().optional(),
  overlayColor: z.string().optional(),
  overlayOpacity: z.number().min(0).max(1).optional(),
  textColor: z.string().optional(),
  fontSize: z.string().optional(),
  fontWeight: z.string().optional(),
  textAlign: z.enum(["start", "center", "end"]).optional(),
  borderWidth: z.string().optional(),
  borderColor: z.string().optional(),
  borderRadius: z.string().optional(),
  boxShadow: z.string().optional(),
  animation: z.string().optional(),
  hidden: z.boolean().optional(),
});

export const responsiveStylesSchema = z.object({
  desktop: sectionStylesSchema,
  tablet: sectionStylesSchema.optional(),
  mobile: sectionStylesSchema.optional(),
});

export const pageSectionSchema = z.object({
  id: z.string().min(1),
  type: z.enum(SECTION_TYPES),
  hidden: z.boolean(),
  props: z.record(z.string(), z.unknown()),
  styles: responsiveStylesSchema,
});

export const pageDocumentSchema = z.object({
  version: z.literal(1),
  sections: z.array(pageSectionSchema),
  globalComponents: z
    .object({
      header: z.boolean().optional(),
      footer: z.boolean().optional(),
      announcementBar: z.boolean().optional(),
      stickyBuyButton: z.boolean().optional(),
      floatingWhatsapp: z.boolean().optional(),
    })
    .optional(),
});

export const pageSeoSchema = z.object({
  metaTitle: z.string().max(120).optional(),
  metaDescription: z.string().max(320).optional(),
  ogTitle: z.string().max(120).optional(),
  ogDescription: z.string().max(320).optional(),
  ogImage: z.string().url().optional().or(z.literal("")),
  twitterTitle: z.string().max(120).optional(),
  twitterDescription: z.string().max(320).optional(),
  twitterImage: z.string().url().optional().or(z.literal("")),
  canonicalUrl: z.string().url().optional().or(z.literal("")),
  slug: z.string().optional(),
});

export const createPageSchema = z.object({
  name: z.string().min(1).max(120),
  templateId: z.enum(TEMPLATE_IDS).optional(),
});

export const updatePageSchema = z.object({
  pageId: z.string().uuid(),
  name: z.string().min(1).max(120).optional(),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .optional(),
  document: pageDocumentSchema.optional(),
  seo: pageSeoSchema.optional(),
  status: z.enum(PAGE_STATUSES).optional(),
  scheduledAt: z.string().datetime().nullable().optional(),
});

export const publishPageSchema = z.object({
  pageId: z.string().uuid(),
  scheduledAt: z.string().datetime().nullable().optional(),
});

export const saveSectionSchema = z.object({
  name: z.string().min(1).max(80),
  section: pageSectionSchema,
});

export const globalComponentSchema = z.object({
  componentType: z.enum(GLOBAL_COMPONENT_TYPES),
  enabled: z.boolean(),
  config: z.record(z.string(), z.unknown()),
});

export const mediaFolderSchema = z.object({
  name: z.string().min(1).max(80),
  parentId: z.string().uuid().nullable().optional(),
});

export function parsePageDocument(input: unknown) {
  return pageDocumentSchema.safeParse(input);
}

export function parsePageSeo(input: unknown) {
  return pageSeoSchema.safeParse(input);
}
