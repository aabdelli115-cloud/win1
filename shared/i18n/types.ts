import type common from "../../messages/ar/common.json";
import type metadata from "../../messages/ar/metadata.json";
import type nav from "../../messages/ar/nav.json";
import type footer from "../../messages/ar/footer.json";
import type landing from "../../messages/ar/landing.json";
import type pricing from "../../messages/ar/pricing.json";
import type features from "../../messages/ar/features.json";
import type contact from "../../messages/ar/contact.json";
import type auth from "../../messages/ar/auth.json";
import type dashboard from "../../messages/ar/dashboard.json";
import type onboarding from "../../messages/ar/onboarding.json";
import type products from "../../messages/ar/products.json";
import type orders from "../../messages/ar/orders.json";
import type storefront from "../../messages/ar/storefront.json";
import type admin from "../../messages/ar/admin.json";
import type notFound from "../../messages/ar/notFound.json";

type Messages = {
  common: typeof common;
  metadata: typeof metadata;
  nav: typeof nav;
  footer: typeof footer;
  landing: typeof landing;
  pricing: typeof pricing;
  features: typeof features;
  contact: typeof contact;
  auth: typeof auth;
  dashboard: typeof dashboard;
  onboarding: typeof onboarding;
  products: typeof products;
  orders: typeof orders;
  storefront: typeof storefront;
  admin: typeof admin;
  notFound: typeof notFound;
};

declare module "next-intl" {
  interface AppConfig {
    Messages: Messages;
  }
}
