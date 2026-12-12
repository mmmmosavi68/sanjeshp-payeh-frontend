
"use client";

import { useApiError } from "@/hooks/use-api-error";
import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Save, ShieldCheck, XCircle } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { toLatinDigits } from "@/lib/digits";

import {
  checkForeignEducationPayment,
  createExamRegistration,
  getExamRegistration,
  getExamRegistrationOptions,
  updateExamRegistration,
} from "../api";

import type {
  CreateExamRegistrationInput,
  UpdateExamRegistrationInput,
} from "../api";
import type {
  ExamRegistrationCapacityOptionDto,
  ExamRegistrationOptionsDto,
  ForeignEducationPaymentCheckResultDto,
} from "../types";
import { useTranslations } from "next-intl";
import { DateTimePicker } from "@/components/shared/date-time-picker";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  examId: string;
  universityId: number;
  registrationId?: string | null;
  onSaved: () => void;
}

interface FormState {
  firstName: string;
  lastName: string;
  fatherName: string;
  nationalCode: string;
  genderId: string;
  birthCertificateNumber: string;
  birthDate: string;
  studentNumber: string;
  entryYear: string;
  phoneNumber: string;
  emergencyPhoneNumber: string;
  capacityId: string;
  /** "true" | "false" | "" (انتخاب نشده) */
  isForeignNational: string;
  examLanguageId: string;
  admissionQuotaId: string;
  failedCount: string;
  /** "true" | "false" | "" (انتخاب نشده) */
  isEducatedAbroad: string;
  foreignGraduationYear: string;
  totalGpa: string;
  effectiveGpa: string;
  /** "true" | "false" | "" (انتخاب نشده) */
  isTopTwoPointFivePercentApplicant: string;
}

/** گروه «جنسیت» در جدول Codes: ۱۸/۱۰ = زن ، ۱۸/۱۱ = مرد (مقدار Select = SubCode) */
const GENDER_PRIMARY_CODE = 18;

/** مقدار Select برای «بدون سهمیه» */
const NO_QUOTA = "none";

/** گزینه‌های تعداد مردودی */
const FAILED_COUNT_OPTIONS = Array.from({ length: 11 }, (_, i) => String(i));

/** سال شمسی (۱۳۰۰ تا ۱۵۰۰) یا میلادی (۱۹۵۰ تا ۲۱۰۰) */
function isValidGraduationYear(year: number): boolean {
  return (year >= 1300 && year <= 1500) || (year >= 1950 && year <= 2100);
}

