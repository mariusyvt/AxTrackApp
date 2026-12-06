"use client";

import Segmented from "@/components/ui/Segmented";
import { DayOfWeek } from "@/types/workout.types";
import { DAYS } from "@/utils/days.utils";

const OPTIONS = DAYS.map((d) => ({ value: d.value, label: d.short, ariaLabel: d.label }));

/** Choix du jour de la séance : 7 cases Lun → Dim. */
export default function DayPicker({ value, onChange }: { value: DayOfWeek | null; onChange: (day: DayOfWeek) => void }) {
    return <Segmented label="Jour de la séance" options={OPTIONS} value={value} onChange={onChange} compact />;
}
