"use client";

import * as React from "react";
import { CalendarDays, Clock, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Calendar, DateObject } from "react-multi-date-picker";
import TimePicker from "react-multi-date-picker/plugins/time_picker";
import gregorian from "react-date-object/calendars/gregorian";
import persian from "react-date-object/calendars/persian";
import gregorian_en from "react-date-object/locales/gregorian_en";
import persian_fa from "react-date-object/locales/persian_fa";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

/**
 * Shared calendar / time picker (single source of truth for the whole app).
 *
 *   <DateTimePicker mode="date"     value="2025-03-21"          onChange={...} />  calendar only
 *   <DateTimePicker mode="time"     value="14:30"               onChange={...} />  clock only
 *   <DateTimePicker mode="datetime" value="2025-03-21T14:30"    onChange={...} />  calendar + clock
 *
 * - Language fa → Jalali (Shamsi) calendar + Persian digits, RTL.
 *   Any other language → Gregorian calendar + Latin digits.
 * - Light / dark follows the app theme automatically (CSS variables, see styles/date-picker.css).
 * - The value is ALWAYS exchanged as a Gregorian / 24h string (same format as the native
 *   <input type="date|time|datetime-local">), so forms, validation and the backend do not change.
 */

export type DateTimePickerMode = "date" | "time" | "datetime";

export type DateTimePickerProps = {
  /** "date" → YYYY-MM-DD, "time" → HH:mm, "datetime" → YYYY-MM-DDTHH:mm (empty string = no value). */
  value?: string | null;
  onChange: (value: string) => void;
  mode?: DateTimePickerMode;
  id?: string;
  name?: string;
  label?: string;
  error?: string;
  placeholder?: string;
  disabled?: boolean;
  /** Show a clear (×) button when a value exists. Default: true. */
  clearable?: boolean;
  /** Earliest / latest selectable day (YYYY-MM-DD or YYYY-MM-DDTHH:mm). */
  min?: string;
  max?: string;
  className?: string;
  onBlur?: () => void;
};

const pad = (n: number) => String(n).padStart(2, "0");

function parseValue(value: string | null | undefined, mode: DateTimePickerMode): Date | null {
  if (!value) return null;

  if (mode === "time") {
    const match = /^(\d{1,2}):(\d{2})/.exec(value);
    if (!match) return null;
    const date = new Date();
    date.setHours(Number(match[1]), Number(match[2]), 0, 0);
    return date;
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/.exec(value);
  if (!match) return null;

  const date = new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
    mode === "datetime" ? Number(match[4] ?? 0) : 0,
    mode === "datetime" ? Number(match[5] ?? 0) : 0,
  );
  return Number.isNaN(date.getTime()) ? null : date;
}

function serializeValue(date: Date, mode: DateTimePickerMode): string {
  const time = `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  if (mode === "time") return time;

  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  return mode === "datetime" ? `${day}T${time}` : day;
}

export function DateTimePicker({
  value,
  onChange,
  mode = "date",
  id,
  name,
  label,
  error,
  placeholder,
  disabled,
  clearable = true,
  min,
  max,
  className,
  onBlur,
}: DateTimePickerProps) {
  const t = useTranslations("datePicker");
  const locale = useLocale();
  const generatedId = React.useId();
  const fieldId = id ?? generatedId;
  const [open, setOpen] = React.useState(false);

  const isJalali = locale === "fa";
  const calendar = isJalali ? persian : gregorian;
  const dateLocale = isJalali ? persian_fa : gregorian_en;

  const displayFormat = React.useMemo(() => {
    const dayFormat = isJalali ? "YYYY/MM/DD" : "YYYY-MM-DD";
    if (mode === "time") return "HH:mm";
    return mode === "datetime" ? `${dayFormat} HH:mm` : dayFormat;
  }, [isJalali, mode]);

  const toDateObject = React.useCallback(
    (date: Date) => new DateObject({ date, calendar, locale: dateLocale }),
    [calendar, dateLocale],
  );

  const current = React.useMemo(() => parseValue(value, mode), [value, mode]);

  const calendarValue = React.useMemo(() => {
    if (current) return toDateObject(current);
    if (mode === "time") {
      const midnight = new Date();
      midnight.setHours(0, 0, 0, 0);
      return toDateObject(midnight);
    }
    return undefined;
  }, [current, mode, toDateObject]);

  const displayText = current ? toDateObject(current).format(displayFormat) : "";

  const minDate = React.useMemo(() => parseValue(min, "date") ?? undefined, [min]);
  const maxDate = React.useMemo(() => parseValue(max, "date") ?? undefined, [max]);

  const fallbackPlaceholder =
    mode === "time" ? t("selectTime") : mode === "datetime" ? t("selectDateTime") : t("selectDate");

  const handleCalendarChange = (selected: DateObject | DateObject[] | null) => {
    const picked = Array.isArray(selected) ? selected[0] : selected;
    if (!picked) return;

    onChange(serializeValue(picked.toDate(), mode));
    if (mode === "date") setOpen(false);
  };

  const handleToday = () => {
    const now = new Date();
    if (mode === "date") now.setHours(0, 0, 0, 0);
    onChange(serializeValue(now, mode));
    if (mode === "date") setOpen(false);
  };

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) onBlur?.();
  };

  const showClear = clearable && !!current && !disabled;
  const Icon = mode === "time" ? Clock : CalendarDays;


  
  return (
    <div className="flex flex-col gap-2">
      {label ? <Label htmlFor={fieldId}>{label}</Label> : null}

      <div className="relative">
        <Popover open={open} onOpenChange={handleOpenChange}>
          <PopoverTrigger asChild>
            <button
              id={fieldId}
              name={name}
              type="button"
              disabled={disabled}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${fieldId}-error` : undefined}
              className={cn(
                "flex h-(--density-control) w-full min-w-0 items-center gap-2 rounded-lg border border-input bg-transparent px-3 py-1 text-start text-sm shadow-xs outline-none transition-[color,box-shadow,border-color]",
                "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
                "disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50",
                "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
                showClear && "pe-9",
                className,
              )}
            >
              <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              <span
                dir="ltr"
                className={cn("min-w-0 flex-1 truncate text-start", !displayText && "text-muted-foreground")}
              >
                {displayText || placeholder || fallbackPlaceholder}
              </span>
            </button>
          </PopoverTrigger>

          <PopoverContent>
            <div className="sp-calendar">
              <Calendar
                key={`${locale}-${mode}`}
                value={calendarValue}
                onChange={handleCalendarChange}
                calendar={calendar}
                locale={dateLocale}
                format={displayFormat}
                minDate={minDate}
                maxDate={maxDate}
                disableDayPicker={mode === "time"}
                showOtherDays
                plugins={mode === "date" ? [] : [<TimePicker key="time" hideSeconds />]}
              />

              <div className="flex items-center justify-between gap-2 border-t px-2 py-2">
                <Button type="button" variant="ghost" size="sm" onClick={handleToday}>
                  {mode === "date" ? t("today") : t("now")}
                </Button>

                {mode !== "date" ? (
                  <Button type="button" size="sm" onClick={() => handleOpenChange(false)}>
                    {t("done")}
                  </Button>
                ) : null}
              </div>
            </div>
          </PopoverContent>
        </Popover>

        {showClear ? (
          <button
            type="button"
            aria-label={t("clear")}
            title={t("clear")}
            onClick={() => onChange("")}
            className="absolute end-2 top-1/2 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <X className="size-3.5" aria-hidden />
          </button>
        ) : null}
      </div>

      {error ? (
        <p id={`${fieldId}-error`} role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
