"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/shared/lib/utils";
import { staggerContainer, fadeInUp } from "@/shared/lib/motion";
import {
  CATEGORY_EMOJI,
  LOGO_PREFERENCES,
  ONBOARDING_CATEGORIES,
  ONBOARDING_PERSONALITIES,
  PERSONALITY_EMOJI,
  PERSONALITY_PALETTES,
  type LogoPreference,
  type OnboardingCategory,
  type OnboardingPersonality,
} from "@/features/onboarding/lib/constants";
import { generateStoreNameSuggestions } from "@/features/onboarding/lib/name-suggestions";
import {
  PersonalityPreview,
  SuccessIllustration,
  WelcomeIllustration,
} from "@/features/onboarding/ui/onboarding-illustrations";
import { StepHeading, StepPanel } from "@/features/onboarding/ui/onboarding-shell";
import {
  BUILDING_TASK_KEYS,
} from "@/features/onboarding/lib/constants";
import { Link } from "@/shared/i18n/navigation";
import { buildStorePublicUrl } from "@/infrastructure/store/urls";

type WelcomeStepProps = {
  onContinue: () => void;
};

export function WelcomeStep({ onContinue }: WelcomeStepProps) {
  const t = useTranslations("onboarding.welcome");

  return (
    <StepPanel>
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="order-2 space-y-8 text-center lg:order-1 lg:text-start">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm text-primary"
          >
            <Sparkles className="size-4" />
            {t("assistantHint")}
          </motion.div>
          <div className="space-y-4">
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              {t("headline")}
            </h1>
            <p className="text-lg text-muted-foreground sm:text-xl">
              {t("subtitle")}
            </p>
          </div>
          <Button size="xl" className="min-w-[200px] shadow-primary" onClick={onContinue}>
            {t("cta")}
          </Button>
        </div>
        <div className="order-1 lg:order-2">
          <WelcomeIllustration />
        </div>
      </div>
    </StepPanel>
  );
}

type CategoryStepProps = {
  value: OnboardingCategory | null;
  onSelect: (category: OnboardingCategory) => void;
  onContinue: () => void;
  pending: boolean;
};

export function CategoryStep({
  value,
  onSelect,
  onContinue,
  pending,
}: CategoryStepProps) {
  const t = useTranslations("onboarding.category");

  return (
    <StepPanel>
      <StepHeading title={t("title")} subtitle={t("subtitle")} />
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4"
      >
        {ONBOARDING_CATEGORIES.map((key, i) => {
          const selected = value === key;
          return (
            <motion.button
              key={key}
              type="button"
              variants={fadeInUp}
              custom={i}
              onClick={() => onSelect(key)}
              className={cn(
                "group winmax-card flex min-h-[120px] flex-col items-center justify-center gap-3 rounded-2xl border p-4 text-center transition-all duration-300",
                "hover:-translate-y-0.5 hover:shadow-lg",
                selected
                  ? "border-primary bg-primary/5 shadow-primary ring-2 ring-primary/30"
                  : "border-white/40 hover:border-primary/30",
              )}
            >
              <span className="text-3xl">{CATEGORY_EMOJI[key]}</span>
              <span className="text-sm font-semibold sm:text-base">
                {t(`items.${key}`)}
              </span>
            </motion.button>
          );
        })}
      </motion.div>
      <div className="mt-10 flex justify-center">
        <Button
          size="lg"
          disabled={!value || pending}
          onClick={onContinue}
          className="min-w-[180px]"
        >
          {t("continue")}
        </Button>
      </div>
    </StepPanel>
  );
}

type NameStepProps = {
  value: string;
  category: OnboardingCategory | null;
  onChange: (name: string) => void;
  onContinue: () => void;
  pending: boolean;
};

