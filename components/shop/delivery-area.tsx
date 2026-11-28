"use client";

import { ChevronDownIcon, MapPinIcon } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { BottomSheet } from "@/components/shared/bottom-sheet";
import { FormField, inputClass } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { setDeliveryArea } from "@/lib/actions/delivery-area";
import { DISTRICTS } from "@/lib/config/districts";
import { cn } from "@/lib/utils";
import { useShopState } from "./shop-state";

/**
 * Mobile header "Deliver to Dhanmondi, Dhaka" line (designs/mobile/Main.dc.html).
 * The value comes from the shop store (`deliverTo`: the saved address, else the
 * picker's cookie). Tapping it opens a bottom sheet to choose district + area;
 * when nothing is known it reads "Choose delivery area".
 */
export function DeliverTo() {
  const { ready, user, deliverTo } = useShopState();
  const [open, setOpen] = useState(false);

  if (!ready) return <Skeleton className="mt-0.5 h-3 w-36" />;

  return (
    <BottomSheet
      open={open}
      onOpenChange={setOpen}
      title="Delivery area"
      description="We use it to show delivery options. Checkout still asks for your full address."
      trigger={
        <button
          type="button"
          className="-my-1.5 flex max-w-full min-w-0 items-center gap-0.75 py-1.5 text-[0.6875rem] leading-tight text-text-subtle"
        >
          <MapPinIcon aria-hidden className="size-2.75 shrink-0 stroke-[2.4] text-primary-strong" />
          <span className="truncate">{deliverTo ? `Deliver to ${deliverTo}` : "Choose delivery area"}</span>
          <ChevronDownIcon aria-hidden className="size-3 shrink-0" />
        </button>
      }
    >
      <DeliveryAreaForm current={deliverTo} signedIn={!!user} onDone={() => setOpen(false)} />
    </BottomSheet>
  );
}

function DeliveryAreaForm({ current, signedIn, onDone }: { current: string | null; signedIn: boolean; onDone: () => void }) {
  const [currentArea = "", currentDistrict = ""] = current?.split(/,\s*(?=[^,]+$)/) ?? [];
  const [area, setArea] = useState(currentArea);
  const [district, setDistrict] = useState(DISTRICTS.includes(currentDistrict as never) ? currentDistrict : "");
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>({});
  const [pending, start] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      const res = await setDeliveryArea({ area, district: district as (typeof DISTRICTS)[number] });
      if (res.ok) {
        toast.success(`Delivering to ${res.data.label}`);
        onDone();
      } else {
        setErrors(res.fieldErrors ?? {});
        if (!res.fieldErrors) toast.error(res.error);
      }
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4 pb-4">
      <FormField label="District" htmlFor="deliver-district" error={errors.district?.[0]} errorId="deliver-district-error">
        <div className="relative">
          <select
            id="deliver-district"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            required
            autoComplete="address-level1"
            aria-invalid={!!errors.district || undefined}
            aria-describedby={errors.district ? "deliver-district-error" : undefined}
            className={cn(inputClass, "appearance-none pr-10 read-only:bg-background read-only:text-foreground", !district && "read-only:text-muted-foreground")}
          >
            <option value="" disabled>
              Select
            </option>
            {DISTRICTS.map((d) => (
              <option key={d} value={d} className="text-foreground">
                {d}
              </option>
            ))}
          </select>
          <ChevronDownIcon aria-hidden className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2" />
        </div>
      </FormField>
      <FormField label="Area" htmlFor="deliver-area" error={errors.area?.[0]} errorId="deliver-area-error">
        <input
          id="deliver-area"
          value={area}
          onChange={(e) => setArea(e.target.value)}
          required
          maxLength={60}
          autoComplete="address-level2"
          placeholder="e.g. Dhanmondi"
          aria-invalid={!!errors.area || undefined}
          aria-describedby={errors.area ? "deliver-area-error" : undefined}
          className={inputClass}
        />
      </FormField>
      <Button type="submit" size="lg" disabled={pending} className="h-12 rounded-xl bg-primary-strong text-primary-strong-foreground">
        {pending ? "Saving…" : "Deliver here"}
      </Button>
      {signedIn && (
        <Link href="/account/settings#billing" onClick={onDone} className="tap-target flex items-center justify-center text-copy font-medium text-primary-strong">
          Manage saved addresses
        </Link>
      )}
    </form>
  );
}
