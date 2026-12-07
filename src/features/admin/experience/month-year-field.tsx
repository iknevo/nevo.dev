import type { Ref } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/components/ui/select";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const FIRST_YEAR = 1990;

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  disabled?: boolean;
  id?: string;
  ref?: Ref<HTMLButtonElement>;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
};

export default function MonthYearField({
  label,
  value,
  onChange,
  onBlur,
  disabled,
  id,
  ref,
  ...aria
}: Props) {
  const [rawMonth = "", year = ""] = value.split("/");
  const month = rawMonth && rawMonth.padStart(2, "0");
  const lastYear = new Date().getFullYear() + 1;
  const years = Array.from({ length: lastYear - FIRST_YEAR + 1 }, (_, i) => String(lastYear - i));
  if (year && !years.includes(year)) years.push(year);

  const update = (nextMonth: string, nextYear: string) => onChange(`${nextMonth}/${nextYear}`);

  return (
    <div className="grid grid-cols-[1fr_1.2fr] gap-2">
      <Select
        value={month || undefined}
        onValueChange={(next) => update(next, year)}
        onOpenChange={(open) => !open && onBlur?.()}
        disabled={disabled}
      >
        <SelectTrigger ref={ref} id={id} className="w-full" aria-label={`${label} month`} {...aria}>
          <SelectValue placeholder="Month" />
        </SelectTrigger>
        <SelectContent>
          {MONTHS.map((monthLabel, index) => {
            const monthValue = String(index + 1).padStart(2, "0");
            return (
              <SelectItem key={monthValue} value={monthValue}>
                {monthLabel}
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>
      <Select
        value={year || undefined}
        onValueChange={(next) => update(month, next)}
        onOpenChange={(open) => !open && onBlur?.()}
        disabled={disabled}
      >
        <SelectTrigger className="w-full" aria-label={`${label} year`} {...aria}>
          <SelectValue placeholder="Year" />
        </SelectTrigger>
        <SelectContent>
          {years.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
