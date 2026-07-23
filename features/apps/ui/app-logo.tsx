"use client";

import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Bot,
  Boxes,
  Code,
  CreditCard,
  Mail,
  Megaphone,
  MessageCircle,
  MessageSquare,
  Palette,
  Phone,
  Puzzle,
  Search,
  ShoppingCart,
  Sparkles,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import type { AppLogoKey } from "@/features/apps/lib/constants";

const LOGO_MAP: Record<AppLogoKey, LucideIcon> = {
  puzzle: Puzzle,
  truck: Truck,
  "message-square": MessageSquare,
  "message-circle": MessageCircle,
  star: Star,
  "shopping-cart": ShoppingCart,
  "bar-chart-3": BarChart3,
  "credit-card": CreditCard,
  sparkles: Sparkles,
  boxes: Boxes,
  search: Search,
  megaphone: Megaphone,
  mail: Mail,
  phone: Phone,
  bot: Bot,
  code: Code,
  palette: Palette,
  zap: Zap,
};

type AppLogoProps = {
  logoKey: string;
  name: string;
  className?: string;
};

export function AppLogo({ logoKey, name, className }: AppLogoProps) {
  const Icon = LOGO_MAP[logoKey as AppLogoKey] ?? Puzzle;

  return (
    <div
      className={`flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent ${className ?? ""}`}
    >
      <Icon className="size-6" aria-hidden />
      <span className="sr-only">{name}</span>
    </div>
  );
}