export function NameStep({
  value,
  category,
  onChange,
  onContinue,
  pending,
}: NameStepProps) {
  const t = useTranslations("onboarding.name");
  const [suggestions, setSuggestions] = useState(() =>
    generateStoreNameSuggestions(category),
  );

  function refreshSuggestions() {
    setSuggestions(generateStoreNameSuggestions(category));
  }

  return (
    <StepPanel className="mx-auto max-w-2xl">
      <StepHeading title={t("title")} subtitle={t("subtitle")} />
      <div className="space-y-6">
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={t("placeholder")}
          className="h-14 rounded-2xl px-5 text-lg shadow-soft"
          autoFocus
        />
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">{t("aiHint")}</p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => onChange(name)}
                className={cn(
                  "rounded-xl border px-4 py-2 text-sm font-medium transition-all",
                  value === name
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-card hover:border-primary/40 hover:bg-muted/50",
                )}
              >
                {name}
              </button>
            ))}
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={refreshSuggestions}
            className="text-primary"
          >
            {t("suggestMore")}
          </Button>
        </div>
        <Button
          size="lg"
          className="w-full"
          disabled={value.trim().length < 2 || pending}
          onClick={onContinue}
        >
          {t("continue")}
        </Button>
      </div>
    </StepPanel>
  );
}

type PersonalityStepProps = {
  value: OnboardingPersonality | null;
  onSelect: (personality: OnboardingPersonality) => void;
  onContinue: () => void;
  pending: boolean;
};

export function PersonalityStep({
  value,
  onSelect,
  onContinue,
  pending,
}: PersonalityStepProps) {
  const t = useTranslations("onboarding.personality");

  return (
    <StepPanel>
      <StepHeading title={t("title")} subtitle={t("subtitle")} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ONBOARDING_PERSONALITIES.map((key) => {
          const palette = PERSONALITY_PALETTES[key];
          const selected = value === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelect(key)}
              className={cn(
                "winmax-card rounded-2xl border p-5 text-start transition-all duration-300",
                "hover:-translate-y-0.5 hover:shadow-lg",
                selected
                  ? "border-primary ring-2 ring-primary/30 shadow-primary"
                  : "border-white/40 hover:border-primary/30",
              )}
            >
              <span className="text-2xl">{PERSONALITY_EMOJI[key]}</span>
              <p className="mt-3 text-lg font-semibold">{t(`items.${key}.label`)}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {t(`items.${key}.description`)}
              </p>
              <PersonalityPreview {...palette} />
            </button>
          );
        })}
      </div>
      <div className="mt-10 flex justify-center">
        <Button size="lg" disabled={!value || pending} onClick={onContinue}>
          {t("continue")}
        </Button>
      </div>
    </StepPanel>
  );
}

type LogoStepProps = {
  value: LogoPreference | null;
  onSelect: (preference: LogoPreference) => void;
  onContinue: () => void;
  pending: boolean;
};

export function LogoStep({ value, onSelect, onContinue, pending }: LogoStepProps) {
  const t = useTranslations("onboarding.logo");

  return (
    <StepPanel className="mx-auto max-w-3xl">
      <StepHeading title={t("title")} subtitle={t("subtitle")} />
      <div className="grid gap-4 sm:grid-cols-2">
        {LOGO_PREFERENCES.map((key) => {
          const selected = value === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelect(key)}
              className={cn(
                "winmax-card rounded-2xl border p-6 text-start transition-all duration-300",
                "hover:-translate-y-0.5 hover:shadow-lg",
                selected
                  ? "border-primary ring-2 ring-primary/30 shadow-primary"
                  : "border-white/40 hover:border-primary/30",
              )}
            >
              <p className="text-lg font-semibold">{t(`options.${key}.label`)}</p>
              <p className="mt-2 text-sm text-muted-foreground">
                {t(`options.${key}.description`)}
              </p>
            </button>
          );
        })}
      </div>
      <div className="mt-10 flex justify-center">
        <Button size="lg" disabled={!value || pending} onClick={onContinue}>
          {t("continue")}
        </Button>
      </div>
    </StepPanel>
  );
};

type BuildingStepProps = {
  onComplete: () => void;
};

