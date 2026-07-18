export type NavIcon =
  | "layout-dashboard"
  | "folder-kanban"
  | "layout-template"
  | "settings";

export type NavItem = {
  title: string;
  href: string;
  icon: NavIcon;
};
