import {
  BarChart3,
  CreditCard,
  LayoutDashboard,
  Megaphone,
  Package,
  Palette,
  Puzzle,
  Server,
  Settings,
  Shield,
  ShoppingCart,
  Store,
  Tag,
  UserCircle,
  Users,
  type LucideIcon,
} from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  "layout-dashboard": LayoutDashboard,
  package: Package,
  "shopping-cart": ShoppingCart,
  users: Users,
  "bar-chart-3": BarChart3,
  megaphone: Megaphone,
  tag: Tag,
  puzzle: Puzzle,
  palette: Palette,
  store: Store,
  "user-circle": UserCircle,
  settings: Settings,
  shield: Shield,
  "credit-card": CreditCard,
  server: Server,
};

export function getDashboardIcon(icon: string): LucideIcon {
  return iconMap[icon] ?? LayoutDashboard;
}
