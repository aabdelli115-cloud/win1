import {
  BarChart3,
  CreditCard,
  FileText,
  LayoutDashboard,
  Megaphone,
  Package,
  Palette,
  Plug,
  Puzzle,
  Search,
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
  search: Search,
  tag: Tag,
  puzzle: Puzzle,
  plug: Plug,
  palette: Palette,
  "file-text": FileText,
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
