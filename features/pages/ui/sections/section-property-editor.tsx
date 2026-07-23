"use client";

import { useCallback, useId, type ReactNode } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type {
  DeviceBreakpoint,
  PageSection,
  SectionStyles,
  SectionType,
} from "@/features/pages/lib/types";
import { resolveSectionStyles } from "@/features/pages/lib/history/document-reducer";

type SectionPropertyEditorProps = {
  section: PageSection;
  breakpoint: DeviceBreakpoint;
  onPropsChange: (props: Record<string, unknown>) => void;
  onStylesChange: (styles: Partial<SectionStyles>) => void;
};

type FieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  dir?: "ltr" | "rtl" | "auto";
};

type TextAreaFieldProps = Omit<FieldProps, "type"> & {
  rows?: number;
};

type NumberFieldProps = {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
};

type ToggleFieldProps = {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

type SelectFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
};

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function asBoolean(value: unknown, fallback = false): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function asArray<T = Record<string, unknown>>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function TextField({
  id,
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  dir,
}: FieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        dir={dir}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

function TextAreaField({
  id,
  label,
  value,
  onChange,
  placeholder,
  rows = 4,
  dir,
}: TextAreaFieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Textarea
        id={id}
        value={value}
        placeholder={placeholder}
        rows={rows}
        dir={dir}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

function NumberField({ id, label, value, onChange, min, max }: NumberFieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="number"
        value={value}
        min={min}
        max={max}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}

function ToggleField({ id, label, checked, onChange }: ToggleFieldProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <Label htmlFor={id} className="cursor-pointer">
        {label}
      </Label>
      <Checkbox id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

function SelectField({ id, label, value, onChange, options }: SelectFieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="flex h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function ColorField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex items-center gap-2">
        <input
          id={id}
          type="color"
          value={value.startsWith("#") ? value.slice(0, 7) : "#000000"}
          onChange={(event) => onChange(event.target.value)}
          className="h-10 w-12 cursor-pointer rounded-lg border border-border bg-transparent p-1"
          aria-label={label}
        />
        <Input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="font-mono text-xs"
          dir="ltr"
          spellCheck={false}
        />
      </div>
    </div>
  );
}

type StylePanelProps = {
  styles: SectionStyles;
  onChange: (patch: Partial<SectionStyles>) => void;
};

function StylePanel({ styles, onChange }: StylePanelProps) {
  const t = useTranslations("pages");

  return (
    <div className="space-y-6">
      <div>
        <h4 className="mb-3 text-sm font-semibold text-foreground">
          {t("editor.styles.spacing")}
        </h4>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            id="paddingTop"
            label={t("editor.styles.paddingTop")}
            value={asString(styles.paddingTop)}
            onChange={(value) => onChange({ paddingTop: value })}
          />
          <TextField
            id="paddingBottom"
            label={t("editor.styles.paddingBottom")}
            value={asString(styles.paddingBottom)}
            onChange={(value) => onChange({ paddingBottom: value })}
          />
          <TextField
            id="paddingStart"
            label={t("editor.styles.paddingStart")}
            value={asString(styles.paddingStart)}
            onChange={(value) => onChange({ paddingStart: value })}
          />
          <TextField
            id="paddingEnd"
            label={t("editor.styles.paddingEnd")}
            value={asString(styles.paddingEnd)}
            onChange={(value) => onChange({ paddingEnd: value })}
          />
          <TextField
            id="marginTop"
            label={t("editor.styles.marginTop")}
            value={asString(styles.marginTop)}
            onChange={(value) => onChange({ marginTop: value })}
          />
          <TextField
            id="marginBottom"
            label={t("editor.styles.marginBottom")}
            value={asString(styles.marginBottom)}
            onChange={(value) => onChange({ marginBottom: value })}
          />
        </div>
      </div>

      <div>
        <h4 className="mb-3 text-sm font-semibold text-foreground">
          {t("editor.styles.background")}
        </h4>
        <div className="space-y-3">
          <ColorField
            id="backgroundColor"
            label={t("editor.styles.backgroundColor")}
            value={asString(styles.backgroundColor, "#ffffff")}
            onChange={(value) => onChange({ backgroundColor: value })}
          />
          <TextField
            id="backgroundImage"
            label={t("editor.styles.backgroundImage")}
            value={asString(styles.backgroundImage)}
            onChange={(value) => onChange({ backgroundImage: value })}
            placeholder="https://"
            dir="ltr"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField
              id="backgroundSize"
              label={t("editor.styles.backgroundSize")}
              value={asString(styles.backgroundSize, "cover")}
              onChange={(value) => onChange({ backgroundSize: value })}
            />
            <TextField
              id="backgroundPosition"
              label={t("editor.styles.backgroundPosition")}
              value={asString(styles.backgroundPosition, "center")}
              onChange={(value) => onChange({ backgroundPosition: value })}
            />
          </div>
          <ColorField
            id="overlayColor"
            label={t("editor.styles.overlayColor")}
            value={asString(styles.overlayColor, "#000000")}
            onChange={(value) => onChange({ overlayColor: value })}
          />
          <NumberField
            id="overlayOpacity"
            label={t("editor.styles.overlayOpacity")}
            value={asNumber(styles.overlayOpacity, 0.5)}
            min={0}
            max={1}
            onChange={(value) => onChange({ overlayOpacity: value })}
          />
        </div>
      </div>

      <div>
        <h4 className="mb-3 text-sm font-semibold text-foreground">
          {t("editor.styles.typography")}
        </h4>
        <div className="grid gap-3 sm:grid-cols-2">
          <ColorField
            id="textColor"
            label={t("editor.styles.textColor")}
            value={asString(styles.textColor, "#111827")}
            onChange={(value) => onChange({ textColor: value })}
          />
          <TextField
            id="fontSize"
            label={t("editor.styles.fontSize")}
            value={asString(styles.fontSize)}
            onChange={(value) => onChange({ fontSize: value })}
          />
          <TextField
            id="fontWeight"
            label={t("editor.styles.fontWeight")}
            value={asString(styles.fontWeight)}
            onChange={(value) => onChange({ fontWeight: value })}
          />
          <SelectField
            id="textAlign"
            label={t("editor.styles.textAlign")}
            value={asString(styles.textAlign, "start")}
            onChange={(value) =>
              onChange({ textAlign: value as SectionStyles["textAlign"] })
            }
            options={[
              { value: "start", label: t("editor.styles.alignStart") },
              { value: "center", label: t("editor.styles.alignCenter") },
              { value: "end", label: t("editor.styles.alignEnd") },
            ]}
          />
        </div>
      </div>

      <div>
        <h4 className="mb-3 text-sm font-semibold text-foreground">
          {t("editor.styles.border")}
        </h4>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            id="borderWidth"
            label={t("editor.styles.borderWidth")}
            value={asString(styles.borderWidth)}
            onChange={(value) => onChange({ borderWidth: value })}
          />
          <ColorField
            id="borderColor"
            label={t("editor.styles.borderColor")}
            value={asString(styles.borderColor, "#e5e7eb")}
            onChange={(value) => onChange({ borderColor: value })}
          />
          <TextField
            id="borderRadius"
            label={t("editor.styles.borderRadius")}
            value={asString(styles.borderRadius)}
            onChange={(value) => onChange({ borderRadius: value })}
          />
          <TextField
            id="boxShadow"
            label={t("editor.styles.boxShadow")}
            value={asString(styles.boxShadow)}
            onChange={(value) => onChange({ boxShadow: value })}
          />
        </div>
      </div>

      <div>
        <h4 className="mb-3 text-sm font-semibold text-foreground">
          {t("editor.styles.visibility")}
        </h4>
        <ToggleField
          id="hidden"
          label={t("editor.styles.hidden")}
          checked={asBoolean(styles.hidden)}
          onChange={(checked) => onChange({ hidden: checked })}
        />
      </div>
    </div>
  );
}

type ArrayEditorProps<T extends Record<string, unknown>> = {
  items: T[];
  onChange: (items: T[]) => void;
  renderItem: (
    item: T,
    index: number,
    update: (patch: Partial<T>) => void,
  ) => ReactNode;
  createItem: () => T;
  addLabel: string;
};

function ArrayEditor<T extends Record<string, unknown>>({
  items,
  onChange,
  renderItem,
  createItem,
  addLabel,
}: ArrayEditorProps<T>) {
  const updateItem = useCallback(
    (index: number, patch: Partial<T>) => {
      const next = items.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      );
      onChange(next);
    },
    [items, onChange],
  );

  const removeItem = useCallback(
    (index: number) => {
      onChange(items.filter((_, itemIndex) => itemIndex !== index));
    },
    [items, onChange],
  );

  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <div
          key={index}
          className="space-y-3 rounded-xl border border-border bg-muted/20 p-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              #{index + 1}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => removeItem(index)}
              className="h-8 text-destructive hover:text-destructive"
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
          {renderItem(item, index, (patch) => updateItem(index, patch))}
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onChange([...items, createItem()])}
        className="w-full"
      >
        <Plus className="size-4" />
        {addLabel}
      </Button>
    </div>
  );
}

