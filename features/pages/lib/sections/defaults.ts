import type { PageSection, ResponsiveStyles, SectionType } from "@/features/pages/lib/types";

export function createSectionId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `sec_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export const defaultResponsiveStyles: ResponsiveStyles = {
  desktop: {
    paddingTop: "48px",
    paddingBottom: "48px",
    paddingStart: "24px",
    paddingEnd: "24px",
  },
};

function section(
  type: SectionType,
  props: Record<string, unknown>,
  styles?: Partial<ResponsiveStyles>,
): PageSection {
  return {
    id: createSectionId(),
    type,
    hidden: false,
    props,
    styles: {
      desktop: { ...defaultResponsiveStyles.desktop, ...styles?.desktop },
      tablet: styles?.tablet,
      mobile: styles?.mobile,
    },
  };
}

export function createDefaultSection(type: SectionType): PageSection {
  switch (type) {
    case "hero":
      return section("hero", {
        headline: "Your headline here",
        subheadline: "A compelling subheadline that drives action.",
        ctaLabel: "Shop now",
        ctaUrl: "#",
        imageUrl: "",
        alignment: "center",
      });
    case "features":
      return section("features", {
        title: "Features",
        subtitle: "Everything you need in one place.",
        items: [
          { title: "Fast delivery", description: "Nationwide shipping.", icon: "truck" },
          { title: "Quality", description: "Premium materials.", icon: "star" },
          { title: "Support", description: "24/7 customer care.", icon: "headphones" },
        ],
        columns: 3,
      });
    case "benefits":
      return section("benefits", {
        title: "Why choose us",
        items: [
          { title: "Benefit one", description: "Clear value proposition." },
          { title: "Benefit two", description: "Another strong reason." },
        ],
      });
    case "image_gallery":
      return section("image_gallery", {
        title: "Gallery",
        images: [],
        columns: 3,
      });
    case "video":
      return section("video", {
        title: "Watch our story",
        videoUrl: "",
        posterUrl: "",
        autoplay: false,
      });
    case "testimonials":
      return section("testimonials", {
        title: "What customers say",
        items: [
          { name: "Customer", quote: "Amazing product!", rating: 5, avatarUrl: "" },
        ],
      });
    case "before_after":
      return section("before_after", {
        title: "Before & After",
        beforeImage: "",
        afterImage: "",
        beforeLabel: "Before",
        afterLabel: "After",
      });
    case "faq":
      return section("faq", {
        title: "FAQ",
        items: [
          { question: "How does shipping work?", answer: "We ship within 24 hours." },
          { question: "Can I return?", answer: "Yes, within 14 days." },
        ],
      });
    case "pricing":
      return section("pricing", {
        title: "Pricing",
        plans: [
          { name: "Basic", price: "2,500 DZD", features: ["Feature A", "Feature B"], ctaLabel: "Buy" },
          { name: "Pro", price: "4,500 DZD", features: ["All Basic", "Feature C"], ctaLabel: "Buy", highlighted: true },
        ],
      });
    case "countdown_timer":
      return section("countdown_timer", {
        title: "Offer ends in",
        endDate: new Date(Date.now() + 7 * 86400000).toISOString(),
        showDays: true,
      });
    case "offer":
      return section("offer", {
        title: "Limited offer",
        description: "Get 20% off today only.",
        discountLabel: "20% OFF",
        ctaLabel: "Claim offer",
        ctaUrl: "#",
      });
    case "product_information":
      return section("product_information", {
        title: "Product details",
        description: "Describe your product here.",
        price: "3,500 DZD",
        imageUrl: "",
      });
    case "product_variants":
      return section("product_variants", {
        title: "Choose your option",
        variants: [
          { label: "Size S", value: "s" },
          { label: "Size M", value: "m" },
          { label: "Size L", value: "l" },
        ],
      });
    case "trust_badges":
      return section("trust_badges", {
        badges: [
          { label: "Secure payment", icon: "shield" },
          { label: "Free returns", icon: "refresh" },
          { label: "Fast shipping", icon: "truck" },
        ],
      });
    case "guarantee":
      return section("guarantee", {
        title: "Money-back guarantee",
        description: "Not satisfied? Full refund within 30 days.",
        icon: "badge-check",
      });
    case "statistics":
      return section("statistics", {
        items: [
          { value: "10K+", label: "Customers" },
          { value: "99%", label: "Satisfaction" },
          { value: "24h", label: "Delivery" },
        ],
      });
    case "comparison_table":
      return section("comparison_table", {
        title: "Compare plans",
        headers: ["Feature", "Us", "Others"],
        rows: [
          ["Free shipping", "Yes", "No"],
          ["Support", "24/7", "Limited"],
        ],
      });
    case "cta":
      return section("cta", {
        headline: "Ready to get started?",
        subheadline: "Join thousands of happy customers.",
        ctaLabel: "Buy now",
        ctaUrl: "#",
      });
    case "newsletter":
      return section("newsletter", {
        title: "Stay updated",
        description: "Subscribe for exclusive offers.",
        buttonLabel: "Subscribe",
        placeholder: "your@email.com",
      });
    case "contact":
      return section("contact", {
        title: "Contact us",
        email: "",
        phone: "",
        address: "",
        showForm: true,
      });
    case "map":
      return section("map", {
        title: "Find us",
        embedUrl: "",
        height: "400px",
      });
    case "instagram_feed":
      return section("instagram_feed", {
        title: "Follow us",
        profileUrl: "",
        embedHtml: "",
      });
    case "tiktok_feed":
      return section("tiktok_feed", {
        title: "On TikTok",
        profileUrl: "",
        embedHtml: "",
      });
    case "whatsapp_button":
      return section("whatsapp_button", {
        phone: "",
        message: "Hello, I am interested in your product.",
        label: "Chat on WhatsApp",
      });
    case "footer":
      return section("footer", {
        copyright: "© 2026 Your Store",
        links: [
          { label: "Privacy", url: "#" },
          { label: "Terms", url: "#" },
        ],
      });
    case "custom_html":
      return section("custom_html", {
        html: "<p>Custom content</p>",
      });
    case "spacer":
      return section("spacer", { height: "48px" }, {
        desktop: { paddingTop: "0", paddingBottom: "0", paddingStart: "0", paddingEnd: "0" },
      });
    case "divider":
      return section("divider", { style: "solid", color: "#e5e7eb" }, {
        desktop: { paddingTop: "16px", paddingBottom: "16px" },
      });
    default:
      return section(type, {});
  }
}

export const SECTION_LABEL_KEYS: Record<SectionType, string> = {
  hero: "sections.hero",
  features: "sections.features",
  benefits: "sections.benefits",
  image_gallery: "sections.imageGallery",
  video: "sections.video",
  testimonials: "sections.testimonials",
  before_after: "sections.beforeAfter",
  faq: "sections.faq",
  pricing: "sections.pricing",
  countdown_timer: "sections.countdownTimer",
  offer: "sections.offer",
  product_information: "sections.productInformation",
  product_variants: "sections.productVariants",
  trust_badges: "sections.trustBadges",
  guarantee: "sections.guarantee",
  statistics: "sections.statistics",
  comparison_table: "sections.comparisonTable",
  cta: "sections.cta",
  newsletter: "sections.newsletter",
  contact: "sections.contact",
  map: "sections.map",
  instagram_feed: "sections.instagramFeed",
  tiktok_feed: "sections.tiktokFeed",
  whatsapp_button: "sections.whatsappButton",
  footer: "sections.footer",
  custom_html: "sections.customHtml",
  spacer: "sections.spacer",
  divider: "sections.divider",
};