export function BuildingStep({ onComplete }: BuildingStepProps) {
  const t = useTranslations("onboarding.building");
  const [completedCount, setCompletedCount] = useState(0);

  const taskDuration = 900;
  const totalDuration = BUILDING_TASK_KEYS.length * taskDuration + 400;

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    BUILDING_TASK_KEYS.forEach((_, index) => {
      timers.push(
        setTimeout(() => {
          setCompletedCount(index + 1);
        }, (index + 1) * taskDuration),
      );
    });
    timers.push(setTimeout(onComplete, totalDuration));
    return () => timers.forEach(clearTimeout);
  }, [onComplete, totalDuration]);

  return (
    <StepPanel className="mx-auto max-w-xl">
      <StepHeading title={t("title")} subtitle={t("subtitle")} />
      <div className="winmax-card space-y-3 rounded-3xl border border-white/50 p-6 shadow-xl sm:p-8">
        {BUILDING_TASK_KEYS.map((key, index) => {
          const done = index < completedCount;
          const active = index === completedCount;
          return (
            <motion.div
              key={key}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className={cn(
                "flex items-center gap-3 rounded-2xl px-4 py-3 transition-colors",
                done && "bg-primary/5",
                active && "bg-accent/10",
              )}
            >
              <motion.span
                animate={
                  done
                    ? { scale: [1, 1.2, 1], opacity: 1 }
                    : active
                      ? { opacity: [0.5, 1, 0.5] }
                      : { opacity: 0.35 }
                }
                transition={
                  active
                    ? { duration: 1.2, repeat: Infinity }
                    : { duration: 0.3 }
                }
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                  done
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {done ? "✓" : "·"}
              </motion.span>
              <span
                className={cn(
                  "text-base font-medium",
                  done ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {t(`tasks.${key}`)}
              </span>
            </motion.div>
          );
        })}
      </div>
    </StepPanel>
  );
}

type SuccessStepProps = {
  storeName: string;
  storeSlug: string;
  plan: string;
};

export function SuccessStep({ storeName, storeSlug, plan }: SuccessStepProps) {
  const t = useTranslations("onboarding.success");
  const storeUrl = buildStorePublicUrl(storeSlug);
  const planKey = (["starter", "growth", "enterprise"].includes(plan)
    ? plan
    : "starter") as "starter" | "growth" | "enterprise";

  return (
    <StepPanel>
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="order-2 space-y-8 lg:order-1">
          <div className="space-y-3 text-center lg:text-start">
            <h1 className="text-3xl font-bold sm:text-4xl lg:text-5xl">
              {t("headline")}
            </h1>
            <p className="text-lg text-muted-foreground">{t("subtitle")}</p>
          </div>
          <div className="winmax-card space-y-4 rounded-3xl border border-white/50 p-6 shadow-xl">
            <div className="flex items-center justify-between gap-4 border-b border-border/60 pb-4">
              <span className="text-sm text-muted-foreground">{t("storeName")}</span>
              <span className="font-semibold">{storeName}</span>
            </div>
            <div className="flex items-center justify-between gap-4 border-b border-border/60 pb-4">
              <span className="text-sm text-muted-foreground">{t("storeUrl")}</span>
              <span className="font-medium text-primary" dir="ltr">
                {storeUrl.replace("https://", "")}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-muted-foreground">{t("currentPlan")}</span>
              <span className="font-semibold">{t(`plans.${planKey}`)}</span>
            </div>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button size="lg" className="flex-1 shadow-primary" asChild>
              <Link href="/dashboard">{t("enterDashboard")}</Link>
            </Button>
            <Button size="lg" variant="outline" className="flex-1" asChild>
              <a href={storeUrl} target="_blank" rel="noopener noreferrer">
                {t("visitStore")}
              </a>
            </Button>
          </div>
        </div>
        <div className="order-1 lg:order-2">
          <SuccessIllustration />
        </div>
      </div>
    </StepPanel>
  );
}
