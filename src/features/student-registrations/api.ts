import { z } from "zod";

import { apiRequest } from "@/lib/api/client";

import type { RegistrationUniversityDto, RegistrationExamDto, ExamRegistrationDto, ExamRegistrationOptionsDto, ForeignEducationPaymentCheckResultDto } from "./types";

/* ---------------------------------------------------------
   Input Types
--------------------------------------------------------- */

export interface ExamRegistrationCustomFieldInput {
  examCustomFieldId: string;
  value: string | null;
}

export interface CreateExamRegistrationInput {
  examId: string;
  universityId: number;
  examVenueUniversityId: number;
  universityExamCapacityId: string;
  universityExamGuestCapacityId: string | null;
  firstName: string;
  lastName: string;
  fatherName: string | null;
  nationalCode: string;
  genderId: number | null;
  genderPrimaryCode: number | null;
  genderSubCode: number | null;
  birthCertificateNumber: string | null;
  birthDate: string | null;
  studentNumber: string | null;
  entryYear: number | null;
  phoneNumber: string | null;
  emergencyPhoneNumber: string | null;
  isForeignNational: boolean;
  examLanguageId: number | null;
  admissionQuotaId: number | null;
  failedCount: number | null;
  isEducatedAbroad: boolean;
  foreignGraduationYear: number | null;
  totalGpa: number | null;
  effectiveGpa: number | null;
  isTopTwoPointFivePercentApplicant: boolean;
  customFieldValues: ExamRegistrationCustomFieldInput[];
}

export type UpdateExamRegistrationInput = Omit<CreateExamRegistrationInput, "examId">;

/* ---------------------------------------------------------
   Schemas
--------------------------------------------------------- */

const universitySchema = z.object({
  universityId: z.number(),
  universityTitle: z.string(),
});

const examSchema = z.object({
  examId: z.string(),
  examTitle: z.string(),
});

const customFieldValueSchema = z.object({
  examCustomFieldId: z.string(),
  fieldLabel: z.string().nullish(),
  value: z.string().nullish(),
});

const registrationSchema = z.object({
  id: z.string(),
  examId: z.string(),
  universityId: z.number(),
  universityTitle: z.string().nullish(),
  examVenueUniversityId: z.number(),
  examVenueUniversityTitle: z.string().nullish(),
  universityExamCapacityId: z.string(),
  universityExamGuestCapacityId: z.string().nullish(),
  firstName: z.string(),
  lastName: z.string(),
  fatherName: z.string().nullish(),
  nationalCode: z.string(),
  genderId: z.number().nullish(),
  genderPrimaryCode: z.number().nullish(),
  genderSubCode: z.number().nullish(),
  birthCertificateNumber: z.string().nullish(),
  birthDate: z.string().nullish(),
  studentNumber: z.string().nullish(),
  entryYear: z.number().nullish(),
  phoneNumber: z.string().nullish(),
  emergencyPhoneNumber: z.string().nullish(),
  isForeignNational: z.boolean().nullish(),
  examLanguageId: z.number().nullish(),
  examLanguageTitle: z.string().nullish(),
  admissionQuotaId: z.number().nullish(),
  admissionQuotaTitle: z.string().nullish(),
  failedCount: z.number().nullish(),
  isEducatedAbroad: z.boolean().nullish(),
  foreignGraduationYear: z.number().nullish(),
  isForeignEducationPaid: z.boolean().nullish(),
  foreignEducationPaymentReference: z.string().nullish(),
  totalGpa: z.number().nullish(),
  effectiveGpa: z.number().nullish(),
  isTopTwoPointFivePercentApplicant: z.boolean().nullish(),
  createdDate: z.string(),
  customFieldValues: z.array(customFieldValueSchema),
});

