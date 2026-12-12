"use client";

import { useApiError } from "@/hooks/use-api-error";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";

import { DateTimePicker } from "@/components/shared/date-time-picker";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";


import {
  createExamSession,
  updateExamSession,
} from "../api";

import type { ExamSessionDto } from "../types";
import { useTranslations } from "next-intl";

const examSessionFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "titleRequired")
      .max(100, "titleTooLong"),

    examDate: z.string().min(1, "dateRequired"),

    startTime: z.string().min(1, "startRequired"),

    endTime: z.string().min(1, "endRequired"),

    isActive: z.boolean(),
  })
  .superRefine((value, ctx) => {
    if (
      value.startTime &&
      value.endTime &&
      value.endTime <= value.startTime
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["endTime"],
        message: "endAfterStart",
      });
    }
  });

type ExamSessionFormInput = z.input<typeof examSessionFormSchema>;
type ExamSessionFormValues = z.output<typeof examSessionFormSchema>;

type ExamSessionFormSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  examSession: ExamSessionDto | null;
  onSaved: () => void;
};

const emptyValues: ExamSessionFormInput = {
  title: "",
  examDate: "",
  startTime: "08:00",
  endTime: "12:00",
  isActive: true,
};

const inputClassName =
  "h-(--density-control) w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

function getDateValue(value: string): string {
  return value.slice(0, 10);
}

function getTimeValue(value: string): string {
  return value.slice(0, 5);
}

export function ExamSessionFormSheet({
  open,
  onOpenChange,
  examSession,
  onSaved,
}: ExamSessionFormSheetProps) {
  const tl = useTranslations("screens.examSessions.examSessionFormSheet");
  const { errorText } = useApiError();
  const isEdit = examSession !== null;
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ExamSessionFormInput, unknown, ExamSessionFormValues>({
    resolver: zodResolver(examSessionFormSchema),
    defaultValues: emptyValues,
  });

  useEffect(() => {
    if (!open) return;

    setFormError(null);

    if (examSession) {
      reset({
        title: examSession.title,
        examDate: getDateValue(examSession.examDate),
        startTime: getTimeValue(examSession.startTime),
        endTime: getTimeValue(examSession.endTime),
        isActive: examSession.isActive,
      });
    } else {
      reset(emptyValues);
    }
  }, [open, examSession, reset]);

  async function onSubmit(values: ExamSessionFormValues) {
    setFormError(null);

    const payload = {
      title: values.title.trim(),
      examDate: `${values.examDate}T00:00:00`,
      startTime: `${values.startTime}:00`,
      endTime: `${values.endTime}:00`,
    };

    try {
      if (examSession) {
        await updateExamSession(examSession.id, {
          ...payload,
          isActive: values.isActive,
        });

        toast.success(tl("examSessionUpdatedSuccessfully"));
      } else {
        await createExamSession(payload);

        toast.success(tl("examSessionCreatedSuccessfully"));
      }

      onOpenChange(false);
      onSaved();
    } catch (error) {
      setFormError(
        errorText(error, tl("couldnTSaveTheExam")),
      );
    }
  }

  return (
<Dialog open={open} onOpenChange={onOpenChange}>
  <DialogContent className="flex max-h-[90vh] w-[calc(100%-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">

    <DialogHeader className="border-b px-6 py-4">
      <DialogTitle>
            {isEdit ? tl("editExamSession") : tl("createNewExamSession")}
          </DialogTitle>

      <DialogDescription>
            {tl("specifyTheTitleDateAnd")}
         </DialogDescription>
    </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-3">
            {formError && (
              <div
                role="alert"
                className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
              >
                {formError}
              </div>
            )}

            <section className="space-y-4">
              <h3 className="text-sm font-semibold">
                {tl("sessionDetails")}
              </h3>

              <div className="flex flex-col gap-2">
                <label htmlFor="exam-session-title" className="text-sm font-medium">
                  {tl("sessionTitle")}
                </label>

                <input
                  id="exam-session-title"
                  type="text"
                  maxLength={100}
                  placeholder={tl("eGMorningSessionOf")}
                  className={inputClassName}
                  {...register("title")}
                />

                {errors.title?.message && (
                  <p className="text-xs text-destructive">
                    {tl(`validation.${errors.title.message}`)}
                  </p>
                )}
              </div>

              <Controller
                control={control}
                name="examDate"
                render={({ field }) => (
                  <DateTimePicker
                    id="exam-session-date"
                    mode="date"
                    label={tl("examDate")}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    clearable={false}
                    error={
                      errors.examDate?.message
                        ? tl(`validation.${errors.examDate.message}`)
                        : undefined
                    }
                  />
                )}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <Controller
                  control={control}
                  name="startTime"
                  render={({ field }) => (
                    <DateTimePicker
                      id="exam-session-start"
                      mode="time"
                      label={tl("startTime")}
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      clearable={false}
                      error={
                        errors.startTime?.message
                          ? tl(`validation.${errors.startTime.message}`)
                          : undefined
                      }
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="endTime"
                  render={({ field }) => (
                    <DateTimePicker
                      id="exam-session-end"
                      mode="time"
                      label={tl("endTime")}
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      clearable={false}
                      error={
                        errors.endTime?.message
                          ? tl(`validation.${errors.endTime.message}`)
                          : undefined
                      }
                    />
                  )}
                />
              </div>

              {isEdit && (
                <label className="flex cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    className="size-4 accent-primary"
                    {...register("isActive")}
                  />

                  <span className="text-sm">
                    {tl("thisExamSessionIsActive")}
                  </span>
                </label>
              )}
            </section>
          </div>

    <DialogFooter className="border-t px-6 py-4">
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={() => onOpenChange(false)}
              >
                {tl("cancel")}
              </Button>

              <Button
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting && (
                  <Loader2 className="size-4 animate-spin" />
                )}

                {isEdit ? tl("saveChanges") : tl("createSession")}
              </Button>
            </div>
    </DialogFooter>
        </form>
    </DialogContent>
</Dialog>
  );
}