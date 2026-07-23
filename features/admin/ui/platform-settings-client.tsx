"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { savePlatformSettingAction } from "@/features/admin/actions/admin-actions";
import type { PlatformSetting } from "@/features/admin/lib/types";

export function PlatformSettingsClient({
  settings,
  labels,
}: {
  settings: PlatformSetting[];
  labels: { save: string; empty: string };
}) {
  const [key, setKey] = useState("");
  const [value, setValue] = useState("{}");
  const [isPublic, setIsPublic] = useState(false);
  const [pending, setPending] = useState(false);

  async function save() {
    try {
      const parsed = JSON.parse(value) as Record<string, unknown>;
      setPending(true);
      const result = await savePlatformSettingAction(key, parsed, isPublic);
      toast[result.success ? "success" : "error"](result.success ? labels.save : result.error);
      if (result.success) { setKey(""); setValue("{}"); setIsPublic(false); }
    } catch {
      toast.error("Invalid JSON");
    } finally {
      setPending(false);
    }
  }

  return <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
    <div className="overflow-hidden rounded-2xl border border-border/60 bg-card">
      {settings.length === 0 ? <p className="p-6 text-sm text-muted-foreground">{labels.empty}</p> :
        <ul className="divide-y divide-border/60">{settings.map((setting) => <li key={setting.key} className="p-4">
          <p className="font-medium">{setting.key}</p><pre className="mt-2 overflow-auto text-xs text-muted-foreground">{JSON.stringify(setting.value, null, 2)}</pre>
        </li>)}</ul>}
    </div>
    <section className="space-y-4 rounded-2xl border border-border/60 bg-card p-5">
      <div><Label htmlFor="setting-key">Key</Label><Input id="setting-key" value={key} onChange={(event) => setKey(event.target.value)} /></div>
      <div><Label htmlFor="setting-value">JSON value</Label><Textarea id="setting-value" value={value} onChange={(event) => setValue(event.target.value)} rows={8} /></div>
      <label className="flex items-center gap-2 text-sm"><Checkbox checked={isPublic} onCheckedChange={(checked) => setIsPublic(checked === true)} />Public setting</label>
      <Button type="button" disabled={pending || !key} onClick={save}>{labels.save}</Button>
    </section>
  </div>;
}