const capacityOptionSchema = z.object({
  universityExamCapacityId: z.string(),
  examVenueUniversityId: z.number(),
  examVenueUniversityTitle: z.string(),
  allocatedCapacity: z.number().nullish(),
  ownCapacity: z.number().nullish(),
  isOwnUniversity: z.boolean(),
  universityExamGuestCapacityId: z.string().nullish(),
  guestCapacity: z.number().nullish(),
  remainingCapacity: z.number().nullable(),
});

const customFieldSchema = z.object({
  id: z.string(),
  name: z.string(),
  label: z.string(),
  fieldTypeId: z.number(),
  isRequired: z.boolean(),
  optionsJson: z.string().nullish(),
  validationJson: z.string().nullish(),
  displayOrder: z.number(),
});

const codeOptionSchema = z.object({
  id: z.number(),
  primaryCode: z.number().nullish(),
  subCode: z.number().nullish(),
  title: z.string(),
});

const registrationOptionsSchema = z.object({
  capacities: z.array(capacityOptionSchema),
  customFields: z.array(customFieldSchema),
  examLanguages: z.array(codeOptionSchema).nullish(),
  admissionQuotas: z.array(codeOptionSchema).nullish(),
});

const paymentCheckSchema = z.object({
  isPaid: z.boolean(),
  reference: z.string().nullish(),
  message: z.string().nullish(),
});

function normalizeCodeOption(item: z.infer<typeof codeOptionSchema>) {
  return { ...item, primaryCode: item.primaryCode ?? null, subCode: item.subCode ?? null };
}

/* ---------------------------------------------------------
   Normalizers
--------------------------------------------------------- */

function normalizeRegistration(item: z.infer<typeof registrationSchema>): ExamRegistrationDto {
  return {
    ...item,
    universityTitle: item.universityTitle ?? null,
    examVenueUniversityTitle: item.examVenueUniversityTitle ?? null,
    universityExamGuestCapacityId: item.universityExamGuestCapacityId ?? null,
    fatherName: item.fatherName ?? null,
    genderId: item.genderId ?? null,
    genderPrimaryCode: item.genderPrimaryCode ?? null,
    genderSubCode: item.genderSubCode ?? null,
    isForeignNational: item.isForeignNational ?? false,
    examLanguageId: item.examLanguageId ?? null,
    examLanguageTitle: item.examLanguageTitle ?? null,
    admissionQuotaId: item.admissionQuotaId ?? null,
    admissionQuotaTitle: item.admissionQuotaTitle ?? null,
    failedCount: item.failedCount ?? null,
    isEducatedAbroad: item.isEducatedAbroad ?? false,
    foreignGraduationYear: item.foreignGraduationYear ?? null,
    isForeignEducationPaid: item.isForeignEducationPaid ?? false,
    foreignEducationPaymentReference: item.foreignEducationPaymentReference ?? null,
    totalGpa: item.totalGpa ?? null,
    effectiveGpa: item.effectiveGpa ?? null,
    isTopTwoPointFivePercentApplicant: item.isTopTwoPointFivePercentApplicant ?? false,
    birthCertificateNumber: item.birthCertificateNumber ?? null,
    birthDate: item.birthDate ?? null,
    studentNumber: item.studentNumber ?? null,
    entryYear: item.entryYear ?? null,
    phoneNumber: item.phoneNumber ?? null,
    emergencyPhoneNumber: item.emergencyPhoneNumber ?? null,
    customFieldValues: item.customFieldValues.map((field) => ({
      ...field,
      fieldLabel: field.fieldLabel ?? null,
      value: field.value ?? null,
    })),
  };
}

/* ---------------------------------------------------------
   Universities
--------------------------------------------------------- */

/** دانشگاه‌های مجاز کاربر واردشده */
export async function listRegistrationUniversities(): Promise<RegistrationUniversityDto[]> {
  return apiRequest("examRegistrations/universities", {
    schema: z.array(universitySchema),
  });
}

/* ---------------------------------------------------------
   Exams
--------------------------------------------------------- */

