export interface RegistrationUniversityDto {
  universityId: number;
  universityTitle: string;
}

export interface RegistrationExamDto {
  examId: string;
  examTitle: string;
}

export interface ExamRegistrationCustomFieldValueDto {
  examCustomFieldId: string;
  fieldLabel: string | null;
  value: string | null;
}

export interface ExamRegistrationDto {
  id: string;
  examId: string;
  universityId: number;
  universityTitle: string | null;
  examVenueUniversityId: number;
  examVenueUniversityTitle: string | null;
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
  examLanguageTitle: string | null;
  admissionQuotaId: number | null;
  admissionQuotaTitle: string | null;
  failedCount: number | null;
  isEducatedAbroad: boolean;
  foreignGraduationYear: number | null;
  isForeignEducationPaid: boolean;
  foreignEducationPaymentReference: string | null;
  totalGpa: number | null;
  effectiveGpa: number | null;
  isTopTwoPointFivePercentApplicant: boolean;
  createdDate: string;
  customFieldValues: ExamRegistrationCustomFieldValueDto[];
}

export interface ExamRegistrationCapacityOptionDto {
  universityExamCapacityId: string;
  examVenueUniversityId: number;
  examVenueUniversityTitle: string;
  allocatedCapacity: number | null;
  ownCapacity: number | null;
  isOwnUniversity: boolean;
  universityExamGuestCapacityId: string | null;
  guestCapacity: number | null;
  remainingCapacity: number | null;
}

export interface ExamRegistrationCustomFieldDto {
  id: string;
  name: string;
  label: string;
  fieldTypeId: number;
  isRequired: boolean;
  optionsJson: string | null;
  validationJson: string | null;
  displayOrder: number;
}

export interface ExamRegistrationCodeOptionDto {
  id: number;
  primaryCode: number | null;
  subCode: number | null;
  title: string;
}

export interface ExamRegistrationOptionsDto {
  capacities: ExamRegistrationCapacityOptionDto[];
  customFields: ExamRegistrationCustomFieldDto[];
  /** زبان‌های فعال آزمون (برای اتباع خارج) */
  examLanguages: ExamRegistrationCodeOptionDto[];
  /** سهمیه‌های پذیرش در آزمون سراسری */
  admissionQuotas: ExamRegistrationCodeOptionDto[];
}

export interface ForeignEducationPaymentCheckResultDto {
  isPaid: boolean;
  reference: string | null;
  message: string | null;
}
