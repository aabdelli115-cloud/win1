"use client";

import { useCallback, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { useTranslations } from "next-intl";
import { toast } from "@/components/ui/toast";
import {
  completeOnboardingAction,
  saveOnboardingCategoryAction,
  saveOnboardingLogoPreferenceAction,
  saveOnboardingNameAction,
  saveOnboardingPersonalityAction,
} from "@/features/onboarding/actions/onboarding-actions";
import {
  ONBOARDING_STEPS,
  type LogoPreference,
  type OnboardingCategory,
  type OnboardingPersonality,
  type OnboardingStep,
} from "@/features/onboarding/lib/constants";
import { FloatingProgress } from "@/features/onboarding/ui/floating-progress";
import { OnboardingShell } from "@/features/onboarding/ui/onboarding-shell";
import {
  BuildingStep,
  CategoryStep,
  LogoStep,
  NameStep,
  PersonalityStep,
  SuccessStep,
  WelcomeStep,
} from "@/features/onboarding/ui/onboarding-steps";

export type OnboardingStoreState = {
  id: string;
  name: string;
  slug: string;
  plan: string;
  category: string | null;
  personality: string | null;
  logoPreference: string | null;
  onboardingStep: number;
  onboardingCompleted: boolean;
};

type OnboardingExperienceProps = {
  initialStore: OnboardingStoreState;
};

const PROGRESS_STEPS = 4;

function stepToProgress(step: OnboardingStep): number {
  if (step <= ONBOARDING_STEPS.welcome) return 0;
  if (step === ONBOARDING_STEPS.category) return 1;
  if (step === ONBOARDING_STEPS.name) return 2;
  if (step === ONBOARDING_STEPS.personality) return 3;
  if (step === ONBOARDING_STEPS.logo) return 4;
  return 4;
}

function resolveInitialStep(store: OnboardingStoreState): OnboardingStep {
  if (store.onboardingCompleted) {
    return ONBOARDING_STEPS.success;
  }

  const saved = store.onboardingStep as OnboardingStep;

  if (saved >= ONBOARDING_STEPS.building) {
    return ONBOARDING_STEPS.building;
  }

  if (saved >= ONBOARDING_STEPS.logo && store.logoPreference) {
    return ONBOARDING_STEPS.building;
  }

  if (saved >= ONBOARDING_STEPS.personality && store.personality) {
    return ONBOARDING_STEPS.logo;
  }

  if (saved >= ONBOARDING_STEPS.name && store.name !== "My Store") {
    return ONBOARDING_STEPS.personality;
  }

  if (saved >= ONBOARDING_STEPS.category && store.category) {
    return ONBOARDING_STEPS.name;
  }

  if (saved >= ONBOARDING_STEPS.welcome) {
    return ONBOARDING_STEPS.category;
  }

  return ONBOARDING_STEPS.welcome;
}

export function OnboardingExperience({ initialStore }: OnboardingExperienceProps) {
  const t = useTranslations("onboarding");
  const [step, setStep] = useState<OnboardingStep>(() =>
    resolveInitialStep(initialStore),
  );
  const [pending, setPending] = useState(false);
  const [store, setStore] = useState(initialStore);

  const [category, setCategory] = useState<OnboardingCategory | null>(
    (store.category as OnboardingCategory | null) ?? null,
  );
  const [name, setName] = useState(
    store.name === "My Store" ? "" : store.name,
  );
  const [personality, setPersonality] = useState<OnboardingPersonality | null>(
    (store.personality as OnboardingPersonality | null) ?? null,
  );
  const [logoPreference, setLogoPreference] = useState<LogoPreference | null>(
    (store.logoPreference as LogoPreference | null) ?? null,
  );

  const progressCurrent = stepToProgress(step);
  const showProgress =
    step >= ONBOARDING_STEPS.category && step <= ONBOARDING_STEPS.logo;

  const handleError = useCallback(
    (error?: string) => {
      toast.error(t("errors.generic"), {
        description: error,
      });
    },
    [t],
  );

  async function handleCategoryContinue() {
    if (!category) return;
    setPending(true);
    const result = await saveOnboardingCategoryAction(category);
    setPending(false);
    if (!result.success) {
      handleError(result.error);
      return;
    }
    setStore((prev) => ({ ...prev, category }));
    setStep(ONBOARDING_STEPS.name);
  }

  async function handleNameContinue() {
    const trimmed = name.trim();
    if (trimmed.length < 2) return;
    setPending(true);
    const result = await saveOnboardingNameAction(trimmed);
    setPending(false);
    if (!result.success) {
      handleError(result.error);
      return;
    }
    setStore((prev) => ({ ...prev, name: trimmed }));
    setStep(ONBOARDING_STEPS.personality);
  }

  async function handlePersonalityContinue() {
    if (!personality) return;
    setPending(true);
    const result = await saveOnboardingPersonalityAction(personality);
    setPending(false);
    if (!result.success) {
      handleError(result.error);
      return;
    }
    setStore((prev) => ({ ...prev, personality }));
    setStep(ONBOARDING_STEPS.logo);
  }

  async function handleLogoContinue() {
    if (!logoPreference) return;
    setPending(true);
    const result = await saveOnboardingLogoPreferenceAction(logoPreference);
    setPending(false);
    if (!result.success) {
      handleError(result.error);
      return;
    }
    setStore((prev) => ({ ...prev, logoPreference }));
    setStep(ONBOARDING_STEPS.building);
  }

  const handleBuildingComplete = useCallback(async () => {
    const result = await completeOnboardingAction();
    if (!result.success) {
      handleError(result.error);
      return;
    }
    setStore((prev) => ({ ...prev, onboardingCompleted: true }));
    setStep(ONBOARDING_STEPS.success);
  }, [handleError]);

  return (
    <OnboardingShell
      progress={
        <FloatingProgress
          visible={showProgress}
          current={progressCurrent}
          total={PROGRESS_STEPS}
          label={t("progress.label", {
            current: progressCurrent,
            total: PROGRESS_STEPS,
          })}
        />
      }
    >
      <AnimatePresence mode="wait">
        {step === ONBOARDING_STEPS.welcome && (
          <WelcomeStep
            key="welcome"
            onContinue={() => setStep(ONBOARDING_STEPS.category)}
          />
        )}
        {step === ONBOARDING_STEPS.category && (
          <CategoryStep
            key="category"
            value={category}
            onSelect={setCategory}
            onContinue={handleCategoryContinue}
            pending={pending}
          />
        )}
        {step === ONBOARDING_STEPS.name && (
          <NameStep
            key="name"
            value={name}
            category={category}
            onChange={setName}
            onContinue={handleNameContinue}
            pending={pending}
          />
        )}
        {step === ONBOARDING_STEPS.personality && (
          <PersonalityStep
            key="personality"
            value={personality}
            onSelect={setPersonality}
            onContinue={handlePersonalityContinue}
            pending={pending}
          />
        )}
        {step === ONBOARDING_STEPS.logo && (
          <LogoStep
            key="logo"
            value={logoPreference}
            onSelect={setLogoPreference}
            onContinue={handleLogoContinue}
            pending={pending}
          />
        )}
        {step === ONBOARDING_STEPS.building && (
          <BuildingStep key="building" onComplete={handleBuildingComplete} />
        )}
        {step === ONBOARDING_STEPS.success && (
          <SuccessStep
            key="success"
            storeName={store.name}
            storeSlug={store.slug}
            plan={store.plan}
          />
        )}
      </AnimatePresence>
    </OnboardingShell>
  );
}
