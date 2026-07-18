"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { MarketingLayout } from "@/components/layout/marketing-layout";
import { PageTransition } from "@/components/layout/page-transition";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/components/ui/toast";

const infoKeys = ["email", "phone", "office"] as const;
const infoIcons = { email: Mail, phone: Phone, office: MapPin };

function ContactForm() {
  const t = useTranslations("contact.form");
  const tToast = useTranslations("contact.toast");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    setIsSubmitting(false);
    toast.success(tToast("title"), {
      description: tToast("description"),
    });
    (e.target as HTMLFormElement).reset();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="firstName">{t("firstName")}</Label>
          <Input
            id="firstName"
            name="firstName"
            placeholder={t("firstNamePlaceholder")}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="lastName">{t("lastName")}</Label>
          <Input
            id="lastName"
            name="lastName"
            placeholder={t("lastNamePlaceholder")}
            required
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">{t("email")}</Label>
        <Input
          id="email"
          name="email"
          type="email"
          placeholder={t("emailPlaceholder")}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="subject">{t("subject")}</Label>
        <Input
          id="subject"
          name="subject"
          placeholder={t("subjectPlaceholder")}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="message">{t("message")}</Label>
        <Textarea
          id="message"
          name="message"
          placeholder={t("messagePlaceholder")}
          required
        />
      </div>
      <Button
        type="submit"
        size="lg"
        className="w-full group"
        disabled={isSubmitting}
      >
        {isSubmitting ? t("submitting") : t("submit")}
        <Send className="transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
      </Button>
    </form>
  );
}

export default function ContactPageClient() {
  const t = useTranslations("contact");

  return (
    <MarketingLayout>
      <PageTransition>
        <section className="py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                {t("title")}{" "}
                <span className="gradient-text">{t("titleHighlight")}</span>
              </h1>
              <p className="mt-4 text-lg text-muted-foreground">
                {t("description")}
              </p>
            </div>

            <div className="mt-16 grid gap-8 lg:grid-cols-3">
              <div className="space-y-6">
                {infoKeys.map((key) => {
                  const Icon = infoIcons[key];
                  return (
                    <Card key={key} className="border-transparent">
                      <CardContent className="flex items-start gap-4 p-6">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                          <Icon className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">
                            {t(`info.${key}`)}
                          </p>
                          <p className="mt-1 font-medium text-foreground">
                            {t(`info.${key}Value`)}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              <Card className="lg:col-span-2">
                <CardContent className="p-8">
                  <ContactForm />
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </PageTransition>
    </MarketingLayout>
  );
}
