import * as React from "react";
import { CalendarIcon, CarIcon, ClockIcon, LuggageIcon, MapPinIcon, PhoneIcon, RouteIcon, ShieldCheckIcon, StarIcon, ThumbsUpIcon, UsersIcon, WalletIcon } from "lucide-react";
import { SECTION_ICONS } from "./model";

const ICONS = { star: StarIcon, shield: ShieldCheckIcon, clock: ClockIcon, car: CarIcon, "map-pin": MapPinIcon, phone: PhoneIcon, wallet: WalletIcon, users: UsersIcon, "thumbs-up": ThumbsUpIcon, calendar: CalendarIcon, luggage: LuggageIcon, route: RouteIcon } as const;

const LABELS: Record<(typeof SECTION_ICONS)[number], string> = {
  star: "Star", shield: "Shield", clock: "Clock", car: "Car", "map-pin": "Map pin", phone: "Phone", wallet: "Wallet", users: "People", "thumbs-up": "Thumbs up", calendar: "Calendar", luggage: "Luggage", route: "Route",
};

export const ICON_OPTIONS = SECTION_ICONS.map((value) => ({ value: value as string, label: LABELS[value] }));

export function SectionIcon({ name }: { name?: string }) {
  const Icon = name ? ICONS[name as keyof typeof ICONS] : undefined;
  if (!Icon) return null;
  return (
    <span className="mb-3 grid size-11 place-items-center rounded-xl bg-bf-brand-bg text-bf-brand-strong">
      <Icon className="size-5" aria-hidden />
    </span>
  );
}