function SectionPropsFields({
  section,
  onPropsChange,
}: {
  section: PageSection;
  onPropsChange: (props: Record<string, unknown>) => void;
}) {
  const t = useTranslations("pages");
  const baseId = useId();
  const props = section.props;
  const type = section.type;

  const setProp = useCallback(
    (key: string, value: unknown) => {
      onPropsChange({ [key]: value });
    },
    [onPropsChange],
  );

  const fieldId = (name: string) => `${baseId}-${name}`;

  switch (type as SectionType) {
    case "hero":
      return (
        <div className="space-y-4">
          <TextField
            id={fieldId("headline")}
            label={t("editor.props.headline")}
            value={asString(props.headline)}
            onChange={(value) => setProp("headline", value)}
          />
          <TextAreaField
            id={fieldId("subheadline")}
            label={t("editor.props.subheadline")}
            value={asString(props.subheadline)}
            onChange={(value) => setProp("subheadline", value)}
          />
          <TextField
            id={fieldId("ctaLabel")}
            label={t("editor.props.ctaLabel")}
            value={asString(props.ctaLabel)}
            onChange={(value) => setProp("ctaLabel", value)}
          />
          <TextField
            id={fieldId("ctaUrl")}
            label={t("editor.props.ctaUrl")}
            value={asString(props.ctaUrl)}
            onChange={(value) => setProp("ctaUrl", value)}
            dir="ltr"
          />
          <TextField
            id={fieldId("imageUrl")}
            label={t("editor.props.imageUrl")}
            value={asString(props.imageUrl)}
            onChange={(value) => setProp("imageUrl", value)}
            dir="ltr"
          />
          <SelectField
            id={fieldId("alignment")}
            label={t("editor.props.alignment")}
            value={asString(props.alignment, "center")}
            onChange={(value) => setProp("alignment", value)}
            options={[
              { value: "start", label: t("editor.styles.alignStart") },
              { value: "center", label: t("editor.styles.alignCenter") },
              { value: "end", label: t("editor.styles.alignEnd") },
            ]}
          />
        </div>
      );

    case "features":
      return (
        <div className="space-y-4">
          <TextField
            id={fieldId("title")}
            label={t("editor.props.title")}
            value={asString(props.title)}
            onChange={(value) => setProp("title", value)}
          />
          <TextAreaField
            id={fieldId("subtitle")}
            label={t("editor.props.subtitle")}
            value={asString(props.subtitle)}
            onChange={(value) => setProp("subtitle", value)}
          />
          <NumberField
            id={fieldId("columns")}
            label={t("editor.props.columns")}
            value={asNumber(props.columns, 3)}
            min={1}
            max={4}
            onChange={(value) => setProp("columns", value)}
          />
          <ArrayEditor
            items={asArray<{ title?: string; description?: string; icon?: string }>(
              props.items,
            )}
            onChange={(items) => setProp("items", items)}
            createItem={() => ({ title: "", description: "", icon: "star" })}
            addLabel={t("editor.props.addItem")}
            renderItem={(item, _index, update) => (
              <>
                <TextField
                  id={fieldId(`feature-title-${_index}`)}
                  label={t("editor.props.itemTitle")}
                  value={asString(item.title)}
                  onChange={(value) => update({ title: value })}
                />
                <TextAreaField
                  id={fieldId(`feature-desc-${_index}`)}
                  label={t("editor.props.itemDescription")}
                  value={asString(item.description)}
                  onChange={(value) => update({ description: value })}
                />
                <TextField
                  id={fieldId(`feature-icon-${_index}`)}
                  label={t("editor.props.icon")}
                  value={asString(item.icon)}
                  onChange={(value) => update({ icon: value })}
                />
              </>
            )}
          />
        </div>
      );

    case "benefits":
      return (
        <div className="space-y-4">
          <TextField
            id={fieldId("title")}
            label={t("editor.props.title")}
            value={asString(props.title)}
            onChange={(value) => setProp("title", value)}
          />
          <ArrayEditor
            items={asArray<{ title?: string; description?: string }>(props.items)}
            onChange={(items) => setProp("items", items)}
            createItem={() => ({ title: "", description: "" })}
            addLabel={t("editor.props.addItem")}
            renderItem={(item, index, update) => (
              <>
                <TextField
                  id={fieldId(`benefit-title-${index}`)}
                  label={t("editor.props.itemTitle")}
                  value={asString(item.title)}
                  onChange={(value) => update({ title: value })}
                />
                <TextAreaField
                  id={fieldId(`benefit-desc-${index}`)}
                  label={t("editor.props.itemDescription")}
                  value={asString(item.description)}
                  onChange={(value) => update({ description: value })}
                />
              </>
            )}
          />
        </div>
      );

    case "image_gallery":
      return (
        <div className="space-y-4">
          <TextField
            id={fieldId("title")}
            label={t("editor.props.title")}
            value={asString(props.title)}
            onChange={(value) => setProp("title", value)}
          />
          <NumberField
            id={fieldId("columns")}
            label={t("editor.props.columns")}
            value={asNumber(props.columns, 3)}
            min={1}
            max={4}
            onChange={(value) => setProp("columns", value)}
          />
          <ArrayEditor
            items={asArray<{ url?: string; alt?: string; caption?: string }>(
              props.images,
            )}
            onChange={(images) => setProp("images", images)}
            createItem={() => ({ url: "", alt: "", caption: "" })}
            addLabel={t("editor.props.addImage")}
            renderItem={(item, index, update) => (
              <>
                <TextField
                  id={fieldId(`image-url-${index}`)}
                  label={t("editor.props.imageUrl")}
                  value={asString(item.url)}
                  onChange={(value) => update({ url: value })}
                  dir="ltr"
                />
                <TextField
                  id={fieldId(`image-alt-${index}`)}
                  label={t("editor.props.altText")}
                  value={asString(item.alt)}
                  onChange={(value) => update({ alt: value })}
                />
                <TextField
                  id={fieldId(`image-caption-${index}`)}
                  label={t("editor.props.caption")}
                  value={asString(item.caption)}
                  onChange={(value) => update({ caption: value })}
                />
              </>
            )}
          />
        </div>
      );

    case "video":
      return (
        <div className="space-y-4">
          <TextField
            id={fieldId("title")}
            label={t("editor.props.title")}
            value={asString(props.title)}
            onChange={(value) => setProp("title", value)}
          />
          <TextField
            id={fieldId("videoUrl")}
            label={t("editor.props.videoUrl")}
            value={asString(props.videoUrl)}
            onChange={(value) => setProp("videoUrl", value)}
            dir="ltr"
          />
          <TextField
            id={fieldId("posterUrl")}
            label={t("editor.props.posterUrl")}
            value={asString(props.posterUrl)}
            onChange={(value) => setProp("posterUrl", value)}
            dir="ltr"
          />
          <ToggleField
            id={fieldId("autoplay")}
            label={t("editor.props.autoplay")}
            checked={asBoolean(props.autoplay)}
            onChange={(checked) => setProp("autoplay", checked)}
          />
        </div>
      );

    case "testimonials":
      return (
        <div className="space-y-4">
          <TextField
            id={fieldId("title")}
            label={t("editor.props.title")}
            value={asString(props.title)}
            onChange={(value) => setProp("title", value)}
          />
          <ArrayEditor
            items={asArray<{
              name?: string;
              quote?: string;
              rating?: number;
              avatarUrl?: string;
            }>(props.items)}
            onChange={(items) => setProp("items", items)}
            createItem={() => ({ name: "", quote: "", rating: 5, avatarUrl: "" })}
            addLabel={t("editor.props.addItem")}
            renderItem={(item, index, update) => (
              <>
                <TextField
                  id={fieldId(`testimonial-name-${index}`)}
                  label={t("editor.props.name")}
                  value={asString(item.name)}
                  onChange={(value) => update({ name: value })}
                />
                <TextAreaField
                  id={fieldId(`testimonial-quote-${index}`)}
                  label={t("editor.props.quote")}
                  value={asString(item.quote)}
                  onChange={(value) => update({ quote: value })}
                />
                <NumberField
                  id={fieldId(`testimonial-rating-${index}`)}
                  label={t("editor.props.rating")}
                  value={asNumber(item.rating, 5)}
                  min={1}
                  max={5}
                  onChange={(value) => update({ rating: value })}
                />
                <TextField
                  id={fieldId(`testimonial-avatar-${index}`)}
                  label={t("editor.props.avatarUrl")}
                  value={asString(item.avatarUrl)}
                  onChange={(value) => update({ avatarUrl: value })}
                  dir="ltr"
                />
              </>
            )}
          />
        </div>
      );

    case "before_after":
      return (
        <div className="space-y-4">
          <TextField
            id={fieldId("title")}
            label={t("editor.props.title")}
            value={asString(props.title)}
            onChange={(value) => setProp("title", value)}
          />
          <TextField
            id={fieldId("beforeImage")}
            label={t("editor.props.beforeImage")}
            value={asString(props.beforeImage)}
            onChange={(value) => setProp("beforeImage", value)}
            dir="ltr"
          />
          <TextField
            id={fieldId("afterImage")}
            label={t("editor.props.afterImage")}
            value={asString(props.afterImage)}
            onChange={(value) => setProp("afterImage", value)}
            dir="ltr"
          />
          <TextField
            id={fieldId("beforeLabel")}
            label={t("editor.props.beforeLabel")}
            value={asString(props.beforeLabel)}
            onChange={(value) => setProp("beforeLabel", value)}
          />
          <TextField
            id={fieldId("afterLabel")}
            label={t("editor.props.afterLabel")}
            value={asString(props.afterLabel)}
            onChange={(value) => setProp("afterLabel", value)}
          />
        </div>
      );

    case "faq":
      return (
        <div className="space-y-4">
          <TextField
            id={fieldId("title")}
            label={t("editor.props.title")}
            value={asString(props.title)}
            onChange={(value) => setProp("title", value)}
          />
          <ArrayEditor
            items={asArray<{ question?: string; answer?: string }>(props.items)}
            onChange={(items) => setProp("items", items)}
            createItem={() => ({ question: "", answer: "" })}
            addLabel={t("editor.props.addItem")}
            renderItem={(item, index, update) => (
              <>
                <TextField
                  id={fieldId(`faq-question-${index}`)}
                  label={t("editor.props.question")}
                  value={asString(item.question)}
                  onChange={(value) => update({ question: value })}
                />
                <TextAreaField
                  id={fieldId(`faq-answer-${index}`)}
                  label={t("editor.props.answer")}
                  value={asString(item.answer)}
                  onChange={(value) => update({ answer: value })}
                />
              </>
            )}
          />
        </div>
      );

    case "pricing":
      return (
        <div className="space-y-4">
          <TextField
            id={fieldId("title")}
            label={t("editor.props.title")}
            value={asString(props.title)}
            onChange={(value) => setProp("title", value)}
          />
          <ArrayEditor
            items={asArray<{
              name?: string;
              price?: string;
              features?: string[];
              ctaLabel?: string;
              ctaUrl?: string;
              highlighted?: boolean;
            }>(props.plans)}
            onChange={(plans) => setProp("plans", plans)}
            createItem={() => ({
              name: "",
              price: "",
              features: [],
              ctaLabel: "",
              ctaUrl: "#",
              highlighted: false,
            })}
            addLabel={t("editor.props.addPlan")}
            renderItem={(plan, index, update) => (
              <>
                <TextField
                  id={fieldId(`plan-name-${index}`)}
                  label={t("editor.props.planName")}
                  value={asString(plan.name)}
                  onChange={(value) => update({ name: value })}
                />
                <TextField
                  id={fieldId(`plan-price-${index}`)}
                  label={t("editor.props.price")}
                  value={asString(plan.price)}
                  onChange={(value) => update({ price: value })}
                />
                <TextAreaField
                  id={fieldId(`plan-features-${index}`)}
                  label={t("editor.props.featuresList")}
                  value={(plan.features ?? []).join("\n")}
                  onChange={(value) =>
                    update({
                      features: value
                        .split("\n")
                        .map((line) => line.trim())
                        .filter(Boolean),
                    })
                  }
                  rows={3}
                />
                <TextField
                  id={fieldId(`plan-cta-${index}`)}
                  label={t("editor.props.ctaLabel")}
                  value={asString(plan.ctaLabel)}
                  onChange={(value) => update({ ctaLabel: value })}
                />
                <TextField
                  id={fieldId(`plan-url-${index}`)}
                  label={t("editor.props.ctaUrl")}
                  value={asString(plan.ctaUrl)}
                  onChange={(value) => update({ ctaUrl: value })}
                  dir="ltr"
                />
                <ToggleField
                  id={fieldId(`plan-highlight-${index}`)}
                  label={t("editor.props.highlighted")}
                  checked={asBoolean(plan.highlighted)}
                  onChange={(checked) => update({ highlighted: checked })}
                />
              </>
            )}
          />
        </div>
      );

    case "countdown_timer":
      return (
        <div className="space-y-4">
          <TextField
            id={fieldId("title")}
            label={t("editor.props.title")}
            value={asString(props.title)}
            onChange={(value) => setProp("title", value)}
          />
          <TextField
            id={fieldId("endDate")}
            label={t("editor.props.endDate")}
            type="datetime-local"
            value={asString(props.endDate).slice(0, 16)}
            onChange={(value) =>
              setProp("endDate", value ? new Date(value).toISOString() : "")
            }
            dir="ltr"
          />
          <ToggleField
            id={fieldId("showDays")}
            label={t("editor.props.showDays")}
            checked={asBoolean(props.showDays, true)}
            onChange={(checked) => setProp("showDays", checked)}
          />
        </div>
      );

    case "offer":
      return (
        <div className="space-y-4">
          <TextField
            id={fieldId("title")}
            label={t("editor.props.title")}
            value={asString(props.title)}
            onChange={(value) => setProp("title", value)}
          />
          <TextAreaField
            id={fieldId("description")}
            label={t("editor.props.description")}
            value={asString(props.description)}
            onChange={(value) => setProp("description", value)}
          />
          <TextField
            id={fieldId("discountLabel")}
            label={t("editor.props.discountLabel")}
            value={asString(props.discountLabel)}
            onChange={(value) => setProp("discountLabel", value)}
          />
          <TextField
            id={fieldId("ctaLabel")}
            label={t("editor.props.ctaLabel")}
            value={asString(props.ctaLabel)}
            onChange={(value) => setProp("ctaLabel", value)}
          />
          <TextField
            id={fieldId("ctaUrl")}
            label={t("editor.props.ctaUrl")}
            value={asString(props.ctaUrl)}
            onChange={(value) => setProp("ctaUrl", value)}
            dir="ltr"
          />
        </div>
      );

    case "product_information":
      return (
        <div className="space-y-4">
          <TextField
            id={fieldId("title")}
            label={t("editor.props.title")}
            value={asString(props.title)}
            onChange={(value) => setProp("title", value)}
          />
          <TextAreaField
            id={fieldId("description")}
            label={t("editor.props.description")}
            value={asString(props.description)}
            onChange={(value) => setProp("description", value)}
          />
          <TextField
            id={fieldId("price")}
            label={t("editor.props.price")}
            value={asString(props.price)}
            onChange={(value) => setProp("price", value)}
          />
          <TextField
            id={fieldId("imageUrl")}
            label={t("editor.props.imageUrl")}
            value={asString(props.imageUrl)}
            onChange={(value) => setProp("imageUrl", value)}
            dir="ltr"
          />
        </div>
      );

    case "product_variants":
      return (
        <div className="space-y-4">
          <TextField
            id={fieldId("title")}
            label={t("editor.props.title")}
            value={asString(props.title)}
            onChange={(value) => setProp("title", value)}
          />
          <ArrayEditor
            items={asArray<{ label?: string; value?: string }>(props.variants)}
            onChange={(variants) => setProp("variants", variants)}
            createItem={() => ({ label: "", value: "" })}
            addLabel={t("editor.props.addVariant")}
            renderItem={(variant, index, update) => (
              <>
                <TextField
                  id={fieldId(`variant-label-${index}`)}
                  label={t("editor.props.variantLabel")}
                  value={asString(variant.label)}
                  onChange={(value) => update({ label: value })}
                />
                <TextField
                  id={fieldId(`variant-value-${index}`)}
                  label={t("editor.props.variantValue")}
                  value={asString(variant.value)}
                  onChange={(value) => update({ value: value })}
                />
              </>
            )}
          />
        </div>
      );

    case "trust_badges":
      return (
        <ArrayEditor
          items={asArray<{ label?: string; icon?: string }>(props.badges)}
          onChange={(badges) => onPropsChange({ badges })}
          createItem={() => ({ label: "", icon: "shield" })}
          addLabel={t("editor.props.addBadge")}
          renderItem={(badge, index, update) => (
            <>
              <TextField
                id={fieldId(`badge-label-${index}`)}
                label={t("editor.props.label")}
                value={asString(badge.label)}
                onChange={(value) => update({ label: value })}
              />
              <TextField
                id={fieldId(`badge-icon-${index}`)}
                label={t("editor.props.icon")}
                value={asString(badge.icon)}
                onChange={(value) => update({ icon: value })}
              />
            </>
          )}
        />
      );

    case "guarantee":
      return (
        <div className="space-y-4">
          <TextField
            id={fieldId("title")}
            label={t("editor.props.title")}
            value={asString(props.title)}
            onChange={(value) => setProp("title", value)}
          />
          <TextAreaField
            id={fieldId("description")}
            label={t("editor.props.description")}
            value={asString(props.description)}
            onChange={(value) => setProp("description", value)}
          />
          <TextField
            id={fieldId("icon")}
            label={t("editor.props.icon")}
            value={asString(props.icon)}
            onChange={(value) => setProp("icon", value)}
          />
        </div>
      );

    case "statistics":
      return (
        <ArrayEditor
          items={asArray<{ value?: string; label?: string }>(props.items)}
          onChange={(items) => onPropsChange({ items })}
          createItem={() => ({ value: "", label: "" })}
          addLabel={t("editor.props.addStat")}
          renderItem={(stat, index, update) => (
            <>
              <TextField
                id={fieldId(`stat-value-${index}`)}
                label={t("editor.props.statValue")}
                value={asString(stat.value)}
                onChange={(value) => update({ value: value })}
              />
              <TextField
                id={fieldId(`stat-label-${index}`)}
                label={t("editor.props.statLabel")}
                value={asString(stat.label)}
                onChange={(value) => update({ label: value })}
              />
            </>
          )}
        />
      );

    case "comparison_table":
      return (
        <div className="space-y-4">
          <TextField
            id={fieldId("title")}
            label={t("editor.props.title")}
            value={asString(props.title)}
            onChange={(value) => setProp("title", value)}
          />
          <TextAreaField
            id={fieldId("headers")}
            label={t("editor.props.tableHeaders")}
            value={asArray<string>(props.headers).join(", ")}
            onChange={(value) =>
              setProp(
                "headers",
                value
                  .split(",")
                  .map((part) => part.trim())
                  .filter(Boolean),
              )
            }
            rows={2}
          />
          <TextAreaField
            id={fieldId("rows")}
            label={t("editor.props.tableRows")}
            value={asArray<string[]>(props.rows)
              .map((row) => row.join(" | "))
              .join("\n")}
            onChange={(value) =>
              setProp(
                "rows",
                value
                  .split("\n")
                  .map((line) =>
                    line
                      .split("|")
                      .map((cell) => cell.trim())
                      .filter((cell, index, cells) =>
                        cell.length > 0 || index < cells.length,
                      ),
                  )
                  .filter((row) => row.length > 0),
              )
            }
            rows={5}
            placeholder="Feature | Us | Others"
          />
        </div>
      );

    case "cta":
      return (
        <div className="space-y-4">
          <TextField
            id={fieldId("headline")}
            label={t("editor.props.headline")}
            value={asString(props.headline)}
            onChange={(value) => setProp("headline", value)}
          />
          <TextAreaField
            id={fieldId("subheadline")}
            label={t("editor.props.subheadline")}
            value={asString(props.subheadline)}
            onChange={(value) => setProp("subheadline", value)}
          />
          <TextField
            id={fieldId("ctaLabel")}
            label={t("editor.props.ctaLabel")}
            value={asString(props.ctaLabel)}
            onChange={(value) => setProp("ctaLabel", value)}
          />
          <TextField
            id={fieldId("ctaUrl")}
            label={t("editor.props.ctaUrl")}
            value={asString(props.ctaUrl)}
            onChange={(value) => setProp("ctaUrl", value)}
            dir="ltr"
          />
        </div>
      );

    case "newsletter":
      return (
        <div className="space-y-4">
          <TextField
            id={fieldId("title")}
            label={t("editor.props.title")}
            value={asString(props.title)}
            onChange={(value) => setProp("title", value)}
          />
          <TextAreaField
            id={fieldId("description")}
            label={t("editor.props.description")}
            value={asString(props.description)}
            onChange={(value) => setProp("description", value)}
          />
          <TextField
            id={fieldId("buttonLabel")}
            label={t("editor.props.buttonLabel")}
            value={asString(props.buttonLabel)}
            onChange={(value) => setProp("buttonLabel", value)}
          />
          <TextField
            id={fieldId("placeholder")}
            label={t("editor.props.placeholder")}
            value={asString(props.placeholder)}
            onChange={(value) => setProp("placeholder", value)}
          />
        </div>
      );

    case "contact":
      return (
        <div className="space-y-4">
          <TextField
            id={fieldId("title")}
            label={t("editor.props.title")}
            value={asString(props.title)}
            onChange={(value) => setProp("title", value)}
          />
          <TextField
            id={fieldId("email")}
            label={t("editor.props.email")}
            type="email"
            value={asString(props.email)}
            onChange={(value) => setProp("email", value)}
            dir="ltr"
          />
          <TextField
            id={fieldId("phone")}
            label={t("editor.props.phone")}
            value={asString(props.phone)}
            onChange={(value) => setProp("phone", value)}
            dir="ltr"
          />
          <TextAreaField
            id={fieldId("address")}
            label={t("editor.props.address")}
            value={asString(props.address)}
            onChange={(value) => setProp("address", value)}
          />
          <ToggleField
            id={fieldId("showForm")}
            label={t("editor.props.showForm")}
            checked={asBoolean(props.showForm, true)}
            onChange={(checked) => setProp("showForm", checked)}
          />
        </div>
      );

    case "map":
      return (
        <div className="space-y-4">
          <TextField
            id={fieldId("title")}
            label={t("editor.props.title")}
            value={asString(props.title)}
            onChange={(value) => setProp("title", value)}
          />
          <TextField
            id={fieldId("embedUrl")}
            label={t("editor.props.embedUrl")}
            value={asString(props.embedUrl)}
            onChange={(value) => setProp("embedUrl", value)}
            dir="ltr"
          />
          <TextField
            id={fieldId("height")}
            label={t("editor.props.height")}
            value={asString(props.height, "400px")}
            onChange={(value) => setProp("height", value)}
          />
        </div>
      );

    case "instagram_feed":
    case "tiktok_feed":
      return (
        <div className="space-y-4">
          <TextField
            id={fieldId("title")}
            label={t("editor.props.title")}
            value={asString(props.title)}
            onChange={(value) => setProp("title", value)}
          />
          <TextField
            id={fieldId("profileUrl")}
            label={t("editor.props.profileUrl")}
            value={asString(props.profileUrl)}
            onChange={(value) => setProp("profileUrl", value)}
            dir="ltr"
          />
          <TextAreaField
            id={fieldId("embedHtml")}
            label={t("editor.props.embedHtml")}
            value={asString(props.embedHtml)}
            onChange={(value) => setProp("embedHtml", value)}
            rows={6}
            dir="ltr"
          />
        </div>
      );

    case "whatsapp_button":
      return (
        <div className="space-y-4">
          <TextField
            id={fieldId("phone")}
            label={t("editor.props.phone")}
            value={asString(props.phone)}
            onChange={(value) => setProp("phone", value)}
            dir="ltr"
          />
          <TextAreaField
            id={fieldId("message")}
            label={t("editor.props.message")}
            value={asString(props.message)}
            onChange={(value) => setProp("message", value)}
          />
          <TextField
            id={fieldId("label")}
            label={t("editor.props.label")}
            value={asString(props.label)}
            onChange={(value) => setProp("label", value)}
          />
        </div>
      );

    case "footer":
      return (
        <div className="space-y-4">
          <TextField
            id={fieldId("copyright")}
            label={t("editor.props.copyright")}
            value={asString(props.copyright)}
            onChange={(value) => setProp("copyright", value)}
          />
          <ArrayEditor
            items={asArray<{ label?: string; url?: string }>(props.links)}
            onChange={(links) => setProp("links", links)}
            createItem={() => ({ label: "", url: "#" })}
            addLabel={t("editor.props.addLink")}
            renderItem={(link, index, update) => (
              <>
                <TextField
                  id={fieldId(`link-label-${index}`)}
                  label={t("editor.props.linkLabel")}
                  value={asString(link.label)}
                  onChange={(value) => update({ label: value })}
                />
                <TextField
                  id={fieldId(`link-url-${index}`)}
                  label={t("editor.props.linkUrl")}
                  value={asString(link.url)}
                  onChange={(value) => update({ url: value })}
                  dir="ltr"
                />
              </>
            )}
          />
        </div>
      );

    case "custom_html":
      return (
        <TextAreaField
          id={fieldId("html")}
          label={t("editor.props.html")}
          value={asString(props.html)}
          onChange={(value) => setProp("html", value)}
          rows={10}
          dir="ltr"
        />
      );

    case "spacer":
      return (
        <TextField
          id={fieldId("height")}
          label={t("editor.props.height")}
          value={asString(props.height, "48px")}
          onChange={(value) => setProp("height", value)}
        />
      );

    case "divider":
      return (
        <div className="space-y-4">
          <SelectField
            id={fieldId("style")}
            label={t("editor.props.dividerStyle")}
            value={asString(props.style, "solid")}
            onChange={(value) => setProp("style", value)}
            options={[
              { value: "solid", label: t("editor.props.dividerSolid") },
              { value: "dashed", label: t("editor.props.dividerDashed") },
              { value: "dotted", label: t("editor.props.dividerDotted") },
            ]}
          />
          <ColorField
            id={fieldId("color")}
            label={t("editor.props.dividerColor")}
            value={asString(props.color, "#e5e7eb")}
            onChange={(value) => setProp("color", value)}
          />
        </div>
      );

    default:
      return (
        <p className="text-sm text-muted-foreground">
          {t("editor.noFields")}
        </p>
      );
  }
}

export function SectionPropertyEditor({
  section,
  breakpoint,
  onPropsChange,
  onStylesChange,
}: SectionPropertyEditorProps) {
  const t = useTranslations("pages");
  const resolvedStyles = resolveSectionStyles(section.styles, breakpoint);

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground">
          {t("editor.content")}
        </h3>
        <SectionPropsFields section={section} onPropsChange={onPropsChange} />
      </section>

      <section className="space-y-4 border-t border-border pt-6">
        <h3 className="text-sm font-semibold text-foreground">
          {t("editor.styles.title")}
        </h3>
        <p className="text-xs text-muted-foreground">
          {t("editor.styles.breakpointHint", { breakpoint })}
        </p>
        <StylePanel styles={resolvedStyles} onChange={onStylesChange} />
      </section>
    </div>
  );
}

export { StylePanel };
