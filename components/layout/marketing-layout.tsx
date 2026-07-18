import { Navbar } from "./navbar";
import { Footer } from "./footer";

interface MarketingLayoutProps {
  children: React.ReactNode;
}

export function MarketingLayout({ children }: MarketingLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1 pt-[4.25rem]">{children}</main>
      <Footer />
    </div>
  );
}
