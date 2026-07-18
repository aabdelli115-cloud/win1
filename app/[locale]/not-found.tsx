import { getTranslations } from "next-intl/server";
import { Link } from "@/shared/i18n/navigation";
import { ArrowLeft, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default async function NotFound() {
  const t = await getTranslations("notFound");

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <div className="text-center">
        <p className="text-8xl font-bold gradient-text">{t("code")}</p>
        <h1 className="mt-4 text-2xl font-bold text-foreground sm:text-3xl">
          {t("title")}
        </h1>
        <p className="mt-2 max-w-md text-muted-foreground">{t("description")}</p>
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <Button asChild>
            <Link href="/">
              <Home className="h-4 w-4" />
              {t("goHome")}
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/contact">
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
              {t("contactSupport")}
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
