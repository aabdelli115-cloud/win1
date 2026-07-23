import type { Database } from "@/infrastructure/supabase/database.types";
import type {
  DEVICE_BREAKPOINTS,
  GLOBAL_COMPONENT_TYPES,
  PAGE_SORT_FIELDS,
  PAGE_STATUSES,
  SECTION_TYPES,
  TEMPLATE_IDS,
} from "@/features/pages/lib/constants";

export type LandingPageStatus = (typeof PAGE_STATUSES)[number];
export type PageSortField = (typeof PAGE_SORT_FIELDS)[number];
export type PageSortDirection = "asc" | "desc";
export type DeviceBreakpoint = keyof typeof DEVICE_BREAKPOINTS;
export type SectionType = (typeof SECTION_TYPES)[number];
export type TemplateId = (typeof TEMPLATE_IDS)[number];
export type GlobalComponentType = (typeof GLOBAL_COMPONENT_TYPES)[number];

export type LandingPageRow = Database["public"]["Tables"]["landing_pages"]["Row"];
export type LandingPageRevisionRow =
  Database["public"]["Tables"]["landing_page_revisions"]["Row"];
export type LandingPageMediaRow =
  Database["public"]["Tables"]["landing_page_media"]["Row"];
export type LandingPageMediaFolderRow =
  Database["public"]["Tables"]["landing_page_media_folders"]["Row"];
export type LandingPageSavedSectionRow =
  Database["public"]["Tables"]["landing_page_saved_sections"]["Row"];
export type LandingPageGlobalComponentRow =
  Database["public"]["Tables"]["landing_page_global_components"]["Row"];

export type SectionStyles = {
  paddingTop?: string;
  paddingBottom?: string;
  paddingStart?: string;
  paddingEnd?: string;
  marginTop?: string;
  marginBottom?: string;
  backgroundColor?: string;
  backgroundImage?: string;
  backgroundSize?: string;
  backgroundPosition?: string;
  overlayColor?: string;
  overlayOpacity?: number;
  textColor?: string;
  fontSize?: string;
  fontWeight?: string;
  textAlign?: "start" | "center" | "end";
  borderWidth?: string;
  borderColor?: string;
  borderRadius?: string;
  boxShadow?: string;
  animation?: string;
  hidden?: boolean;
};

export type ResponsiveStyles = {
  desktop: SectionStyles;
  tablet?: SectionStyles;
  mobile?: SectionStyles;
};

export type PageSection = {
  id: string;
  type: SectionType;
  hidden: boolean;
  props: Record<string, unknown>;
  styles: ResponsiveStyles;
};

export type PageDocument = {
  version: 1;
  sections: PageSection[];
  globalComponents?: {
    header?: boolean;
    footer?: boolean;
    announcementBar?: boolean;
    stickyBuyButton?: boolean;
    floatingWhatsapp?: boolean;
  };
};

export type PageSeo = {
  metaTitle?: string;
  metaDescription?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
  canonicalUrl?: string;
  slug?: string;
};

export type LandingPageListItem = Pick<
  LandingPageRow,
  | "id"
  | "name"
  | "slug"
  | "status"
  | "view_count"
  | "scheduled_at"
  | "published_at"
  | "created_at"
  | "updated_at"
>;

export type LandingPageListFilters = {
  search?: string;
  status?: LandingPageStatus | "all";
  sortBy?: PageSortField;
  sortDir?: PageSortDirection;
  page?: number;
  pageSize?: number;
};

export type LandingPageListResult = {
  items: LandingPageListItem[];
  total: number;
  page: number;
  pageSize: number;
};

export type LandingPageDetail = LandingPageRow;

export type PageActionResult<T = void> =
  | { success: true; data?: T }
  | { success: false; error: string };

export type BuilderState = {
  pageId: string;
  name: string;
  slug: string;
  status: LandingPageStatus;
  document: PageDocument;
  seo: PageSeo;
  scheduledAt: string | null;
};

export type MediaFolderTreeItem = LandingPageMediaFolderRow & {
  children?: MediaFolderTreeItem[];
};
