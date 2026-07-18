import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

type SettingsFieldProps = {
  id: string;
  label: string;
  placeholder?: string;
  type?: string;
  description?: string;
};

export function SettingsField({
  id,
  label,
  placeholder,
  type = "text",
  description,
}: SettingsFieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type={type} placeholder={placeholder} readOnly />
      {description ? (
        <p className="text-xs text-muted-foreground">{description}</p>
      ) : null}
    </div>
  );
}
