/**
 * Non-translatable site configuration.
 * All user-facing labels live in /messages/{locale}/*.json
 */
export const siteConfig = {
  name: "WinMax",
  url: "https://winmax.dz",
  links: {
    twitter: "https://twitter.com/winmax",
    github: "https://github.com/winmax",
    linkedin: "https://linkedin.com/company/winmax",
  },
  routes: {
    marketing: [
      { key: "features", href: "/features" },
      { key: "pricing", href: "/pricing" },
      { key: "contact", href: "/contact" },
    ],
    auth: {
      login: "/login",
      register: "/register",
      forgotPassword: "/forgot-password",
    },
    footer: {
      product: [
        { key: "features", href: "/features" },
        { key: "pricing", href: "/pricing" },
        { key: "contact", href: "/contact" },
      ],
      company: [
        { key: "about", href: "/contact" },
        { key: "careers", href: "/contact" },
        { key: "blog", href: "/contact" },
      ],
      legal: [
        { key: "privacy", href: "/contact" },
        { key: "terms", href: "/contact" },
      ],
    },
  },
  dashboard: {
    merchant: [
      { key: "overview", href: "/dashboard", icon: "layout-dashboard", group: "main" },
      { key: "products", href: "/dashboard/products", icon: "package", group: "main" },
      { key: "orders", href: "/dashboard/orders", icon: "shopping-cart", group: "main" },
      { key: "customers", href: "/dashboard/customers", icon: "users", group: "main" },
      { key: "analytics", href: "/dashboard/analytics", icon: "bar-chart-3", group: "main" },
      { key: "marketing", href: "/dashboard/marketing", icon: "megaphone", group: "growth" },
      { key: "discounts", href: "/dashboard/discounts", icon: "tag", group: "growth" },
      { key: "apps", href: "/dashboard/apps", icon: "puzzle", group: "store" },
      { key: "themes", href: "/dashboard/themes", icon: "palette", group: "store" },
      { key: "storeSettings", href: "/dashboard/settings", icon: "store", group: "settings" },
      { key: "accountSettings", href: "/dashboard/settings/account", icon: "user-circle", group: "settings" },
    ],
    admin: [
      { key: "overview", href: "/admin", icon: "shield" },
      { key: "stores", href: "/admin/stores", icon: "store" },
      { key: "users", href: "/admin/users", icon: "users" },
      { key: "billing", href: "/admin/billing", icon: "credit-card" },
      { key: "system", href: "/admin/system", icon: "server" },
    ],
  },
} as const;

export type NavRouteKey =
  | (typeof siteConfig.routes.marketing)[number]["key"]
  | (typeof siteConfig.routes.footer.product)[number]["key"];

export type MerchantNavKey =
  (typeof siteConfig.dashboard.merchant)[number]["key"];

export type AdminNavKey =
  (typeof siteConfig.dashboard.admin)[number]["key"];

export type DashboardNavKey = MerchantNavKey | AdminNavKey;
