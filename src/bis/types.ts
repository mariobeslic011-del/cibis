export type Role = "administrator" | "lijecnik" | "sestra" | "laborant" | "prijem";

export type Sex = "M" | "Ž" | "N";

export interface UserAccount {
  id: string;
  employeeId: string;
  username: string;
  passwordHash: string;
  salt: string;
  role: Role;
  departmentIds: string[];
  klinikaIds?: string[];
  clinicIds: string[];
  active: boolean;
  mustChangePassword: boolean;
}

export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  title: string;
  profession: string;
  departmentId: string;
  departmentIds?: string[];
  klinikaIds?: string[];
  clinicIds: string[];
  phone: string;
  active: boolean;
}

export interface Klinika {
  id: string;
  code: string;
  name: string;
  description: string;
  active: boolean;
}

export interface Department {
  id: string;
  klinikaId?: string;
  code: string;
  name: string;
  description: string;
  active: boolean;
}

export interface Clinic {
  id: string;
  departmentId: string;
  code: string;
  name: string;
  location: string;
  active: boolean;
}

export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  jmbg: string;
  birthDate: string;
  sex: Sex;
  birthPlace: string;
  street: string;
  houseNo: string;
  city: string;
  postal: string;
  phone: string;
  email: string;
  guardianFirst: string;
  guardianLast: string;
  guardianPhone: string;
  guardianRelation: string;
  insurance: string;
  insuranceNo: string;
  notes: string;
  archived: boolean;
  archivedAt: string;
  createdAt: string;
  createdBy: string;
}

export type VisitStatus = "čeka" | "u tijeku" | "završeno" | "otkazano";

export interface Visit {
  id: string;
  patientId: string;
  clinicId: string;
  doctorId: string;
  date: string;
  time: string;
  reason: string;
  status: VisitStatus;
  examinationId: string;
  referralId?: string;
  noReferral?: boolean;
  referralLater?: boolean;
}

export interface Examination {
  id: string;
  visitId: string;
  patientId: string;
  doctorId: string;
  clinicId: string;
  at: string;
  number: string;
  presentIllness: string;
  pastIllness: string;
  allergies: string;
  familyHistory: string;
  clinicalFinding: string;
  clinicalNotes: string;
  therapyText: string;
  recommendation: string;
  status: "nacrt" | "završen";
}

export interface PatientDiagnosis {
  id: string;
  patientId: string;
  examinationId: string;
  hospitalizationId: string;
  mkbCode: string;
  name: string;
  type: "glavna" | "sporedna" | "prijemna" | "otpusna";
  at: string;
  doctorId: string;
}

export interface Mkb {
  code: string;
  name: string;
  category: string;
}

export interface Atc {
  id?: string;
  code: string;
  name: string;
  group: string;
  form: string;
}

export interface LabGroup {
  id: string;
  code: string;
  name: string;
  description: string;
}

export interface LabParam {
  id: string;
  groupId: string;
  name: string;
  refRange: string;
  resultType: "brojčani" | "opisni";
  unit: string;
  active: boolean;
  abbr?: string;
}

export type LabStatus = "novi" | "prihvaćen" | "u obradi" | "završen" | "poslan";

export interface LabRequest {
  id: string;
  patientId: string;
  doctorId: string;
  at: string;
  note: string;
  status: LabStatus;
  groupIds: string[];
  paramIds: string[];
  acceptedBy: string;
  acceptedAt: string;
  finishedAt: string;
  releasedAt?: string;
}

export interface LabResult {
  id: string;
  requestId: string;
  paramId: string;
  value: string;
  note: string;
  enteredBy: string;
  enteredAt: string;
}

export interface Referral {
  id: string;
  patientId: string;
  fromDoctorId: string;
  fromClinicId: string;
  toDepartmentId: string;
  toDoctorId: string;
  reason: string;
  diagnosisCode: string;
  diagnosisName: string;
  note: string;
  issuedAt: string;
  status: "izdana" | "realizirana" | "otkazana";
  kind?: "ambulanta" | "hospitalizacija";
  toClinicId?: string;
  refNo?: string;
}

export interface Room {
  id: string;
  departmentId: string;
  code: string;
  capacity: number;
  description: string;
}

export type BedStatus = "slobodan" | "zauzet" | "rezerviran" | "izvan uporabe";

export interface Bed {
  id: string;
  roomId: string;
  code: string;
  status: BedStatus;
}

export interface Hospitalization {
  id: string;
  patientId: string;
  departmentId: string;
  doctorId: string;
  roomId: string;
  bedId: string;
  admittedAt: string;
  reason: string;
  diagnosisCode: string;
  diagnosisName: string;
  note: string;
  status: "aktivna" | "otpušten";
  dischargedAt: string;
  dischargeId: string;
  referralId?: string;
  noReferral?: boolean;
  referralLater?: boolean;
  klinikaId?: string;
}

export interface Vital {
  id: string;
  hospitalizationId: string;
  patientId: string;
  at: string;
  temperature: string;
  systolic: string;
  diastolic: string;
  pulse: string;
  respiration: string;
  spo2: string;
  note: string;
  employeeId: string;
}

export interface Therapy {
  id: string;
  patientId: string;
  hospitalizationId: string;
  examinationId: string;
  atcCode: string;
  drugName: string;
  dose: string;
  route: string;
  frequency: string;
  times: string;
  startDate: string;
  endDate: string;
  doctorId: string;
  status: "aktivna" | "prekinuta" | "završena";
  note: string;
}

export interface TherapyAdmin {
  id: string;
  therapyId: string;
  patientId: string;
  at: string;
  employeeId: string;
  note: string;
  given: boolean;
}

