import type {
  DeviceBreakpoint,
  PageDocument,
  PageSection,
  PageSeo,
  ResponsiveStyles,
  SectionStyles,
} from "@/features/pages/lib/types";

export type DocumentAction =
  | { type: "SET_DOCUMENT"; document: PageDocument }
  | { type: "ADD_SECTION"; section: PageSection; index?: number }
  | { type: "REMOVE_SECTION"; sectionId: string }
  | { type: "DUPLICATE_SECTION"; sectionId: string; newId: string }
  | { type: "MOVE_SECTION"; sectionId: string; toIndex: number }
  | { type: "UPDATE_SECTION"; sectionId: string; patch: Partial<PageSection> }
  | { type: "UPDATE_SECTION_PROPS"; sectionId: string; props: Record<string, unknown> }
  | {
      type: "UPDATE_SECTION_STYLES";
      sectionId: string;
      breakpoint: DeviceBreakpoint;
      styles: Partial<SectionStyles>;
    }
  | { type: "TOGGLE_SECTION_HIDDEN"; sectionId: string }
  | { type: "SET_NAME"; name: string }
  | { type: "SET_SLUG"; slug: string }
  | { type: "SET_SEO"; seo: PageSeo };

export type DocumentState = {
  name: string;
  slug: string;
  document: PageDocument;
  seo: PageSeo;
};

export function documentReducer(
  state: DocumentState,
  action: DocumentAction,
): DocumentState {
  switch (action.type) {
    case "SET_DOCUMENT":
      return { ...state, document: action.document };
    case "SET_NAME":
      return { ...state, name: action.name };
    case "SET_SLUG":
      return { ...state, slug: action.slug };
    case "SET_SEO":
      return { ...state, seo: action.seo };
    case "ADD_SECTION": {
      const sections = [...state.document.sections];
      const index =
        action.index !== undefined ? action.index : sections.length;
      sections.splice(index, 0, action.section);
      return {
        ...state,
        document: { ...state.document, sections },
      };
    }
    case "REMOVE_SECTION":
      return {
        ...state,
        document: {
          ...state.document,
          sections: state.document.sections.filter(
            (s) => s.id !== action.sectionId,
          ),
        },
      };
    case "DUPLICATE_SECTION": {
      const source = state.document.sections.find(
        (s) => s.id === action.sectionId,
      );
      if (!source) return state;
      const copy: PageSection = {
        ...structuredClone(source),
        id: action.newId,
      };
      const index = state.document.sections.findIndex(
        (s) => s.id === action.sectionId,
      );
      const sections = [...state.document.sections];
      sections.splice(index + 1, 0, copy);
      return {
        ...state,
        document: { ...state.document, sections },
      };
    }
    case "MOVE_SECTION": {
      const sections = [...state.document.sections];
      const fromIndex = sections.findIndex((s) => s.id === action.sectionId);
      if (fromIndex < 0) return state;
      const [item] = sections.splice(fromIndex, 1);
      sections.splice(action.toIndex, 0, item);
      return {
        ...state,
        document: { ...state.document, sections },
      };
    }
    case "UPDATE_SECTION":
      return {
        ...state,
        document: {
          ...state.document,
          sections: state.document.sections.map((s) =>
            s.id === action.sectionId ? { ...s, ...action.patch } : s,
          ),
        },
      };
    case "UPDATE_SECTION_PROPS":
      return {
        ...state,
        document: {
          ...state.document,
          sections: state.document.sections.map((s) =>
            s.id === action.sectionId
              ? { ...s, props: { ...s.props, ...action.props } }
              : s,
          ),
        },
      };
    case "UPDATE_SECTION_STYLES": {
      return {
        ...state,
        document: {
          ...state.document,
          sections: state.document.sections.map((s) => {
            if (s.id !== action.sectionId) return s;
            const key = action.breakpoint;
            const current: ResponsiveStyles = s.styles;
            const merged: ResponsiveStyles = {
              ...current,
              [key]: {
                ...(key === "desktop"
                  ? current.desktop
                  : current[key] ?? {}),
                ...action.styles,
              },
            };
            return { ...s, styles: merged };
          }),
        },
      };
    }
    case "TOGGLE_SECTION_HIDDEN":
      return {
        ...state,
        document: {
          ...state.document,
          sections: state.document.sections.map((s) =>
            s.id === action.sectionId ? { ...s, hidden: !s.hidden } : s,
          ),
        },
      };
    default:
      return state;
  }
}

export function resolveSectionStyles(
  styles: ResponsiveStyles,
  breakpoint: DeviceBreakpoint,
): SectionStyles {
  const desktop = styles.desktop ?? {};
  if (breakpoint === "desktop") return desktop;
  const override = styles[breakpoint] ?? {};
  return { ...desktop, ...override };
}

export function stylesToCss(styles: SectionStyles): React.CSSProperties {
  const css: React.CSSProperties = {};
  if (styles.paddingTop) css.paddingTop = styles.paddingTop;
  if (styles.paddingBottom) css.paddingBottom = styles.paddingBottom;
  if (styles.paddingStart) css.paddingInlineStart = styles.paddingStart;
  if (styles.paddingEnd) css.paddingInlineEnd = styles.paddingEnd;
  if (styles.marginTop) css.marginTop = styles.marginTop;
  if (styles.marginBottom) css.marginBottom = styles.marginBottom;
  if (styles.backgroundColor) css.backgroundColor = styles.backgroundColor;
  if (styles.backgroundImage)
    css.backgroundImage = `url(${styles.backgroundImage})`;
  if (styles.backgroundSize) css.backgroundSize = styles.backgroundSize;
  if (styles.backgroundPosition)
    css.backgroundPosition = styles.backgroundPosition;
  if (styles.textColor) css.color = styles.textColor;
  if (styles.fontSize) css.fontSize = styles.fontSize;
  if (styles.fontWeight) css.fontWeight = styles.fontWeight;
  if (styles.textAlign) css.textAlign = styles.textAlign;
  if (styles.borderWidth) css.borderWidth = styles.borderWidth;
  if (styles.borderColor) css.borderColor = styles.borderColor;
  if (styles.borderRadius) css.borderRadius = styles.borderRadius;
  if (styles.boxShadow) css.boxShadow = styles.boxShadow;
  return css;
}

export function sanitizeCustomHtml(html: string): string {
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|\S+)/gi, "")
    .replace(/javascript:/gi, "");
}