/** آزمون‌های قابل ثبت‌نام برای دانشگاه انتخاب‌شده */
export async function listRegistrationExams(universityId: number): Promise<RegistrationExamDto[]> {
  return apiRequest("examRegistrations/exams", {
    query: { universityId },
    schema: z.array(examSchema),
  });
}

/* ---------------------------------------------------------
   Registration Options
--------------------------------------------------------- */

/** دریافت ظرفیت‌های قابل انتخاب برای ثبت‌نام */
/** دریافت ظرفیت‌های قابل انتخاب برای ثبت‌نام */
export async function getExamRegistrationOptions(examId: string, universityId: number, registrationId?: string | null): Promise<ExamRegistrationOptionsDto> {
  const result = await apiRequest("examRegistrations/options", {
    query: {
      examId,
      universityId,
      ...(registrationId ? { registrationId } : {}),
    },
    schema: registrationOptionsSchema,
  });

  return {
    capacities: result.capacities.map((item) => ({
      ...item,
      allocatedCapacity: item.allocatedCapacity ?? null,
      ownCapacity: item.ownCapacity ?? null,
      universityExamGuestCapacityId: item.universityExamGuestCapacityId ?? null,
      guestCapacity: item.guestCapacity ?? null,
      remainingCapacity: item.remainingCapacity,
    })),
    customFields: result.customFields.map((item) => ({
      ...item,
      optionsJson: item.optionsJson ?? null,
      validationJson: item.validationJson ?? null,
    })),
    examLanguages: (result.examLanguages ?? []).map(normalizeCodeOption),
    admissionQuotas: (result.admissionQuotas ?? []).map(normalizeCodeOption),
  };
}
/* ---------------------------------------------------------
   Foreign-educated payment check
--------------------------------------------------------- */

/** استعلام پرداخت داوطلب تحصیل‌کرده خارج */
export async function checkForeignEducationPayment(input: { examId: string; nationalCode: string; graduationYear: number }): Promise<ForeignEducationPaymentCheckResultDto> {
  const result = await apiRequest("examRegistrations/foreign-education-payment-check", {
    method: "POST",
    body: input,
    schema: paymentCheckSchema,
  });

  return {
    isPaid: result.isPaid,
    reference: result.reference ?? null,
    message: result.message ?? null,
  };
}

/* ---------------------------------------------------------
   Registrations
--------------------------------------------------------- */

/** ثبت‌نام‌های یک آزمون در دانشگاه انتخاب‌شده */
export async function listExamRegistrations(examId: string, universityId: number): Promise<ExamRegistrationDto[]> {
  const result = await apiRequest("examRegistrations", {
    query: {
      examId,
      universityId,
    },
    schema: z.array(registrationSchema),
  });

  return result.map(normalizeRegistration);
}

/** دریافت جزئیات یک ثبت‌نام */
export async function getExamRegistration(id: string): Promise<ExamRegistrationDto> {
  const result = await apiRequest(`examRegistrations/${id}`, {
    schema: registrationSchema,
  });

  return normalizeRegistration(result);
}

/** ثبت داوطلب جدید */
export async function createExamRegistration(input: CreateExamRegistrationInput): Promise<ExamRegistrationDto> {
  const result = await apiRequest("examRegistrations", {
    method: "POST",
    body: input,
    schema: registrationSchema,
  });

  return normalizeRegistration(result);
}

/** ویرایش اطلاعات داوطلب */
export async function updateExamRegistration(id: string, input: UpdateExamRegistrationInput): Promise<ExamRegistrationDto> {
  const result = await apiRequest(`examRegistrations/${id}`, {
    method: "PUT",
    body: input,
    schema: registrationSchema,
  });

  return normalizeRegistration(result);
}

/** حذف نرم ثبت‌نام */
export async function deleteExamRegistration(id: string): Promise<void> {
  await apiRequest(`examRegistrations/${id}`, {
    method: "DELETE",
    schema: z.unknown(),
  });
}