export interface DailyReport {
  id: string;
  hospitalizationId: string;
  patientId: string;
  date: string;
  subjective: string;
  objective: string;
  course: string;
  plan: string;
  note: string;
  doctorId: string;
}

export interface Discharge {
  id: string;
  hospitalizationId: string;
  patientId: string;
  reason: string;
  anamnesis: string;
  admissionFinding: string;
  course: string;
  diagnostics: string;
  labSummary: string;
  diagnosesText: string;
  therapyText: string;
  condition: string;
  recommendations: string;
  confirmed: boolean;
  at: string;
  doctorId: string;
}

export interface Template {
  id: string;
  name: string;
  category: string;
  body: string;
  ownerId: string;
  shared: boolean;
}

export interface DocItem {
  id: string;
  patientId: string;
  title: string;
  kind: string;
  body: string;
  at: string;
  authorId: string;
}

export interface Audit {
  id: string;
  at: string;
  userId: string;
  username: string;
  action: string;
  entity: string;
  entityId: string;
  detail: string;
}

export interface Consult {
  id: string;
  hospitalizationId: string;
  patientId: string;
  departmentId: string;
  fromDoctorId: string;
  toDoctorId: string;
  toClinicId: string;
  requestedAt: string;
  status: "zatražen" | "završen";
  anamnesis: string;
  clinical: string;
  opinion: string;
  recommendation: string;
  therapy: string;
  diagnosisCode: string;
  diagnosisName: string;
  specialty: string;
  writtenAt: string;
}

export interface Settings {
  hospitalName: string;
  hospitalAddress: string;
  hospitalCity: string;
  hospitalPhone: string;
  systemName: string;
  version: string;
  places: { city: string; postal: string }[];
  cibisSlim?: boolean;
  mkbRev?: number;
  mkbDeleted?: string[];
  atcRev?: number;
  atcDeleted?: string[];
}

export interface DB {
  schema: number;
  settings: Settings;
  users: UserAccount[];
  employees: Employee[];
  departments: Department[];
  klinike: Klinika[];
  clinics: Clinic[];
  patients: Patient[];
  visits: Visit[];
  examinations: Examination[];
  diagnoses: PatientDiagnosis[];
  mkb: Mkb[];
  atc: Atc[];
  labGroups: LabGroup[];
  labParams: LabParam[];
  labRequests: LabRequest[];
  labResults: LabResult[];
  referrals: Referral[];
  rooms: Room[];
  beds: Bed[];
  hospitalizations: Hospitalization[];
  vitals: Vital[];
  therapies: Therapy[];
  therapyAdmins: TherapyAdmin[];
  dailyReports: DailyReport[];
  discharges: Discharge[];
  consults: Consult[];
  templates: Template[];
  documents: DocItem[];
  audit: Audit[];
  seq: Record<string, number>;
}

export type FormId =
  | "frmChangePassword"
  | "frmUserManagement"
  | "frmAdminMain"
  | "frmDepartmentManagement"
  | "frmKlinikaManagement"
  | "frmClinicManagement"
  | "frmEmployeeManagement"
  | "frmLaboratoryGroupManagement"
  | "frmLaboratoryParameterManagement"
  | "frmMKBManagement"
  | "frmATCManagement"
  | "frmRoomManagement"
  | "frmBedManagement"
  | "frmSystemSettings"
  | "frmAuditLog"
  | "frmPatientSearch"
  | "frmPatientRegistration"
  | "frmPatientEdit"
  | "frmPatientCard"
  | "frmPatientHistory"
  | "frmPatientVisits"
  | "frmPatientDocuments"
  | "frmPatientReferral"
  | "frmClinicMain"
  | "frmWaitingRoom"
  | "frmPatientAdmission"
  | "frmAppointmentList"
  | "frmDoctorWorkspace"
  | "frmMedicalExamination"
  | "frmMedicalReport"
  | "frmDiagnosisSelection"
  | "frmReportTemplates"
  | "frmReferralManagement"
  | "frmReferralList"
  | "frmReferralCreate"
  | "frmReferralDetails"
  | "frmReferralPrint"
  | "frmHospitalizationMain"
  | "frmHospitalAdmission"
  | "frmHospitalizedPatients"
  | "frmWardOverview"
  | "frmRoomOverview"
  | "frmBedAssignment"
  | "frmTemperatureChart"
  | "frmVitalSignsEntry"
  | "frmTherapyManagement"
  | "frmTherapyAdministration"
  | "frmDailyReport"
  | "frmConsult"
  | "frmDischargeSummary"
  | "frmPatientDischarge"
  | "frmLaboratoryMain"
  | "frmLaboratoryRequests"
  | "frmLaboratoryRequestDetails"
  | "frmLaboratoryProcessing"
  | "frmLaboratoryResults"
  | "frmLaboratoryHistory"
  | "frmLaboratoryPrint"
  | "frmSearchDialog"
  | "frmSelectPatient"
  | "frmSelectDoctor"
  | "frmSelectDepartment"
  | "frmSelectClinic"
  | "frmSelectKlinika"
  | "frmSelectDiagnosis"
  | "frmSelectMedication"
  | "frmSelectLaboratoryGroup"
  | "frmSelectRoom"
  | "frmSelectBed"
  | "frmPrintPreview"
  | "frmConfirmation"
  | "frmError"
  | "frmAbout"
  | "frmBackup"
  | "frmRestore"
  | "frmHelp"
  | "frmReportAmbulatory"
  | "frmReportHospital"
  | "frmReportLab"
  | "frmReportEmployees"
  | "frmReportPatients";

export type FormProps = {
  windowId: string;
  params: Record<string, string>;
};
