import { cn } from "@/shared/lib/utils";

type IntegrationLogoProps = {
  logo: string;
  name: string;
  className?: string;
};

const LOGO_STYLES: Record<string, string> = {
  meta: "bg-[#0081FB]/15 text-[#0081FB]",
  google: "bg-[#4285F4]/15 text-[#4285F4]",
  microsoft: "bg-[#0078D4]/15 text-[#0078D4]",
  tiktok: "bg-foreground/10 text-foreground",
  snapchat: "bg-[#FFFC00]/30 text-[#B8860B]",
  email: "bg-muted text-muted-foreground",
  resend: "bg-foreground/10 text-foreground",
  mailgun: "bg-[#F06B66]/15 text-[#F06B66]",
  sendgrid: "bg-[#1A82E2]/15 text-[#1A82E2]",
  aws: "bg-[#FF9900]/15 text-[#FF9900]",
  twilio: "bg-[#F22F46]/15 text-[#F22F46]",
  whatsapp: "bg-[#25D366]/15 text-[#25D366]",
};

export function IntegrationLogo({ logo, name, className }: IntegrationLogoProps) {
  const style = LOGO_STYLES[logo] ?? "bg-accent/15 text-accent";

  return (
    <div
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-xl text-xs font-bold uppercase",
        style,
        className,
      )}
      aria-hidden
    >
      {logo.slice(0, 2)}
    </div>
  );
}
