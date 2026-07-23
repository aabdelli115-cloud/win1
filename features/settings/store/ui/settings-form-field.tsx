import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/shared/lib/utils";

export const settingsSelectClassName =
  "flex h-10 w-full rounded-xl border border-border/60 bg-surface-elevated/50 px-3 text-sm outline-none transition-colors focus-visible:border-primary/50 focus-visible:ring-2 focus-visible:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60";

type SettingsFormFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  description?: string;
  type?: string;
  error?: string;
  disabled?: boolean;
  multiline?: boolean;
  rows?: number;
  dir?: "ltr" | "rtl" | "auto";
  autoComplete?: string;
  inputMode?: "text" | "tel" | "email" | "url" | "numeric" | "decimal" | "search";
};

export function SettingsFormField({
  id,
  label,
  value,
  onChange,
  placeholder,
  description,
  type = "text",
  error,
  disabled,
  multiline,
  rows = 4,
  dir,
  autoComplete,
  inputMode,
}: SettingsFormFieldProps) {
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {multiline ? (
        <Textarea
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          rows={rows}
          dir={dir}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId}
          className={cn(error && "border-destructive focus-visible:ring-destructive/20")}
        />
      ) : (
        <Input
          id={id}
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          dir={dir}
          autoComplete={autoComplete}
          inputMode={inputMode}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId}
          className={cn(error && "border-destructive focus-visible:ring-destructive/20")}
        />
      )}
      {description ? (
        <p className="text-xs text-muted-foreground">{description}</p>
      ) : null}
      {error ? (
        <p id={errorId} className="text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

type SettingsSelectFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
  description?: string;
  error?: string;
  disabled?: boolean;
};

export function SettingsSelectField({
  id,
  label,
  value,
  onChange,
  options,
  description,
  error,
  disabled,
}: SettingsSelectFieldProps) {
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={errorId}
        className={cn(
          settingsSelectClassName,
          error && "border-destructive focus-visible:ring-destructive/20",
        )}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {description ? (
        <p className="text-xs text-muted-foreground">{description}</p>
      ) : null}
      {error ? (
        <p id={errorId} className="text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