function parseGpa(value: string): number | null {
  const normalized = toLatinDigits(value).trim().replace("\u066b", ".").replace(",", ".");
  if (!normalized) return null;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

function boolToSelect(value: boolean): string {
  return value ? "true" : "false";
}

const emptyForm: FormState = {
  firstName: "",
  lastName: "",
  fatherName: "",
  nationalCode: "",
  genderId: "",
  birthCertificateNumber: "",
  birthDate: "",
  studentNumber: "",
  entryYear: "",
  phoneNumber: "",
  emergencyPhoneNumber: "",
  capacityId: "",
  isForeignNational: "",
  examLanguageId: "",
  admissionQuotaId: NO_QUOTA,
  failedCount: "",
  isEducatedAbroad: "",
  foreignGraduationYear: "",
  totalGpa: "",
  effectiveGpa: "",
  isTopTwoPointFivePercentApplicant: "",
};

const selectContentProps = {
  position: "popper" as const,
  align: "start" as const,
  sideOffset: 6,
  className: "max-h-72 w-[var(--radix-select-trigger-width)]",
};

function toNullable(value: string): string | null {
  const trimmed = value.trim();
  return trimmed || null;
}

export function StudentRegistrationFormDialog({
  open,
  onOpenChange,
  examId,
  universityId,
  registrationId,
  onSaved,
}: Props) {
  const tl = useTranslations("screens.studentRegistrations.studentRegistrationFormDialog");
  const { errorText } = useApiError();
  const isEdit = !!registrationId;

  const [form, setForm] = useState<FormState>(emptyForm);
  const [options, setOptions] = useState<ExamRegistrationOptionsDto | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [checkingPayment, setCheckingPayment] = useState(false);
  const [paymentResult, setPaymentResult] =
    useState<ForeignEducationPaymentCheckResultDto | null>(null);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;

    async function loadData() {
      setLoading(true);
      setOptions(null);
      setForm(emptyForm);
      setPaymentResult(null);

      try {
          const [registrationOptions, registration] = await Promise.all([
            getExamRegistrationOptions(examId, universityId, registrationId),
            registrationId
              ? getExamRegistration(registrationId)
              : Promise.resolve(null),
          ]);

        if (cancelled) return;

        setOptions(registrationOptions);

        if (registration) {
          setForm({
            firstName: registration.firstName,
            lastName: registration.lastName,
            fatherName: registration.fatherName ?? "",
            nationalCode: registration.nationalCode,
            genderId:
              registration.genderPrimaryCode === GENDER_PRIMARY_CODE &&
              registration.genderSubCode != null
                ? String(registration.genderSubCode)
                : "",
            birthCertificateNumber:
              registration.birthCertificateNumber ?? "",
            birthDate: registration.birthDate
              ? registration.birthDate.substring(0, 10)
              : "",
            studentNumber: registration.studentNumber ?? "",
            entryYear:
              registration.entryYear != null
                ? String(registration.entryYear)
                : "",
            phoneNumber: registration.phoneNumber ?? "",
            emergencyPhoneNumber:
              registration.emergencyPhoneNumber ?? "",
            capacityId: registration.universityExamCapacityId,
            isForeignNational: boolToSelect(registration.isForeignNational),
            examLanguageId:
              registration.examLanguageId != null
                ? String(registration.examLanguageId)
                : "",
            admissionQuotaId:
              registration.admissionQuotaId != null
                ? String(registration.admissionQuotaId)
                : NO_QUOTA,
            failedCount:
              registration.failedCount != null
                ? String(registration.failedCount)
                : "",
            isEducatedAbroad: boolToSelect(registration.isEducatedAbroad),
            foreignGraduationYear:
              registration.foreignGraduationYear != null
                ? String(registration.foreignGraduationYear)
                : "",
            totalGpa:
              registration.totalGpa != null ? String(registration.totalGpa) : "",
            effectiveGpa:
              registration.effectiveGpa != null
                ? String(registration.effectiveGpa)
                : "",
            isTopTwoPointFivePercentApplicant: boolToSelect(
              registration.isTopTwoPointFivePercentApplicant,
            ),
          });

          if (registration.isEducatedAbroad && registration.isForeignEducationPaid) {
            setPaymentResult({
              isPaid: true,
              reference: registration.foreignEducationPaymentReference,
              message: null,
            });
          }
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(
            errorText(error, tl("couldnTLoadTheForm")),
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, [open, examId, universityId, registrationId]);

  const selectedCapacity: ExamRegistrationCapacityOptionDto | undefined =
    options?.capacities.find(
      (item) => item.universityExamCapacityId === form.capacityId,
    );

  function updateField<K extends keyof FormState>(
    key: K,
    value: FormState[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  const isForeignNational = form.isForeignNational === "true";
  const isEducatedAbroad = form.isEducatedAbroad === "true";
  const examLanguages = options?.examLanguages ?? [];
  const admissionQuotas = options?.admissionQuotas ?? [];

  function handleForeignNationalChange(value: string) {
    setForm((current) => ({
      ...current,
      isForeignNational: value,
      examLanguageId:
        value === "true"
          ? // اگر فقط یک زبان فعال باشد، به‌صورت خودکار انتخاب می‌شود
            current.examLanguageId ||
            (examLanguages.length === 1 ? String(examLanguages[0].id) : "")
          : "",
      // کد ملی ایرانی فقط ۱۰ رقم است
      nationalCode:
        value === "true"
          ? current.nationalCode
          : current.nationalCode.replace(/\D/g, "").slice(0, 10),
    }));
  }

  function handleEducatedAbroadChange(value: string) {
    updateField("isEducatedAbroad", value);
    setPaymentResult(null);
    if (value !== "true") updateField("foreignGraduationYear", "");
  }

  async function handleCheckPayment() {
    const year = Number(toLatinDigits(form.foreignGraduationYear).trim());

    if (!form.nationalCode.trim()) {
      toast.error(tl("enterNationalCodeFirst"));
      return;
    }

    if (!isValidGraduationYear(year)) {
      toast.error(tl("graduationYearInvalid"));
      return;
    }

    setCheckingPayment(true);
    setPaymentResult(null);

    try {
      const result = await checkForeignEducationPayment({
        examId,
        nationalCode: form.nationalCode.trim(),
        graduationYear: year,
      });
      setPaymentResult(result);
    } catch (error) {
      toast.error(errorText(error, tl("paymentCheckFailed")));
    } finally {
      setCheckingPayment(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedCapacity) {
      toast.error(tl("selectTheExamVenueUniversity"));
      return;
    }

    if (!form.isForeignNational) {
      toast.error(tl("selectForeignNational"));
      return;
    }

    if (isForeignNational) {
      if (!/^[A-Za-z0-9]{5,20}$/.test(form.nationalCode.trim())) {
        toast.error(tl("passportInvalid"));
        return;
      }

      if (!form.examLanguageId) {
        toast.error(tl("selectExamLanguage"));
        return;
      }
    } else if (!/^\d{10}$/.test(form.nationalCode.trim())) {
      toast.error(tl("nationalIdMustBeExactly"));
      return;
    }

    if (!form.failedCount) {
      toast.error(tl("selectFailedCount"));
      return;
    }

    if (!form.isEducatedAbroad) {
      toast.error(tl("selectEducatedAbroad"));
      return;
    }

    let graduationYear: number | null = null;

    if (isEducatedAbroad) {
      graduationYear = Number(toLatinDigits(form.foreignGraduationYear).trim());

      if (!isValidGraduationYear(graduationYear)) {
        toast.error(tl("graduationYearInvalid"));
        return;
      }
    }

    const totalGpa = parseGpa(form.totalGpa);
    const effectiveGpa = parseGpa(form.effectiveGpa);

    if (effectiveGpa === null) {
      toast.error(tl("effectiveGpaRequired"));
      return;
    }

    if (
      Number.isNaN(effectiveGpa) ||
      effectiveGpa < 0 ||
      effectiveGpa > 20 ||
      (totalGpa !== null && (Number.isNaN(totalGpa) || totalGpa < 0 || totalGpa > 20))
    ) {
      toast.error(tl("gpaInvalid"));
      return;
    }

    if (!form.isTopTwoPointFivePercentApplicant) {
      toast.error(tl("selectTopApplicant"));
      return;
    }

    const commonData = {
      universityId,
      examVenueUniversityId: selectedCapacity.examVenueUniversityId,
      universityExamCapacityId: selectedCapacity.universityExamCapacityId,
      universityExamGuestCapacityId:
        selectedCapacity.universityExamGuestCapacityId,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      fatherName: toNullable(form.fatherName),
      nationalCode: isForeignNational
        ? form.nationalCode.trim().toUpperCase()
        : form.nationalCode.trim(),
      genderId: null,
      genderPrimaryCode: form.genderId ? GENDER_PRIMARY_CODE : null,
      genderSubCode: form.genderId ? Number(form.genderId) : null,
      birthCertificateNumber: toNullable(form.birthCertificateNumber),
      birthDate: form.birthDate || null,
      studentNumber: toNullable(form.studentNumber),
      entryYear: form.entryYear ? Number(form.entryYear) : null,
      phoneNumber: toNullable(form.phoneNumber),
      emergencyPhoneNumber: toNullable(form.emergencyPhoneNumber),
      isForeignNational,
      examLanguageId:
        isForeignNational && form.examLanguageId
          ? Number(form.examLanguageId)
          : null,
      admissionQuotaId:
        form.admissionQuotaId && form.admissionQuotaId !== NO_QUOTA
          ? Number(form.admissionQuotaId)
          : null,
      failedCount: Number(form.failedCount),
      isEducatedAbroad,
      foreignGraduationYear: graduationYear,
      totalGpa,
      effectiveGpa,
      isTopTwoPointFivePercentApplicant:
        form.isTopTwoPointFivePercentApplicant === "true",
      customFieldValues: [],
    };

    setSaving(true);

    try {
      if (registrationId) {
        const input: UpdateExamRegistrationInput = commonData;
        await updateExamRegistration(registrationId, input);
        toast.success(tl("candidateDetailsUpdatedSuccessfully"));
      } else {
        const input: CreateExamRegistrationInput = {
          ...commonData,
          examId,
        };
        await createExamRegistration(input);
        toast.success(tl("candidateRegisteredSuccessfully"));
      }

      onSaved();
      onOpenChange(false);
    } catch (error) {
      toast.error(
        errorText(error, tl("couldnTSaveTheCandidate")),
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        dir="rtl"
        size="xl"
        className="max-h-[90vh] overflow-y-auto"
        >
        <DialogHeader>
          <DialogTitle>
            {isEdit ? tl("editCandidateDetails") : tl("registerNewCandidate")}
          </DialogTitle>
          <DialogDescription>
            {tl("enterTheCandidateSDetails")}
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex min-h-48 items-center justify-center">
            <Loader2 className="size-7 animate-spin text-muted-foreground" />
          </div>
        ) : !options ? (
          <div className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
            {tl("couldnTLoadTheForm2")}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label={tl("firstName")} required>
                <Input
                  value={form.firstName}
                  onChange={(e) => updateField("firstName", e.target.value)}
                  maxLength={50}
                  required
                  disabled={saving}
                />
              </Field>

              <Field label={tl("lastName")} required>
                <Input
                  value={form.lastName}
                  onChange={(e) => updateField("lastName", e.target.value)}
                  maxLength={50}
                  required
                  disabled={saving}
                />
              </Field>

              <Field label={tl("fatherSName")}>
                <Input
                  value={form.fatherName}
                  onChange={(e) => updateField("fatherName", e.target.value)}
                  maxLength={50}
                  disabled={saving}
                />
              </Field>

              <Field label={tl("foreignNational")} required>
                <Select
                  value={form.isForeignNational}
                  onValueChange={handleForeignNationalChange}
                  disabled={saving}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={tl("selectOption")} />
                  </SelectTrigger>
                  <SelectContent {...selectContentProps}>
                    <SelectItem value="true">{tl("yes")}</SelectItem>
                    <SelectItem value="false">{tl("no")}</SelectItem>
                  </SelectContent>
                </Select>
              </Field>

              {isForeignNational && (
                <Field label={tl("examLanguage")} required>
                  <Select
                    value={form.examLanguageId}
                    onValueChange={(value) => updateField("examLanguageId", value)}
                    disabled={saving || examLanguages.length === 0}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={tl("selectExamLanguage2")} />
                    </SelectTrigger>
                    <SelectContent {...selectContentProps}>
                      {examLanguages.map((language) => (
                        <SelectItem key={language.id} value={String(language.id)}>
                          {language.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {examLanguages.length === 0 && (
                    <p className="text-xs text-destructive">{tl("noExamLanguage")}</p>
                  )}
                </Field>
              )}

              <Field
                label={isForeignNational ? tl("passportNumber") : tl("nationalId")}
                required
              >
                <Input
                  dir="ltr"
                  inputMode={isForeignNational ? "text" : "numeric"}
                  value={form.nationalCode}
                  onChange={(e) => {
                    const raw = toLatinDigits(e.target.value);
                    updateField(
                      "nationalCode",
                      isForeignNational
                        ? raw.replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 20)
                        : raw.replace(/\D/g, "").slice(0, 10),
                    );
                    setPaymentResult(null);
                  }}
                  maxLength={isForeignNational ? 20 : 10}
                  required
                  disabled={saving}
                />
              </Field>

              <Field label={tl("gender")}>
                <Select
                  value={form.genderId}
                  onValueChange={(value) => updateField("genderId", value)}
                  disabled={saving}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={tl("selectGender")} />
                  </SelectTrigger>
                  <SelectContent {...selectContentProps}>
                    <SelectItem value="11">{tl("male")}</SelectItem>
                    <SelectItem value="10">{tl("female")}</SelectItem>
                  </SelectContent>
                </Select>
              </Field>

              <Field label={tl("birthCertificateNumber")}>
                <Input
                  value={form.birthCertificateNumber}
                  onChange={(e) =>
                    updateField("birthCertificateNumber", e.target.value)
                  }
                  maxLength={20}
                  disabled={saving}
                />
              </Field>

              <Field label={tl("dateOfBirth")}>
                <DateTimePicker
                  mode="date"
                  value={form.birthDate}
                  onChange={(value) => updateField("birthDate", value)}
                  disabled={saving}
                />
              </Field>

              <Field label={tl("studentNumber")}>
                <Input
                  value={form.studentNumber}
                  onChange={(e) =>
                    updateField("studentNumber", e.target.value)
                  }
                  maxLength={30}
                  disabled={saving}
                />
              </Field>

              <Field label={tl("entryYear")}>
                <Input
                  type="number"
                  inputMode="numeric"
                  min={1300}
                  max={1500}
                  value={form.entryYear}
                  onChange={(e) => updateField("entryYear", e.target.value)}
                  disabled={saving}
                />
              </Field>

              <Field label={tl("phoneNumber")}>
                <Input
                  dir="ltr"
                  inputMode="tel"
                  value={form.phoneNumber}
                  onChange={(e) => updateField("phoneNumber", e.target.value)}
                  maxLength={20}
                  disabled={saving}
                />
              </Field>

              <Field label={tl("emergencyPhoneNumber")}>
                <Input
                  dir="ltr"
                  inputMode="tel"
                  value={form.emergencyPhoneNumber}
                  onChange={(e) =>
                    updateField("emergencyPhoneNumber", e.target.value)
                  }
                  maxLength={20}
                  disabled={saving}
                />
              </Field>

              <Field label={tl("admissionQuota")}>
                <Select
                  value={form.admissionQuotaId}
                  onValueChange={(value) => updateField("admissionQuotaId", value)}
                  disabled={saving}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={tl("selectOption")} />
                  </SelectTrigger>
                  <SelectContent {...selectContentProps}>
                    <SelectItem value={NO_QUOTA}>{tl("noQuota")}</SelectItem>
                    {admissionQuotas.map((quota) => (
                      <SelectItem key={quota.id} value={String(quota.id)}>
                        {quota.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field label={tl("failedCount")} required>
                <Select
                  value={form.failedCount}
                  onValueChange={(value) => updateField("failedCount", value)}
                  disabled={saving}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={tl("selectOption")} />
                  </SelectTrigger>
                  <SelectContent {...selectContentProps}>
                    {FAILED_COUNT_OPTIONS.map((count) => (
                      <SelectItem key={count} value={count}>
                        {count}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field label={tl("totalGpa")}>
                <Input
                  dir="ltr"
                  inputMode="decimal"
                  value={form.totalGpa}
                  onChange={(e) => updateField("totalGpa", e.target.value)}
                  maxLength={6}
                  disabled={saving}
                />
              </Field>

              <Field label={tl("effectiveGpa")} required>
                <Input
                  dir="ltr"
                  inputMode="decimal"
                  value={form.effectiveGpa}
                  onChange={(e) => updateField("effectiveGpa", e.target.value)}
                  maxLength={6}
                  disabled={saving}
                />
              </Field>

              <Field label={tl("topApplicant")} required>
                <Select
                  value={form.isTopTwoPointFivePercentApplicant}
                  onValueChange={(value) =>
                    updateField("isTopTwoPointFivePercentApplicant", value)
                  }
                  disabled={saving}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={tl("selectOption")} />
                  </SelectTrigger>
                  <SelectContent {...selectContentProps}>
                    <SelectItem value="true">{tl("yes")}</SelectItem>
                    <SelectItem value="false">{tl("no")}</SelectItem>
                  </SelectContent>
                </Select>
              </Field>

              <Field label={tl("educatedAbroad")} required>
                <Select
                  value={form.isEducatedAbroad}
                  onValueChange={handleEducatedAbroadChange}
                  disabled={saving}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={tl("selectOption")} />
                  </SelectTrigger>
                  <SelectContent {...selectContentProps}>
                    <SelectItem value="true">{tl("yes")}</SelectItem>
                    <SelectItem value="false">{tl("no")}</SelectItem>
                  </SelectContent>
                </Select>
              </Field>

              {isEducatedAbroad && (
                <div className="space-y-2 rounded-lg border border-dashed p-3 sm:col-span-2">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                    <div className="flex-1">
                      <Field label={tl("graduationYear")} required>
                        <Input
                          dir="ltr"
                          inputMode="numeric"
                          value={form.foreignGraduationYear}
                          onChange={(e) => {
                            updateField(
                              "foreignGraduationYear",
                              toLatinDigits(e.target.value)
                                .replace(/\D/g, "")
                                .slice(0, 4),
                            );
                            setPaymentResult(null);
                          }}
                          maxLength={4}
                          placeholder="1403"
                          disabled={saving}
                        />
                      </Field>
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCheckPayment}
                      disabled={saving || checkingPayment}
                    >
                      {checkingPayment ? (
                        <Loader2 className="me-2 size-4 animate-spin" />
                      ) : (
                        <ShieldCheck className="me-2 size-4" />
                      )}
                      {tl("checkPayment")}
                    </Button>
                  </div>

                  {paymentResult ? (
                    <p
                      className={`flex items-center gap-1.5 text-xs ${
                        paymentResult.isPaid
                          ? "text-emerald-600"
                          : "text-destructive"
                      }`}
                    >
                      {paymentResult.isPaid ? (
                        <CheckCircle2 className="size-4" />
                      ) : (
                        <XCircle className="size-4" />
                      )}
                      {paymentResult.isPaid
                        ? tl("paymentVerified")
                        : (paymentResult.message ?? tl("paymentNotFound"))}
                      {paymentResult.isPaid && paymentResult.reference
                        ? ` (${paymentResult.reference})`
                        : ""}
                    </p>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      {tl("paymentWillBeChecked")}
                    </p>
                  )}
                </div>
              )}
            </section>

<section className="space-y-2 rounded-lg border p-3">
  <h3 className="text-sm font-semibold">
    {tl("examVenueUniversity")}
  </h3>

  <Select
    value={form.capacityId}
    onValueChange={(value) => updateField("capacityId", value)}
    disabled={saving || options.capacities.length === 0}
  >
    <SelectTrigger className="w-full">
      <SelectValue placeholder={tl("selectTheExamVenueUniversity2")} />
    </SelectTrigger>

    <SelectContent {...selectContentProps}>
      {options.capacities.map((capacity) => {
        const isCurrentSelection =
          capacity.universityExamCapacityId === form.capacityId;

        const isFull = capacity.remainingCapacity === 0;

        return (
          <SelectItem
            key={capacity.universityExamCapacityId}
            value={capacity.universityExamCapacityId}
            disabled={isFull && !isCurrentSelection}
          >
            <div className="flex w-full items-center justify-between gap-3">
              <span>
                {capacity.examVenueUniversityTitle}
                {capacity.isOwnUniversity
                  ? tl("mainUniversity")
                  : tl("guest")}
              </span>

              {capacity.remainingCapacity !== null && (
                <span
                  className={`shrink-0 text-xs ${
                    isFull
                      ? "text-destructive"
                      : "text-muted-foreground"
                  }`}
                >
                  {isFull
                    ? tl("capacityFull")
                    : tl("remainingCapacity", {
                        p0: capacity.remainingCapacity,
                      })}
                </span>
              )}
            </div>
          </SelectItem>
        );
      })}
    </SelectContent>
  </Select>

  {selectedCapacity && (
    <p className="text-xs text-muted-foreground">
      {selectedCapacity.isOwnUniversity
        ? tl("mainUniversityCapacityIsSelected")
        : tl("guestCapacity", {
            p0: selectedCapacity.guestCapacity ?? "—",
          })}
    </p>
  )}

  {options.capacities.length === 0 && (
    <p className="text-xs text-destructive">
      {tl("noSelectableCapacityIsDefined")}
    </p>
  )}
</section>

            <DialogFooter className="gap-2 sm:gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={saving}
              >
                {tl("cancel")}
              </Button>

              <Button
                type="submit"
                disabled={saving || options.capacities.length === 0}
              >
                {saving ? (
                  <Loader2 className="me-2 size-4 animate-spin" />
                ) : (
                  <Save className="me-2 size-4" />
                )}
                {saving ? tl("saving") : tl("saveDetails")}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium">
        {label}
        {required && <span className="ms-1 text-destructive">*</span>}
      </label>
      {children}
    </div>
  );
}
