import { create } from "zustand";
import { persist } from "zustand/middleware";
import { hashPassword, randomSalt } from "./crypto";
import {
  ValError,
  activeHosp,
  doctorsInClinic,
  freshInsuranceNo,
  freshProtocol,
  jmbgOk,
  nextId,
  requireText,
  sexFromJmbg,
  specialtyGenitive,
  todayISO,
} from "./helpers";
import { canAny, type Perm } from "./perms";
import { buildSeed } from "./seed";
import { fetchMkbCatalog } from "./mkb-catalog";
import { fetchAtcCatalog } from "./atc-catalog";
import type {
  Atc,
  BedStatus,
  Consult,
  DB,
  Discharge,
  Examination,
  LabStatus,
  Mkb,
  Patient,
  Referral,
  Role,
  Therapy,
  VisitStatus,
} from "./types";

export interface Session {
  userId: string;
  username: string;
  employeeId: string;
  displayName: string;
  role: Role;
}

type PatientInput = Omit<Patient, "id" | "archived" | "archivedAt" | "createdAt" | "createdBy"> & { id?: string };

type ExamInput = Omit<Examination, "id" | "number" | "at"> & {
  id?: string;
  diagnoses: { code: string; name: string; type: "glavna" | "sporedna" }[];
  therapies: {
    atcCode: string;
    drugName: string;
    dose: string;
    route: string;
    frequency: string;
    times: string;
    startDate: string;
    endDate: string;
  }[];
};

interface BisState {
  db: DB;
  session: Session | null;
  login: (username: string, password: string) => Promise<Session>;
  logout: () => void;
  changePassword: (oldP: string, neu: string) => Promise<void>;
  saveUser: (input: {
    id?: string;
    employeeId: string;
    username: string;
    password: string;
    role: Role;
    departmentIds: string[];
    clinicIds: string[];
    active: boolean;
  }) => Promise<string>;
  deleteUser: (id: string) => void;
  setUserActive: (id: string, active: boolean) => void;
  resetUserPassword: (id: string) => Promise<string>;
  saveKlinika: (input: { id?: string; name: string; code: string; description: string; active: boolean }) => string;
  deleteKlinika: (id: string) => void;
  saveDepartment: (input: { id?: string; klinikaId: string; name: string; code: string; description: string; active: boolean }) => string;
  deleteDepartment: (id: string) => void;
  saveClinic: (input: { id?: string; departmentId: string; name: string; code: string; location: string; active: boolean }) => string;
  deleteClinic: (id: string) => void;
  saveEmployee: (input: {
    id?: string;
    firstName: string;
    lastName: string;
    title: string;
    profession: string;
    departmentId: string;
    departmentIds: string[];
    klinikaIds: string[];
    clinicIds: string[];
    phone: string;
    active: boolean;
  }) => string;
  deleteEmployee: (id: string) => void;
  saveRoom: (input: { id?: string; departmentId: string; code: string; capacity: number; description: string }) => string;
  deleteRoom: (id: string) => void;
  saveBed: (input: { id?: string; roomId: string; code: string; status: BedStatus }) => string;
  deleteBed: (id: string) => void;
  saveMkb: (input: Mkb & { originalCode?: string }) => void;
  deleteMkb: (code: string) => void;
  importMkb: (rows: Mkb[]) => number;
  saveAtc: (input: Atc & { originalCode?: string }) => void;
  deleteAtc: (code: string) => void;
  importAtc: (rows: Atc[]) => number;
  saveLabGroup: (input: { id?: string; name: string; code: string; description: string }) => string;
  deleteLabGroup: (id: string) => void;
  saveLabParam: (input: { id?: string; groupId: string; name: string; abbr: string; refRange: string; resultType: "brojčani" | "opisni"; unit: string; active: boolean }) => string;
  deleteLabParam: (id: string) => void;
  saveSettings: (input: DB["settings"]) => void;
  savePatient: (input: PatientInput) => string;
  archivePatient: (id: string) => void;
  restorePatient: (id: string) => void;
  saveDocument: (input: { id?: string; patientId: string; title: string; kind: string; body: string }) => string;
  deleteDocument: (id: string) => void;
  admitVisit: (input: { patientId: string; clinicId: string; doctorId: string; date: string; time: string; reason: string; noReferral?: boolean; referralLater?: boolean; referralRef?: string }) => string;
  updateVisit: (input: { id: string; clinicId: string; doctorId: string; date: string; time: string; reason: string; noReferral?: boolean; referralLater?: boolean; referralRef?: string }) => void;
  deleteVisit: (id: string) => void;
  importPatients: (rows: PatientInput[]) => { added: number; skipped: string[] };
  setVisitStatus: (id: string, status: VisitStatus) => void;
  assignVisitDoctor: (id: string, doctorId: string) => void;
  saveExamination: (input: ExamInput) => string;
  saveReferral: (input: Omit<Referral, "id" | "issuedAt" | "status"> & { id?: string }) => string;
  setReferralStatus: (id: string, status: Referral["status"]) => void;
  createLabRequest: (input: { patientId: string; doctorId: string; note: string; paramIds: string[] }) => string;
  acceptLabRequest: (id: string) => void;
  setLabStatus: (id: string, status: LabStatus) => void;
  saveLabResults: (requestId: string, rows: { paramId: string; value: string; note: string }[]) => void;
  sendLabToDoctor: (id: string) => void;
  releaseLab: (id: string) => void;
  importLabCatalog: (groups: { code: string; name: string; description: string }[], params: { groupCode: string; name: string; abbr: string; refRange: string; resultType: "brojčani" | "opisni"; unit: string }[]) => { groups: number; params: number };
  admitHospital: (input: { patientId: string; departmentId: string; klinikaId?: string; doctorId: string; roomId: string; bedId: string; reason: string; diagnosisCode: string; diagnosisName: string; note: string; noReferral?: boolean; referralLater?: boolean; referralRef?: string }) => string;
  moveBed: (hospitalizationId: string, roomId: string, bedId: string) => void;
  transferWard: (hospitalizationId: string, departmentId: string, klinikaId: string, roomId: string, bedId: string) => void;
  requestConsult: (input: { hospitalizationId: string; toDoctorId: string; toClinicId: string }) => string;
  saveConsult: (input: Omit<Consult, "id" | "requestedAt" | "status" | "writtenAt" | "fromDoctorId" | "patientId" | "departmentId" | "specialty"> & { id: string }) => void;
  saveVital: (input: { id?: string; hospitalizationId: string; at: string; temperature: string; systolic: string; diastolic: string; pulse: string; respiration: string; spo2: string; note: string }) => string;
  deleteVital: (id: string) => void;
  saveTherapy: (input: Omit<Therapy, "id" | "status" | "doctorId"> & { id?: string; doctorId?: string }) => string;
  setTherapyStatus: (id: string, status: Therapy["status"]) => void;
  administerTherapy: (input: { therapyId: string; at: string; note: string; given: boolean }) => string;
  saveDaily: (input: Omit<DailyReportSafe, "id" | "doctorId"> & { id?: string }) => string;
  saveDischarge: (input: Omit<Discharge, "id" | "at" | "doctorId" | "confirmed"> & { id?: string }) => string;
  confirmDischarge: (hospitalizationId: string) => void;
  linkHospitalReferral: (hospitalizationId: string, input: string | BroughtReferral) => void;
  linkVisitReferral: (visitId: string, input: string | BroughtReferral) => void;
  saveTemplate: (input: { id?: string; name: string; category: string; body: string; shared: boolean }) => string;
  deleteTemplate: (id: string) => void;
  exportBackup: () => string;
  restoreBackup: (raw: unknown) => void;
  resetDemo: () => void;
}

type DailyReportSafe = DB["dailyReports"][number];

export type BroughtReferral = {
  refNo: string;
  issuedOn?: string;
  fromDoctor?: string;
  fromPlace?: string;
  diagnosisCode?: string;
  diagnosisName?: string;
  reason?: string;
  note?: string;
};

function asBrought(input: string | BroughtReferral): BroughtReferral {
  return typeof input === "string" ? { refNo: input } : input;
}

function purgeArchived(db: DB) {
  const cut = Date.now() - 60 * 24 * 60 * 60 * 1000;
  const ids = new Set(
    db.patients.filter((p) => p.archived && p.archivedAt && new Date(p.archivedAt).getTime() < cut).map((p) => p.id),
  );
  if (!ids.size) return;
  const keep = (patientId: string) => !ids.has(patientId);
  db.patients = db.patients.filter((p) => keep(p.id));
  db.visits = db.visits.filter((v) => keep(v.patientId));
  db.examinations = db.examinations.filter((e) => keep(e.patientId));
  db.diagnoses = db.diagnoses.filter((d) => keep(d.patientId));
  db.labRequests = db.labRequests.filter((r) => keep(r.patientId));
  const reqIds = new Set(db.labRequests.map((r) => r.id));
  db.labResults = db.labResults.filter((r) => reqIds.has(r.requestId));
  db.referrals = db.referrals.filter((r) => keep(r.patientId));
  db.hospitalizations = db.hospitalizations.filter((h) => keep(h.patientId));
  db.vitals = db.vitals.filter((v) => keep(v.patientId));
  db.therapies = db.therapies.filter((t) => keep(t.patientId));
  db.therapyAdmins = db.therapyAdmins.filter((t) => keep(t.patientId));
  db.dailyReports = db.dailyReports.filter((d) => keep(d.patientId));
  db.discharges = db.discharges.filter((d) => keep(d.patientId));
  db.consults = (db.consults ?? []).filter((d) => keep(d.patientId));
  db.documents = db.documents.filter((d) => keep(d.patientId));
}

let mkbBase: Map<string, Mkb> | null = null;

function applyMkb(db: DB) {
  if (!mkbBase) return;
  const map = new Map<string, Mkb>();
  for (const [code, m] of mkbBase) map.set(code, { code: m.code, name: m.name, category: m.category });
  if (db.settings.mkbRev === 1) {
    const deleted = new Set((db.settings.mkbDeleted ?? []).map((c) => c.toUpperCase()));
    for (const code of deleted) map.delete(code);
    for (const m of db.mkb) {
      const code = m.code.trim().toUpperCase();
      if (!code || deleted.has(code)) continue;
      map.set(code, { code, name: m.name.trim(), category: m.category?.trim() || "Ostalo" });
    }
  }
  db.mkb = [...map.values()].sort((a, b) => a.code.localeCompare(b.code, "hr"));
  db.settings.mkbRev = 1;
}

function packMkb(list: Mkb[]) {
  const upserts: Mkb[] = [];
  const seen = new Set<string>();
  const base = mkbBase;
  if (!base) return { upserts: list, deleted: list.length > 3000 ? [] : undefined as string[] | undefined };
  for (const m of list) {
    const code = m.code.toUpperCase();
    seen.add(code);
    const b = base.get(code);
    if (!b || b.name !== m.name || b.category !== m.category) upserts.push({ code, name: m.name, category: m.category });
  }
  const deleted: string[] = [];
  for (const code of base.keys()) if (!seen.has(code)) deleted.push(code);
  return { upserts, deleted };
}

let atcBase: Map<string, Atc> | null = null;

function atcKey(row: Atc) {
  return row.id || row.code.toUpperCase();
}

function applyAtc(db: DB) {
  if (!atcBase) return;
  const map = new Map<string, Atc>();
  for (const [id, row] of atcBase) map.set(id, { ...row });
  if (db.settings.atcRev === 1) {
    const deleted = new Set(db.settings.atcDeleted ?? []);
    for (const id of deleted) map.delete(id);
    for (const row of db.atc) {
      const id = atcKey(row);
      if (!id || deleted.has(id)) continue;
      map.set(id, { ...row, id, code: row.code.toUpperCase() });
    }
  }
  db.atc = [...map.values()].sort((a, b) => a.code.localeCompare(b.code) || a.name.localeCompare(b.name, "hr"));
  db.settings.atcRev = 1;
}

function packAtc(list: Atc[]) {
  const base = atcBase;
  if (!base) return { upserts: list.length > 2000 ? [] : list, deleted: [] as string[] };
  const upserts: Atc[] = [];
  const seen = new Set<string>();
  for (const row of list) {
    const id = atcKey(row);
    seen.add(id);
    const b = base.get(id);
    if (!b || b.code !== row.code || b.name !== row.name || b.group !== row.group || b.form !== row.form) {
      upserts.push({ ...row, id });
    }
  }
  const deleted: string[] = [];
  for (const id of base.keys()) if (!seen.has(id)) deleted.push(id);
  return { upserts, deleted };
}

export function normalizeDb(db: DB) {
  db.settings.places = db.settings.places ?? [];
  if (!db.settings.systemName || db.settings.systemName.includes("BIS")) {
    db.settings.systemName = "CIBIS — Centralni integrirani bolnički informacijski sustav";
  }
  db.klinike = db.klinike ?? [];
  if (!db.klinike.length) {
    db.klinike = [
      { id: "K0001", code: "PED", name: "Klinika za pedijatriju", description: "Dječja klinika.", active: true },
      { id: "K0002", code: "INT", name: "Klinika za internu medicinu", description: "Interna klinika.", active: true },
      { id: "K0003", code: "KIR", name: "Kirurška klinika", description: "Kirurška klinika.", active: true },
    ];
  }
  const kOf = (deptId: string) => {
    if (deptId === "D0001" || deptId === "D0003") return "K0001";
    if (deptId === "D0005") return "K0003";
    return "K0002";
  };
  for (const d of db.departments) {
    if (!d.klinikaId || !db.klinike.some((k) => k.id === d.klinikaId)) d.klinikaId = kOf(d.id);
  }
  const maxK = db.klinike.reduce((n, k) => Math.max(n, Number(k.id.replace(/\D/g, "")) || 0), 0);
  db.seq.K = Math.max(db.seq.K ?? 1, maxK + 1);
  for (const e of db.employees) {
    if (!e.clinicIds) {
      const u = db.users.find((x) => x.employeeId === e.id);
      e.clinicIds = u ? [...u.clinicIds] : [];
    }
    if (!e.departmentIds?.length) e.departmentIds = e.departmentId ? [e.departmentId] : [];
    if (!e.klinikaIds?.length) {
      e.klinikaIds = [...new Set(e.departmentIds.map((id) => db.departments.find((d) => d.id === id)?.klinikaId).filter((x): x is string => !!x))];
    }
  }
  for (const u of db.users) {
    if (!u.klinikaIds?.length) {
      const emp = db.employees.find((e) => e.id === u.employeeId);
      u.klinikaIds = emp?.klinikaIds ? [...emp.klinikaIds] : [];
    }
  }
  db.consults = db.consults ?? [];
  for (const p of db.patients) {
    if (p.archived && !p.archivedAt) p.archivedAt = new Date().toISOString();
    if (!p.archivedAt) p.archivedAt = "";
  }
  for (const v of db.visits) {
    if (!v.referralId) v.referralId = "";
    if (v.referralLater == null) v.referralLater = false;
    if (v.noReferral == null) v.noReferral = !v.referralId && !v.referralLater;
  }
  for (const r of db.referrals) {
    if (!r.kind) r.kind = "ambulanta";
    if (!r.toClinicId) r.toClinicId = "";
    if (!r.refNo) r.refNo = r.id;
  }
  for (const h of db.hospitalizations) {
    if (!h.referralId) h.referralId = "";
    if (h.referralLater == null) h.referralLater = false;
    if (!h.klinikaId) h.klinikaId = db.departments.find((d) => d.id === h.departmentId)?.klinikaId ?? "";
  }
  for (const r of db.labRequests) {
    if (!r.releasedAt) r.releasedAt = "";
  }
  for (const p of db.labParams) {
    if (!p.abbr) p.abbr = "";
  }
  if (!db.settings.cibisSlim) {
    const seedIds = new Set(["P0001", "P0002", "P0003", "P0004", "P0005", "P0006", "P0007", "P0008", "P0009", "P0010"]);
    const custom = db.patients.filter((p) => !seedIds.has(p.id));
    const keep = custom.length
      ? [...custom].sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""))[0]!.id
      : db.patients.find((p) => p.id === "P0001")?.id ?? db.patients[0]?.id ?? "";
    const drop = new Set(db.patients.filter((p) => p.id !== keep).map((p) => p.id));
    if (drop.size) {
      const ok = (id: string) => !drop.has(id);
      db.patients = db.patients.filter((p) => ok(p.id));
      db.visits = db.visits.filter((v) => ok(v.patientId));
      db.examinations = db.examinations.filter((e) => ok(e.patientId));
      db.diagnoses = db.diagnoses.filter((d) => ok(d.patientId));
      db.labRequests = db.labRequests.filter((r) => ok(r.patientId));
      const reqIds = new Set(db.labRequests.map((r) => r.id));
      db.labResults = db.labResults.filter((r) => reqIds.has(r.requestId));
      db.referrals = db.referrals.filter((r) => ok(r.patientId));
      db.hospitalizations = db.hospitalizations.filter((h) => ok(h.patientId));
      db.vitals = db.vitals.filter((v) => ok(v.patientId));
      db.therapies = db.therapies.filter((t) => ok(t.patientId));
      db.therapyAdmins = db.therapyAdmins.filter((t) => ok(t.patientId));
      db.dailyReports = db.dailyReports.filter((d) => ok(d.patientId));
      db.discharges = db.discharges.filter((d) => ok(d.patientId));
      db.consults = db.consults.filter((c) => ok(c.patientId));
      db.documents = db.documents.filter((d) => ok(d.patientId));
      const busy = new Set(db.hospitalizations.filter((h) => h.status === "aktivna").map((h) => h.bedId));
      for (const b of db.beds) {
        if (b.status === "zauzet" && !busy.has(b.id)) b.status = "slobodan";
      }
    }
    if (seedIds.has(keep)) {
      db.visits = [];
      db.examinations = [];
      db.diagnoses = [];
      db.labRequests = [];
      db.labResults = [];
      db.referrals = [];
      db.hospitalizations = [];
      db.vitals = [];
      db.therapies = [];
      db.therapyAdmins = [];
      db.dailyReports = [];
      db.discharges = [];
      db.consults = [];
      db.documents = [];
      for (const b of db.beds) if (b.status === "zauzet") b.status = "slobodan";
    }
    db.settings.cibisSlim = true;
  }
  for (const ex of db.examinations) {
    const linked = db.visits.find((v) => v.id === ex.visitId || v.examinationId === ex.id);
    if (linked) {
      if (!linked.examinationId) linked.examinationId = ex.id;
      if (!ex.visitId) ex.visitId = linked.id;
      continue;
    }
    const vid = nextId(db, "V");
    const at = ex.at ? new Date(ex.at) : new Date();
    const p2 = (n: number) => String(n).padStart(2, "0");
    db.visits.unshift({
      id: vid,
      patientId: ex.patientId,
      clinicId: ex.clinicId,
      doctorId: ex.doctorId,
      date: Number.isNaN(at.getTime()) ? todayISO() : `${at.getFullYear()}-${p2(at.getMonth() + 1)}-${p2(at.getDate())}`,
      time: Number.isNaN(at.getTime()) ? "08:00" : `${p2(at.getHours())}:${p2(at.getMinutes())}`,
      reason: (ex.presentIllness || ex.clinicalFinding || "Ambulantni pregled").slice(0, 120),
      status: ex.status === "završen" ? "završeno" : "u tijeku",
      examinationId: ex.id,
      referralId: "",
      noReferral: true,
    });
    ex.visitId = vid;
  }
  purgeArchived(db);
  applyMkb(db);
  applyAtc(db);
  return db;
}

function claimReferral(db: DB, refNo: string, patientId: string, kind: "ambulanta" | "hospitalizacija", currentId = "") {
  const q = refNo.trim().toLowerCase();
  const r = db.referrals.find((x) => x.id.toLowerCase() === q || (x.refNo || x.id).toLowerCase() === q);
  if (!r) throw new ValError([`Uputnica ${refNo.trim() || "—"} nije pronađena.`]);
  const actual = r.kind || "ambulanta";
  if (actual !== kind) {
    throw new ValError([kind === "hospitalizacija" ? "Traži se uputnica za hospitalizaciju." : "Traži se ambulantna uputnica."]);
  }
  if (r.patientId !== patientId) throw new ValError(["Uputnica nije izdana za ovog pacijenta."]);
  if (r.status === "otkazana") throw new ValError(["Uputnica je otkazana."]);
  if (r.status === "realizirana" && r.id !== currentId) throw new ValError(["Uputnica je već iskorištena i ne može se ponovno upisati."]);
  r.status = "realizirana";
  return r;
}

function takeOrCreateReferral(
  db: DB,
  session: Session,
  brought: BroughtReferral,
  patientId: string,
  kind: "ambulanta" | "hospitalizacija",
  dest: { toClinicId?: string; toDepartmentId?: string; toDoctorId?: string; fromClinicId?: string; fromDoctorId?: string },
  currentId = "",
) {
  const refNo = brought.refNo.trim();
  if (!refNo) throw new ValError(["Upišite REF broj uputnice."]);
  const q = refNo.toLowerCase();
  const existing = db.referrals.find((x) => x.id.toLowerCase() === q || (x.refNo || x.id).toLowerCase() === q);
  if (existing) {
    const ref = claimReferral(db, refNo, patientId, kind, currentId);
    if (brought.diagnosisCode) {
      ref.diagnosisCode = brought.diagnosisCode.trim().toUpperCase();
      ref.diagnosisName = brought.diagnosisName?.trim() || ref.diagnosisName;
    }
    if (brought.reason?.trim()) ref.reason = brought.reason.trim();
    if (brought.note?.trim()) ref.note = brought.note.trim();
    const extra = [brought.fromDoctor ? `Uputio: ${brought.fromDoctor.trim()}` : "", brought.fromPlace ? `Ustanova: ${brought.fromPlace.trim()}` : ""].filter(Boolean);
    if (extra.length) ref.note = [ref.note, ...extra].filter(Boolean).join("\n");
    return ref;
  }
  if (!brought.reason?.trim()) {
    throw new ValError(["Uputnica s ovim REF-om nije u sustavu. Upišite razlog upućivanja s papirnate uputnice."]);
  }
  const id = nextId(db, "RF");
  const day = brought.issuedOn && /^\d{4}-\d{2}-\d{2}$/.test(brought.issuedOn) ? brought.issuedOn : "";
  const note = [brought.fromDoctor ? `Uputio: ${brought.fromDoctor.trim()}` : "", brought.fromPlace ? `Ustanova: ${brought.fromPlace.trim()}` : "", brought.note?.trim() || ""].filter(Boolean).join("\n");
  const ref: Referral = {
    id,
    patientId,
    fromDoctorId: dest.fromDoctorId || session.employeeId,
    fromClinicId: dest.fromClinicId || "",
    toDepartmentId: kind === "hospitalizacija" ? dest.toDepartmentId || "" : "",
    toClinicId: kind === "ambulanta" ? dest.toClinicId || "" : "",
    toDoctorId: dest.toDoctorId || "",
    kind,
    reason: brought.reason.trim(),
    diagnosisCode: (brought.diagnosisCode || "").trim().toUpperCase(),
    diagnosisName: brought.diagnosisName?.trim() || "",
    note,
    issuedAt: day ? `${day}T08:00:00` : new Date().toISOString(),
    status: "realizirana",
    refNo,
  };
  db.referrals.unshift(ref);
  return ref;
}

function rememberPlace(db: DB, city: string, postal: string) {
  const c = city.trim();
  const p = postal.trim();
  if (!c || !p) return;
  db.settings.places = db.settings.places ?? [];
  const i = db.settings.places.findIndex((x) => x.city.toLowerCase() === c.toLowerCase());
  if (i >= 0) db.settings.places[i] = { city: c, postal: p };
  else db.settings.places.push({ city: c, postal: p });
}

function sessionOf(db: DB, userId: string): Session {
  const user = db.users.find((u) => u.id === userId);
  if (!user) throw new Error("Korisnik nije pronađen.");
  const emp = db.employees.find((e) => e.id === user.employeeId);
  const displayName = emp ? `${emp.title ? emp.title + " " : ""}${emp.firstName} ${emp.lastName}`.trim() : user.username;
  return { userId: user.id, username: user.username, employeeId: user.employeeId, displayName, role: user.role };
}

function audit(db: DB, session: Session, action: string, entity: string, entityId: string, detail: string) {
  db.audit.unshift({
    id: nextId(db, "AU"),
    at: new Date().toISOString(),
    userId: session.userId,
    username: session.username,
    action,
    entity,
    entityId,
    detail,
  });
  if (db.audit.length > 400) db.audit.length = 400;
}

function isDb(value: unknown): value is DB {
  if (!value || typeof value !== "object") return false;
  const v = value as DB;
  return v.schema === 1 && !!v.settings && Array.isArray(v.patients) && Array.isArray(v.users) && Array.isArray(v.examinations);
}

export const useBis = create<BisState>()(
  persist(
    (set, get) => {
      function commit(perms: Perm[], recipe: (db: DB, session: Session) => void) {
        const session = get().session;
        if (!session) throw new Error("Niste prijavljeni.");
        if (!canAny(session.role, perms)) throw new Error("Nemate ovlasti za ovu radnju.");
        const db = structuredClone(get().db);
        recipe(db, session);
        set({ db });
      }

      return {
        db: buildSeed(),
        session: null,

        login: async (username, password) => {
          const db = get().db;
          const user = db.users.find((u) => u.username.toLowerCase() === username.trim().toLowerCase());
          if (!user) throw new Error("Neispravno korisničko ime ili lozinka.");
          const hash = await hashPassword(password, user.salt);
          if (hash !== user.passwordHash) throw new Error("Neispravno korisničko ime ili lozinka.");
          if (!user.active) throw new Error("Račun je deaktiviran. Obratite se administratoru.");
          const session = sessionOf(db, user.id);
          const next = normalizeDb(structuredClone(db));
          audit(next, session, "Prijava", "korisnik", user.id, "Uspješna prijava u CIBIS.");
          set({ db: next, session });
          return session;
        },

        logout: () => {
          const session = get().session;
          if (!session) {
            set({ session: null });
            return;
          }
          const db = structuredClone(get().db);
          audit(db, session, "Odjava", "korisnik", session.userId, "Odjava iz sustava.");
          set({ db, session: null });
        },

        changePassword: async (oldP, neu) => {
          const session = get().session;
          if (!session) throw new Error("Niste prijavljeni.");
          if (neu.length < 6) throw new ValError(["Nova lozinka mora imati najmanje 6 znakova."]);
          const db = structuredClone(get().db);
          const user = db.users.find((u) => u.id === session.userId);
          if (!user) throw new Error("Korisnik nije pronađen.");
          const oldHash = await hashPassword(oldP, user.salt);
          if (oldHash !== user.passwordHash) throw new ValError(["Stara lozinka nije ispravna."]);
          if (oldP === neu) throw new ValError(["Nova lozinka mora biti različita od stare."]);
          const salt = randomSalt();
          user.salt = salt;
          user.passwordHash = await hashPassword(neu, salt);
          user.mustChangePassword = false;
          audit(db, session, "Lozinka", "korisnik", user.id, "Promjena lozinke.");
          set({ db });
        },

        saveUser: async (input) => {
          let passwordPatch: { salt: string; passwordHash: string } | null = null;
          if (input.password) {
            if (input.password.length < 6) throw new ValError(["Lozinka mora imati najmanje 6 znakova."]);
            const salt = randomSalt();
            passwordPatch = { salt, passwordHash: await hashPassword(input.password, salt) };
          } else if (!input.id) {
            throw new ValError(["Lozinka je obavezna za novi račun."]);
          }
          let id = input.id ?? "";
          commit(["admin.users"], (db, session) => {
            const msgs: string[] = [];
            requireText(msgs, input.username, "Korisničko ime");
            if (!input.employeeId) msgs.push("Zaposlenik je obavezan.");
            if (!input.role) msgs.push("Uloga je obavezna.");
            const username = input.username.trim().toLowerCase();
            if (db.users.some((u) => u.username.toLowerCase() === username && u.id !== input.id)) msgs.push("Korisničko ime već postoji.");
            if (db.users.some((u) => u.employeeId === input.employeeId && u.id !== input.id)) msgs.push("Zaposlenik već ima korisnički račun.");
            if (msgs.length) throw new ValError(msgs);
            if (input.id) {
              const u = db.users.find((x) => x.id === input.id);
              if (!u) throw new Error("Račun nije pronađen.");
              u.employeeId = input.employeeId;
              u.username = username;
              u.role = input.role;
              u.departmentIds = input.departmentIds;
              u.clinicIds = input.clinicIds;
              u.active = input.active;
              const emp = db.employees.find((e) => e.id === input.employeeId);
              if (emp) emp.clinicIds = [...input.clinicIds];
              if (passwordPatch) {
                u.salt = passwordPatch.salt;
                u.passwordHash = passwordPatch.passwordHash;
                u.mustChangePassword = false;
              }
              id = u.id;
              audit(db, session, "Izmjena", "korisnik", id, username);
            } else if (passwordPatch) {
              id = nextId(db, "US");
              db.users.push({
                id,
                employeeId: input.employeeId,
                username,
                passwordHash: passwordPatch.passwordHash,
                salt: passwordPatch.salt,
                role: input.role,
                departmentIds: input.departmentIds,
                clinicIds: input.clinicIds,
                active: input.active,
                mustChangePassword: false,
              });
              const emp = db.employees.find((e) => e.id === input.employeeId);
              if (emp) emp.clinicIds = [...input.clinicIds];
              audit(db, session, "Novi zapis", "korisnik", id, username);
            }
          });
          return id;
        },

        deleteUser: (id) => {
          commit(["admin.users"], (db, session) => {
            if (id === session.userId) throw new Error("Ne možete obrisati vlastiti račun.");
            const u = db.users.find((x) => x.id === id);
            if (!u) throw new Error("Račun nije pronađen.");
            const admins = db.users.filter((x) => x.role === "administrator" && x.active && x.id !== id);
            if (u.role === "administrator" && admins.length === 0) throw new Error("Ne može se obrisati zadnji aktivni administrator.");
            db.users = db.users.filter((x) => x.id !== id);
            audit(db, session, "Brisanje", "korisnik", id, u.username);
          });
        },

        setUserActive: (id, active) => {
          commit(["admin.users"], (db, session) => {
            const u = db.users.find((x) => x.id === id);
            if (!u) throw new Error("Račun nije pronađen.");
            if (!active && u.role === "administrator" && !db.users.some((x) => x.role === "administrator" && x.active && x.id !== id)) {
              throw new Error("Ne može se deaktivirati zadnji administrator.");
            }
            u.active = active;
            audit(db, session, active ? "Aktivacija" : "Deaktivacija", "korisnik", id, u.username);
          });
        },

        resetUserPassword: async (id) => {
          const session = get().session;
          if (!session || !canAny(session.role, ["admin.users"])) throw new Error("Nemate ovlasti za ovu radnju.");
          const temp = "BIS" + String(1000 + Math.floor(Math.random() * 9000));
          const salt = randomSalt();
          const passwordHash = await hashPassword(temp, salt);
          const db = structuredClone(get().db);
          const u = db.users.find((x) => x.id === id);
          if (!u) throw new Error("Račun nije pronađen.");
          u.salt = salt;
          u.passwordHash = passwordHash;
          u.mustChangePassword = true;
          audit(db, session, "Lozinka", "korisnik", id, "Reset lozinke.");
          set({ db });
          return temp;
        },

        saveKlinika: (input) => {
          let id = input.id ?? "";
          commit(["admin.org"], (db, session) => {
            const msgs: string[] = [];
            requireText(msgs, input.name, "Naziv klinike");
            requireText(msgs, input.code, "Oznaka klinike");
            const code = input.code.trim().toUpperCase();
            if (db.klinike.some((k) => k.code.toLowerCase() === code.toLowerCase() && k.id !== input.id)) msgs.push("Oznaka klinike već postoji.");
            if (msgs.length) throw new ValError(msgs);
            if (input.id) {
              const k = db.klinike.find((x) => x.id === input.id);
              if (!k) throw new Error("Klinika nije pronađena.");
              Object.assign(k, { name: input.name.trim(), code, description: input.description.trim(), active: input.active });
              id = k.id;
            } else {
              id = nextId(db, "K");
              db.klinike.push({ id, name: input.name.trim(), code, description: input.description.trim(), active: input.active });
            }
            audit(db, session, input.id ? "Izmjena" : "Novi zapis", "klinika", id, input.name.trim());
          });
          return id;
        },

        deleteKlinika: (id) => {
          commit(["admin.org"], (db, session) => {
            if (db.departments.some((d) => d.klinikaId === id)) throw new Error("Klinika ima odjele. Prvo ih premjestite ili uklonite.");
            const k = db.klinike.find((x) => x.id === id);
            if (!k) throw new Error("Klinika nije pronađena.");
            db.klinike = db.klinike.filter((x) => x.id !== id);
            audit(db, session, "Brisanje", "klinika", id, k.name);
          });
        },

        saveDepartment: (input) => {
          let id = input.id ?? "";
          commit(["admin.org"], (db, session) => {
            const msgs: string[] = [];
            requireText(msgs, input.name, "Naziv odjela");
            requireText(msgs, input.code, "Oznaka odjela");
            if (!input.klinikaId) msgs.push("Klinika je obavezna.");
            const code = input.code.trim().toUpperCase();
            if (db.departments.some((d) => d.code.toLowerCase() === code.toLowerCase() && d.id !== input.id)) msgs.push("Oznaka odjela već postoji.");
            if (msgs.length) throw new ValError(msgs);
            if (input.id) {
              const d = db.departments.find((x) => x.id === input.id);
              if (!d) throw new Error("Odjel nije pronađen.");
              Object.assign(d, { name: input.name.trim(), code, klinikaId: input.klinikaId, description: input.description.trim(), active: input.active });
              id = d.id;
              audit(db, session, "Izmjena", "odjel", id, d.name);
            } else {
              id = nextId(db, "D");
              db.departments.push({ id, klinikaId: input.klinikaId, name: input.name.trim(), code, description: input.description.trim(), active: input.active });
              audit(db, session, "Novi zapis", "odjel", id, input.name.trim());
            }
          });
          return id;
        },

        deleteDepartment: (id) => {
          commit(["admin.org"], (db, session) => {
            if (db.clinics.some((c) => c.departmentId === id)) throw new Error("Odjel ima ambulante. Prvo ih uklonite ili premjestite.");
            if (db.rooms.some((r) => r.departmentId === id)) throw new Error("Odjel ima sobe. Brisanje bi narušilo raspored kreveta.");
            if (db.employees.some((e) => e.departmentId === id)) throw new Error("Odjel ima zaposlenike. Premjestite ih prije brisanja.");
            const d = db.departments.find((x) => x.id === id);
            if (!d) throw new Error("Odjel nije pronađen.");
            db.departments = db.departments.filter((x) => x.id !== id);
            audit(db, session, "Brisanje", "odjel", id, d.name);
          });
        },

        saveClinic: (input) => {
          let id = input.id ?? "";
          commit(["admin.org"], (db, session) => {
            const msgs: string[] = [];
            requireText(msgs, input.name, "Naziv ambulante");
            requireText(msgs, input.code, "Oznaka ambulante");
            if (!input.departmentId) msgs.push("Odjel je obavezan.");
            const code = input.code.trim().toUpperCase();
            if (db.clinics.some((c) => c.code.toLowerCase() === code.toLowerCase() && c.id !== input.id)) msgs.push("Oznaka ambulante već postoji.");
            if (msgs.length) throw new ValError(msgs);
            if (input.id) {
              const c = db.clinics.find((x) => x.id === input.id);
              if (!c) throw new Error("Ambulanta nije pronađena.");
              Object.assign(c, { name: input.name.trim(), code, departmentId: input.departmentId, location: input.location.trim(), active: input.active });
              id = c.id;
              audit(db, session, "Izmjena", "ambulanta", id, c.name);
            } else {
              id = nextId(db, "C");
              db.clinics.push({ id, name: input.name.trim(), code, departmentId: input.departmentId, location: input.location.trim(), active: input.active });
              audit(db, session, "Novi zapis", "ambulanta", id, input.name.trim());
            }
          });
          return id;
        },

        deleteClinic: (id) => {
          commit(["admin.org"], (db, session) => {
            if (db.visits.some((v) => v.clinicId === id && (v.status === "čeka" || v.status === "u tijeku"))) {
              throw new Error("Ambulanta ima pacijente u čekaonici. Prvo ih otpustite.");
            }
            const c = db.clinics.find((x) => x.id === id);
            if (!c) throw new Error("Ambulanta nije pronađena.");
            db.clinics = db.clinics.filter((x) => x.id !== id);
            audit(db, session, "Brisanje", "ambulanta", id, c.name);
          });
        },

        saveEmployee: (input) => {
          let id = input.id ?? "";
          commit(["admin.org"], (db, session) => {
            const msgs: string[] = [];
            requireText(msgs, input.firstName, "Ime");
            requireText(msgs, input.lastName, "Prezime");
            requireText(msgs, input.profession, "Zanimanje");
            if (!input.departmentId) msgs.push("Odjel je obavezan.");
            if (msgs.length) throw new ValError(msgs);
            if (input.id) {
              const e = db.employees.find((x) => x.id === input.id);
              if (!e) throw new Error("Zaposlenik nije pronađen.");
              Object.assign(e, {
                firstName: input.firstName.trim(),
                lastName: input.lastName.trim(),
                title: input.title.trim(),
                profession: input.profession,
                departmentId: input.departmentId,
                departmentIds: input.departmentIds.length ? input.departmentIds : [input.departmentId],
                klinikaIds: input.klinikaIds,
                clinicIds: input.clinicIds,
                phone: input.phone.trim(),
                active: input.active,
              });
              id = e.id;
              const linked = db.users.find((u) => u.employeeId === id);
              if (linked) {
                linked.klinikaIds = [...input.klinikaIds];
                linked.clinicIds = [...input.clinicIds];
                linked.departmentIds = input.departmentIds.length ? [...input.departmentIds] : [input.departmentId];
              }
              audit(db, session, "Izmjena", "zaposlenik", id, `${e.lastName} ${e.firstName}`);
            } else {
              id = nextId(db, "E");
              db.employees.push({
                id,
                firstName: input.firstName.trim(),
                lastName: input.lastName.trim(),
                title: input.title.trim(),
                profession: input.profession,
                departmentId: input.departmentId,
                departmentIds: input.departmentIds.length ? input.departmentIds : [input.departmentId],
                klinikaIds: input.klinikaIds,
                clinicIds: input.clinicIds,
                phone: input.phone.trim(),
                active: input.active,
              });
              audit(db, session, "Novi zapis", "zaposlenik", id, `${input.lastName} ${input.firstName}`);
            }
          });
          return id;
        },

        deleteEmployee: (id) => {
          commit(["admin.org"], (db, session) => {
            if (db.users.some((u) => u.employeeId === id)) throw new Error("Zaposlenik ima korisnički račun. Prvo uklonite račun.");
            if (db.hospitalizations.some((h) => h.doctorId === id) || db.examinations.some((e) => e.doctorId === id)) {
              throw new Error("Zaposlenik je vezan uz medicinsku dokumentaciju i ne može se obrisati.");
            }
            const e = db.employees.find((x) => x.id === id);
            if (!e) throw new Error("Zaposlenik nije pronađen.");
            db.employees = db.employees.filter((x) => x.id !== id);
            audit(db, session, "Brisanje", "zaposlenik", id, `${e.lastName} ${e.firstName}`);
          });
        },

        saveRoom: (input) => {
          let id = input.id ?? "";
          commit(["admin.org"], (db, session) => {
            const msgs: string[] = [];
            if (!input.departmentId) msgs.push("Odjel je obavezan.");
            requireText(msgs, input.code, "Oznaka sobe");
            if (!Number.isFinite(input.capacity) || input.capacity < 1) msgs.push("Kapacitet mora biti najmanje 1.");
            const code = input.code.trim();
            if (db.rooms.some((r) => r.departmentId === input.departmentId && r.code.toLowerCase() === code.toLowerCase() && r.id !== input.id)) {
              msgs.push("Soba s tom oznakom već postoji na odjelu.");
            }
            if (msgs.length) throw new ValError(msgs);
            if (input.id) {
              const r = db.rooms.find((x) => x.id === input.id);
              if (!r) throw new Error("Soba nije pronađena.");
              const beds = db.beds.filter((b) => b.roomId === r.id).length;
              if (input.capacity < beds) throw new Error("Kapacitet ne može biti manji od broja unešenih kreveta.");
              Object.assign(r, { departmentId: input.departmentId, code, capacity: input.capacity, description: input.description.trim() });
              id = r.id;
              audit(db, session, "Izmjena", "soba", id, code);
            } else {
              id = nextId(db, "RM");
              db.rooms.push({ id, departmentId: input.departmentId, code, capacity: Math.round(input.capacity), description: input.description.trim() });
              audit(db, session, "Novi zapis", "soba", id, code);
            }
          });
          return id;
        },

        deleteRoom: (id) => {
          commit(["admin.org"], (db, session) => {
            if (db.beds.some((b) => b.roomId === id)) throw new Error("Soba ima krevete. Prvo ih uklonite.");
            const r = db.rooms.find((x) => x.id === id);
            if (!r) throw new Error("Soba nije pronađena.");
            db.rooms = db.rooms.filter((x) => x.id !== id);
            audit(db, session, "Brisanje", "soba", id, r.code);
          });
        },

        saveBed: (input) => {
          let id = input.id ?? "";
          commit(["admin.org"], (db, session) => {
            const msgs: string[] = [];
            if (!input.roomId) msgs.push("Soba je obavezna.");
            requireText(msgs, input.code, "Oznaka kreveta");
            const room = db.rooms.find((r) => r.id === input.roomId);
            if (!room) msgs.push("Soba nije pronađena.");
            const code = input.code.trim();
            if (db.beds.some((b) => b.roomId === input.roomId && b.code.toLowerCase() === code.toLowerCase() && b.id !== input.id)) {
              msgs.push("Krevet s tom oznakom već postoji u sobi.");
            }
            if (msgs.length) throw new ValError(msgs);
            const existingInRoom = db.beds.filter((b) => b.roomId === input.roomId && b.id !== input.id).length;
            if (room && existingInRoom + 1 > room.capacity && !input.id) throw new Error("Soba je popunila kapacitet kreveta.");
            if (input.id) {
              const b = db.beds.find((x) => x.id === input.id);
              if (!b) throw new Error("Krevet nije pronađen.");
              const occ = db.hospitalizations.some((h) => h.bedId === b.id && h.status === "aktivna");
              if (occ && (input.status === "slobodan" || input.status === "izvan uporabe" || input.roomId !== b.roomId)) {
                throw new Error("Krevet je zauzet aktivnom hospitalizacijom.");
              }
              Object.assign(b, { roomId: input.roomId, code, status: input.status });
              id = b.id;
              audit(db, session, "Izmjena", "krevet", id, code);
            } else {
              id = nextId(db, "BD");
              db.beds.push({ id, roomId: input.roomId, code, status: input.status });
              audit(db, session, "Novi zapis", "krevet", id, code);
            }
          });
          return id;
        },

        deleteBed: (id) => {
          commit(["admin.org"], (db, session) => {
            if (db.hospitalizations.some((h) => h.bedId === id)) throw new Error("Krevet je u povijesti hospitalizacija i ne može se obrisati.");
            const b = db.beds.find((x) => x.id === id);
            if (!b) throw new Error("Krevet nije pronađen.");
            db.beds = db.beds.filter((x) => x.id !== id);
            audit(db, session, "Brisanje", "krevet", id, b.code);
          });
        },

        saveMkb: (input) => {
          commit(["codes.write"], (db, session) => {
            const msgs: string[] = [];
            requireText(msgs, input.code, "MKB šifra");
            requireText(msgs, input.name, "Naziv dijagnoze");
            const code = input.code.trim().toUpperCase();
            const original = (input.originalCode || input.code).trim().toUpperCase();
            if (db.mkb.some((m) => m.code.toUpperCase() === code && m.code.toUpperCase() !== original)) msgs.push("MKB šifra već postoji.");
            if (msgs.length) throw new ValError(msgs);
            const idx = db.mkb.findIndex((m) => m.code.toUpperCase() === original);
            const row: Mkb = { code, name: input.name.trim(), category: input.category.trim() || "Ostalo" };
            if (idx >= 0) {
              if (db.diagnoses.some((d) => d.mkbCode.toUpperCase() === original) && code !== original) {
                throw new Error("Šifra je korištena u dokumentaciji i ne može se preimenovati. Dodajte novu.");
              }
              db.mkb[idx] = row;
              audit(db, session, "Izmjena", "mkb", code, row.name);
            } else {
              db.mkb.push(row);
              db.mkb.sort((a, b) => a.code.localeCompare(b.code, "hr"));
              audit(db, session, "Novi zapis", "mkb", code, row.name);
            }
          });
        },

        deleteMkb: (code) => {
          commit(["codes.write"], (db, session) => {
            if (db.diagnoses.some((d) => d.mkbCode === code) || db.referrals.some((r) => r.diagnosisCode === code) || db.hospitalizations.some((h) => h.diagnosisCode === code)) {
              throw new Error("Šifra je vezana uz medicinsku dokumentaciju i ne može se obrisati.");
            }
            db.mkb = db.mkb.filter((m) => m.code !== code);
            audit(db, session, "Brisanje", "mkb", code, code);
          });
        },

        importMkb: (rows) => {
          let n = 0;
          commit(["codes.write"], (db, session) => {
            for (const row of rows) {
              if (!row.code?.trim() || !row.name?.trim()) continue;
              const code = row.code.trim().toUpperCase();
              const existing = db.mkb.find((m) => m.code.toUpperCase() === code);
              if (existing) {
                existing.name = row.name.trim();
                existing.category = row.category?.trim() || existing.category;
              } else {
                db.mkb.push({ code, name: row.name.trim(), category: row.category?.trim() || "Ostalo" });
              }
              n++;
            }
            db.mkb.sort((a, b) => a.code.localeCompare(b.code, "hr"));
            audit(db, session, "Uvoz", "mkb", "", `Uvezeno zapisa: ${n}`);
          });
          return n;
        },

        saveAtc: (input) => {
          commit(["codes.write"], (db, session) => {
            const msgs: string[] = [];
            requireText(msgs, input.code, "ATC šifra");
            requireText(msgs, input.name, "Naziv lijeka");
            if (msgs.length) throw new ValError(msgs);
            const code = input.code.trim().toUpperCase();
            const id = (input.id || `U${Date.now()}`).trim();
            const row: Atc = { id, code, name: input.name.trim(), group: input.group.trim() || code.slice(0, 3) || "Ostalo", form: input.form.trim() };
            const idx = input.id ? db.atc.findIndex((a) => atcKey(a) === input.id) : -1;
            if (idx >= 0) db.atc[idx] = row;
            else db.atc.push(row);
            db.atc.sort((a, b) => a.code.localeCompare(b.code) || a.name.localeCompare(b.name, "hr"));
            audit(db, session, idx >= 0 ? "Izmjena" : "Novi zapis", "atc", code, row.name);
          });
        },

        deleteAtc: (code) => {
          commit(["codes.write"], (db, session) => {
            const row = db.atc.find((a) => atcKey(a) === code);
            const atcCode = row?.code ?? code;
            const left = db.atc.filter((a) => atcKey(a) !== code && a !== row);
            if (left.every((a) => a.code !== atcCode) && db.therapies.some((t) => t.atcCode === atcCode)) {
              throw new Error("Lijek je korišten u terapijama i ne može se obrisati.");
            }
            db.atc = row ? db.atc.filter((a) => a !== row) : left;
            audit(db, session, "Brisanje", "atc", atcCode, row?.name || code);
          });
        },

        importAtc: (rows) => {
          let n = 0;
          commit(["codes.write"], (db, session) => {
            for (const row of rows) {
              if (!row.code?.trim() || !row.name?.trim()) continue;
              const code = row.code.trim().toUpperCase();
              const name = row.name.trim();
              const existing = db.atc.find((a) => a.code.toUpperCase() === code && a.name.toLowerCase() === name.toLowerCase());
              if (existing) {
                existing.group = row.group?.trim() || existing.group;
                existing.form = row.form?.trim() || existing.form;
              } else db.atc.push({ id: `I${Date.now()}-${n}`, code, name, group: row.group?.trim() || code.slice(0, 3) || "Ostalo", form: row.form?.trim() || "" });
              n++;
            }
            audit(db, session, "Uvoz", "atc", "", `Uvezeno zapisa: ${n}`);
          });
          return n;
        },

        saveLabGroup: (input) => {
          let id = input.id ?? "";
          commit(["codes.write"], (db, session) => {
            const msgs: string[] = [];
            requireText(msgs, input.name, "Naziv grupe");
            requireText(msgs, input.code, "Oznaka");
            const code = input.code.trim().toUpperCase();
            if (db.labGroups.some((g) => g.code.toLowerCase() === code.toLowerCase() && g.id !== input.id)) msgs.push("Oznaka grupe već postoji.");
            if (msgs.length) throw new ValError(msgs);
            if (input.id) {
              const g = db.labGroups.find((x) => x.id === input.id);
              if (!g) throw new Error("Grupa nije pronađena.");
              Object.assign(g, { name: input.name.trim(), code, description: input.description.trim() });
              id = g.id;
            } else {
              id = nextId(db, "LG");
              db.labGroups.push({ id, name: input.name.trim(), code, description: input.description.trim() });
            }
            audit(db, session, input.id ? "Izmjena" : "Novi zapis", "lab-grupa", id, input.name.trim());
          });
          return id;
        },

        deleteLabGroup: (id) => {
          commit(["codes.write"], (db, session) => {
            if (db.labParams.some((p) => p.groupId === id)) throw new Error("Grupa ima parametre. Prvo ih uklonite.");
            const g = db.labGroups.find((x) => x.id === id);
            if (!g) throw new Error("Grupa nije pronađena.");
            db.labGroups = db.labGroups.filter((x) => x.id !== id);
            audit(db, session, "Brisanje", "lab-grupa", id, g.name);
          });
        },

        saveLabParam: (input) => {
          let id = input.id ?? "";
          commit(["codes.write"], (db, session) => {
            const msgs: string[] = [];
            if (!input.groupId) msgs.push("Laboratorijska grupa je obavezna.");
            requireText(msgs, input.name, "Naziv parametra");
            if (msgs.length) throw new ValError(msgs);
            if (input.id) {
              const p = db.labParams.find((x) => x.id === input.id);
              if (!p) throw new Error("Parametar nije pronađen.");
              Object.assign(p, { groupId: input.groupId, name: input.name.trim(), abbr: input.abbr.trim(), refRange: input.refRange.trim(), resultType: input.resultType, unit: input.unit.trim(), active: input.active });
              id = p.id;
            } else {
              id = nextId(db, "LP");
              db.labParams.push({ id, groupId: input.groupId, name: input.name.trim(), abbr: input.abbr.trim(), refRange: input.refRange.trim(), resultType: input.resultType, unit: input.unit.trim(), active: input.active });
            }
            audit(db, session, input.id ? "Izmjena" : "Novi zapis", "lab-parametar", id, input.name.trim());
          });
          return id;
        },

        deleteLabParam: (id) => {
          commit(["codes.write"], (db, session) => {
            if (db.labResults.some((r) => r.paramId === id) || db.labRequests.some((r) => r.paramIds.includes(id))) {
              throw new Error("Parametar je korišten u zahtjevima i ne može se obrisati. Deaktivirajte ga.");
            }
            const p = db.labParams.find((x) => x.id === id);
            if (!p) throw new Error("Parametar nije pronađen.");
            db.labParams = db.labParams.filter((x) => x.id !== id);
            audit(db, session, "Brisanje", "lab-parametar", id, p.name);
          });
        },

        saveSettings: (input) => {
          commit(["admin.settings"], (db, session) => {
            const msgs: string[] = [];
            requireText(msgs, input.hospitalName, "Naziv bolnice");
            requireText(msgs, input.systemName, "Naziv sustava");
            if (msgs.length) throw new ValError(msgs);
            db.settings = { ...db.settings, ...input, hospitalName: input.hospitalName.trim(), systemName: input.systemName.trim() };
            audit(db, session, "Postavke", "sustav", "settings", "Ažurirane postavke ustanove.");
          });
        },

        savePatient: (input) => {
          let id = input.id ?? "";
          commit(["patient.write"], (db, session) => {
            const msgs: string[] = [];
            requireText(msgs, input.firstName, "Ime");
            requireText(msgs, input.lastName, "Prezime");
            if (!jmbgOk(input.jmbg.trim())) msgs.push("JMBG nije ispravan (13 znamenki i kontrolna znamenka).");
            if (!input.birthDate) msgs.push("Datum rođenja je obavezan.");
            if (jmbgOk(input.jmbg.trim()) && input.birthDate) {
              const dd = input.birthDate.slice(8, 10);
              const mm = input.birthDate.slice(5, 7);
              const yyy = input.birthDate.slice(1, 4);
              if (input.jmbg.trim().slice(0, 7) !== `${dd}${mm}${yyy}`) msgs.push("JMBG ne odgovara datumu rođenja.");
              const sx = sexFromJmbg(input.jmbg.trim());
              if (sx && input.sex !== "N" && input.sex !== sx) msgs.push("Spol ne odgovara kontrolnom nizu JMBG-a.");
            }
            if (input.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) msgs.push("E-mail nije ispravan.");
            const jmbg = input.jmbg.trim();
            if (db.patients.some((p) => p.jmbg === jmbg && p.id !== input.id && !p.archived)) msgs.push("Pacijent s istim JMBG-om već postoji.");
            const insuranceNo = input.insuranceNo.trim() || freshInsuranceNo(new Set(db.patients.filter((p) => p.id !== input.id).map((p) => p.insuranceNo)));
            if (db.patients.some((p) => p.insuranceNo === insuranceNo && p.id !== input.id)) msgs.push("Broj osiguranika već postoji.");
            if (msgs.length) throw new ValError(msgs);
            const data = {
              firstName: input.firstName.trim(),
              lastName: input.lastName.trim(),
              jmbg,
              birthDate: input.birthDate,
              sex: input.sex,
              birthPlace: input.birthPlace.trim(),
              street: input.street.trim(),
              houseNo: input.houseNo.trim(),
              city: input.city.trim(),
              postal: input.postal.trim(),
              phone: input.phone.trim(),
              email: input.email.trim(),
              guardianFirst: input.guardianFirst.trim(),
              guardianLast: input.guardianLast.trim(),
              guardianPhone: input.guardianPhone.trim(),
              guardianRelation: input.guardianRelation.trim(),
              insurance: input.insurance.trim(),
              insuranceNo,
              notes: input.notes.trim(),
            };
            rememberPlace(db, data.city, data.postal);
            if (input.id) {
              const p = db.patients.find((x) => x.id === input.id);
              if (!p) throw new Error("Pacijent nije pronađen.");
              Object.assign(p, data);
              id = p.id;
              audit(db, session, "Izmjena", "pacijent", id, `${p.lastName} ${p.firstName}`);
            } else {
              id = nextId(db, "P");
              db.patients.push({ ...data, id, archived: false, archivedAt: "", createdAt: new Date().toISOString(), createdBy: session.employeeId });
              audit(db, session, "Novi zapis", "pacijent", id, `${data.lastName} ${data.firstName}`);
            }
          });
          return id;
        },

        archivePatient: (id) => {
          commit(["patient.archive"], (db, session) => {
            const p = db.patients.find((x) => x.id === id);
            if (!p) throw new Error("Pacijent nije pronađen.");
            if (activeHosp(db, id)) throw new Error("Pacijent je hospitaliziran. Otpustite ga prije arhiviranja.");
            p.archived = true;
            p.archivedAt = new Date().toISOString();
            audit(db, session, "Arhiva", "pacijent", id, `${p.lastName} ${p.firstName}`);
          });
        },

        restorePatient: (id) => {
          commit(["patient.archive"], (db, session) => {
            const p = db.patients.find((x) => x.id === id);
            if (!p) throw new Error("Pacijent nije pronađen.");
            p.archived = false;
            p.archivedAt = "";
            audit(db, session, "Vraćanje", "pacijent", id, `${p.lastName} ${p.firstName}`);
          });
        },

        saveDocument: (input) => {
          let id = input.id ?? "";
          commit(["patient.write"], (db, session) => {
            const msgs: string[] = [];
            if (!input.patientId) msgs.push("Pacijent je obavezan.");
            requireText(msgs, input.title, "Naslov dokumenta");
            requireText(msgs, input.body, "Sadržaj");
            if (msgs.length) throw new ValError(msgs);
            if (input.id) {
              const d = db.documents.find((x) => x.id === input.id);
              if (!d) throw new Error("Dokument nije pronađen.");
              Object.assign(d, { title: input.title.trim(), kind: input.kind.trim() || "bilješka", body: input.body.trim() });
              id = d.id;
            } else {
              id = nextId(db, "DOC");
              db.documents.unshift({ id, patientId: input.patientId, title: input.title.trim(), kind: input.kind.trim() || "bilješka", body: input.body.trim(), at: new Date().toISOString(), authorId: session.employeeId });
            }
            audit(db, session, input.id ? "Izmjena" : "Novi zapis", "dokument", id, input.title.trim());
          });
          return id;
        },

        deleteDocument: (id) => {
          commit(["patient.write"], (db, session) => {
            const d = db.documents.find((x) => x.id === id);
            if (!d) throw new Error("Dokument nije pronađen.");
            db.documents = db.documents.filter((x) => x.id !== id);
            audit(db, session, "Brisanje", "dokument", id, d.title);
          });
        },

        admitVisit: (input) => {
          let id = "";
          commit(["clinic.work"], (db, session) => {
            const msgs: string[] = [];
            if (!input.patientId) msgs.push("Pacijent je obavezan.");
            if (!input.clinicId) msgs.push("Ambulanta je obavezna.");
            if (!input.doctorId) msgs.push("Liječnik je obavezan.");
            if (!input.date) msgs.push("Datum je obavezan.");
            if (!input.time) msgs.push("Vrijeme je obavezno.");
            requireText(msgs, input.reason, "Razlog dolaska");
            const patient = db.patients.find((p) => p.id === input.patientId);
            if (patient?.archived) msgs.push("Pacijent je arhiviran.");
            const allowedDoctors = db.users.filter((u) => u.active && u.role === "lijecnik" && u.clinicIds.includes(input.clinicId)).map((u) => u.employeeId);
            const onEmployee = db.employees.some((e) => e.id === input.doctorId && e.clinicIds?.includes(input.clinicId));
            if (input.doctorId && !allowedDoctors.includes(input.doctorId) && !onEmployee) msgs.push("Liječnik nije dodijeljen odabranoj ambulanti.");
            let referralId = "";
            const later = !!input.referralLater && !input.noReferral;
            if (input.noReferral || later) {
              referralId = "";
            } else if (!input.referralRef?.trim()) {
              msgs.push("Upišite REF uputnice, označite dolazak bez uputnice ili da će uputnica biti donesena naknadno.");
            }
            if (msgs.length) throw new ValError(msgs);
            if (!input.noReferral && !later) {
              const ref = claimReferral(db, input.referralRef ?? "", input.patientId, "ambulanta");
              referralId = ref.id;
              if (ref.toDoctorId && ref.toDoctorId !== input.doctorId) {
                throw new ValError(["Uputnica je izdana drugom liječniku."]);
              }
            }
            id = nextId(db, "V");
            db.visits.unshift({
              id,
              patientId: input.patientId,
              clinicId: input.clinicId,
              doctorId: input.doctorId,
              date: input.date,
              time: input.time,
              reason: input.reason.trim(),
              status: "čeka",
              examinationId: "",
              referralId,
              noReferral: !!input.noReferral,
              referralLater: later,
            });
            audit(db, session, "Prijem", "posjet", id, patient ? `${patient.lastName} ${patient.firstName}` : id);
          });
          return id;
        },

        updateVisit: (input) => {
          commit(["clinic.work"], (db, session) => {
            const v = db.visits.find((x) => x.id === input.id);
            if (!v) throw new Error("Termin nije pronađen.");
            if (v.status === "završeno") throw new Error("Završeni posjet se ne može mijenjati.");
            if (!input.clinicId || !input.doctorId || !input.date || !input.time || !input.reason.trim()) {
              throw new ValError(["Ambulanta, liječnik, datum, vrijeme i razlog su obavezni."]);
            }
            const allowedDoctors = db.users.filter((u) => u.active && u.role === "lijecnik" && u.clinicIds.includes(input.clinicId)).map((u) => u.employeeId);
            const onEmployee = db.employees.some((e) => e.id === input.doctorId && e.clinicIds?.includes(input.clinicId));
            if (!allowedDoctors.includes(input.doctorId) && !onEmployee) throw new Error("Liječnik nije dodijeljen odabranoj ambulanti.");
            let referralId = v.referralId ?? "";
            let noReferral = v.noReferral ?? !referralId;
            let referralLater = v.referralLater ?? false;
            if (input.noReferral != null || input.referralLater != null || input.referralRef != null) {
              if (input.noReferral) {
                referralId = "";
                noReferral = true;
                referralLater = false;
              } else if (input.referralLater && !input.referralRef?.trim()) {
                referralId = "";
                noReferral = false;
                referralLater = true;
              } else if (input.referralRef?.trim()) {
                const ref = claimReferral(db, input.referralRef, v.patientId, "ambulanta", v.referralId || "");
                referralId = ref.id;
                noReferral = false;
                referralLater = false;
              }
            }
            Object.assign(v, { clinicId: input.clinicId, doctorId: input.doctorId, date: input.date, time: input.time, reason: input.reason.trim(), referralId, noReferral, referralLater });
            audit(db, session, "Izmjena", "posjet", v.id, v.reason);
          });
        },

        deleteVisit: (id) => {
          commit(["clinic.work"], (db, session) => {
            const v = db.visits.find((x) => x.id === id);
            if (!v) throw new Error("Termin nije pronađen.");
            if (v.examinationId || v.status === "završeno" || v.status === "u tijeku") {
              throw new Error("Posjet koji je započeo ili ima nalaz ne može se obrisati.");
            }
            db.visits = db.visits.filter((x) => x.id !== id);
            audit(db, session, "Brisanje", "posjet", id, v.reason);
          });
        },

        importPatients: (rows) => {
          const skipped: string[] = [];
          let added = 0;
          commit(["patient.write"], (db, session) => {
            for (const input of rows) {
              const label = `${input.lastName} ${input.firstName}`.trim() || "red";
              const jmbg = input.jmbg.trim();
              if (!jmbgOk(jmbg)) {
                skipped.push(`${label}: JMBG nije ispravan`);
                continue;
              }
              if (db.patients.some((p) => p.jmbg === jmbg && !p.archived)) {
                skipped.push(`${label}: JMBG već postoji`);
                continue;
              }
              if (!input.birthDate || !input.firstName.trim() || !input.lastName.trim()) {
                skipped.push(`${label}: nedostaje ime, prezime ili datum`);
                continue;
              }
              const id = nextId(db, "P");
              db.patients.push({
                id,
                firstName: input.firstName.trim(),
                lastName: input.lastName.trim(),
                jmbg,
                birthDate: input.birthDate,
                sex: input.sex || "N",
                birthPlace: input.birthPlace.trim(),
                street: input.street.trim(),
                houseNo: input.houseNo.trim(),
                city: input.city.trim(),
                postal: input.postal.trim(),
                phone: input.phone.trim(),
                email: input.email.trim(),
                guardianFirst: input.guardianFirst.trim(),
                guardianLast: input.guardianLast.trim(),
                guardianPhone: input.guardianPhone.trim(),
                guardianRelation: input.guardianRelation.trim(),
                insurance: input.insurance.trim(),
                insuranceNo: input.insuranceNo.trim(),
                notes: input.notes.trim(),
                archived: false,
                archivedAt: "",
                createdAt: new Date().toISOString(),
                createdBy: session.employeeId,
              });
              rememberPlace(db, input.city, input.postal);
              added++;
            }
            audit(db, session, "Uvoz", "pacijent", "excel", `Uvezeno ${added}, preskočeno ${skipped.length}.`);
          });
          return { added, skipped };
        },

        setVisitStatus: (id, status) => {
          commit(["clinic.work"], (db, session) => {
            const v = db.visits.find((x) => x.id === id);
            if (!v) throw new Error("Posjet nije pronađen.");
            if (v.status === "završeno" && status !== "završeno") throw new Error("Završeni posjet ne može se vratiti. Otvorite nalaz.");
            if (status === "završeno" && v.referralLater && !v.referralId) {
              throw new Error("Otpust iz čekaonice nije moguć dok se ne upiše REF uputnice. Otvorite karton pacijenta, karticu Iskorištene uputnice.");
            }
            v.status = status;
            audit(db, session, "Status", "posjet", id, status);
          });
        },

        assignVisitDoctor: (id, doctorId) => {
          commit(["clinic.work"], (db, session) => {
            const v = db.visits.find((x) => x.id === id);
            if (!v) throw new Error("Posjet nije pronađen.");
            if (!db.employees.some((e) => e.id === doctorId && e.profession === "liječnik")) throw new Error("Odabrani zaposlenik nije liječnik.");
            v.doctorId = doctorId;
            audit(db, session, "Dodjela", "posjet", id, doctorId);
          });
        },

        saveExamination: (input) => {
          let id = input.id ?? "";
          commit(["clinic.exam"], (db, session) => {
            const msgs: string[] = [];
            if (!input.patientId) msgs.push("Pacijent je obavezan.");
            if (!input.doctorId) msgs.push("Liječnik je obavezan.");
            if (!input.clinicId) msgs.push("Ambulanta je obavezna.");
            if (!input.presentIllness.trim() && !input.clinicalFinding.trim()) msgs.push("Unesite anamnezu sadašnje bolesti ili klinički nalaz.");
            if (session.role === "lijecnik" && input.doctorId !== session.employeeId) msgs.push("Nalaz se piše samo na ime prijavljenog liječnika.");
            if (session.role === "lijecnik" || session.role === "sestra") {
              const mine = db.users.find((u) => u.id === session.userId)?.clinicIds ?? [];
              if (!mine.includes(input.clinicId)) msgs.push("Nalaz se može spremiti samo za dodijeljenu ambulantu.");
            }
            if (session.role === "sestra" && !doctorsInClinic(db, input.clinicId).some((d) => d.id === input.doctorId)) {
              msgs.push("Liječnik nije iz odabrane ambulante.");
            }
            if (msgs.length) throw new ValError(msgs);
            const now = new Date().toISOString();
            if (input.id) {
              const ex = db.examinations.find((e) => e.id === input.id);
              if (!ex) throw new Error("Nalaz nije pronađen.");
              if (ex.status === "završen" && session.role !== "administrator" && ex.doctorId !== session.employeeId) {
                throw new Error("Završeni nalaz može mijenjati samo liječnik koji ga je napisao.");
              }
              Object.assign(ex, {
                presentIllness: input.presentIllness.trim(),
                pastIllness: input.pastIllness.trim(),
                allergies: input.allergies.trim(),
                familyHistory: input.familyHistory.trim(),
                clinicalFinding: input.clinicalFinding.trim(),
                clinicalNotes: input.clinicalNotes.trim(),
                therapyText: input.therapyText.trim(),
                recommendation: input.recommendation.trim(),
                status: input.status,
                doctorId: input.doctorId,
                clinicId: input.clinicId,
              });
              id = ex.id;
            } else {
              id = nextId(db, "EX");
              const number = freshProtocol(new Set(db.examinations.map((e) => e.number)));
              db.examinations.unshift({
                id,
                visitId: input.visitId,
                patientId: input.patientId,
                doctorId: input.doctorId,
                clinicId: input.clinicId,
                at: now,
                number,
                presentIllness: input.presentIllness.trim(),
                pastIllness: input.pastIllness.trim(),
                allergies: input.allergies.trim(),
                familyHistory: input.familyHistory.trim(),
                clinicalFinding: input.clinicalFinding.trim(),
                clinicalNotes: input.clinicalNotes.trim(),
                therapyText: input.therapyText.trim(),
                recommendation: input.recommendation.trim(),
                status: input.status,
              });
            }
            db.diagnoses = db.diagnoses.filter((d) => d.examinationId !== id);
            for (const d of input.diagnoses) {
              if (!d.code) continue;
              db.diagnoses.push({
                id: nextId(db, "DG"),
                patientId: input.patientId,
                examinationId: id,
                hospitalizationId: "",
                mkbCode: d.code,
                name: d.name,
                type: d.type,
                at: now,
                doctorId: input.doctorId,
              });
            }
            if (input.visitId) {
              const visit = db.visits.find((v) => v.id === input.visitId);
              if (visit) {
                visit.examinationId = id;
                const waitsReferral = !!(visit.referralLater && !visit.referralId);
                visit.status = waitsReferral ? "u tijeku" : input.status === "završen" ? "završeno" : "u tijeku";
                visit.doctorId = input.doctorId;
                visit.clinicId = input.clinicId;
              }
            } else {
              const stamp = new Date();
              const p2 = (n: number) => String(n).padStart(2, "0");
              const vid = nextId(db, "V");
              db.visits.unshift({
                id: vid,
                patientId: input.patientId,
                clinicId: input.clinicId,
                doctorId: input.doctorId,
                date: todayISO(stamp),
                time: `${p2(stamp.getHours())}:${p2(stamp.getMinutes())}`,
                reason: (input.presentIllness || input.clinicalFinding || "Ambulantni pregled").trim().slice(0, 120),
                status: input.status === "završen" ? "završeno" : "u tijeku",
                examinationId: id,
                referralId: "",
                noReferral: true,
              });
              const ex = db.examinations.find((e) => e.id === id);
              if (ex) ex.visitId = vid;
            }
            for (const t of input.therapies) {
              if (!t.drugName.trim() && !t.atcCode) continue;
              db.therapies.unshift({
                id: nextId(db, "TH"),
                patientId: input.patientId,
                hospitalizationId: "",
                examinationId: id,
                atcCode: t.atcCode,
                drugName: t.drugName.trim(),
                dose: t.dose.trim(),
                route: t.route.trim() || "per os",
                frequency: t.frequency.trim(),
                times: t.times.trim(),
                startDate: t.startDate || now.slice(0, 10),
                endDate: t.endDate,
                doctorId: input.doctorId,
                status: "aktivna",
                note: "",
              });
            }
            audit(db, session, "Nalaz", "pregled", id, input.status);
          });
          return id;
        },

        saveReferral: (input) => {
          let id = input.id ?? "";
          commit(["clinic.exam"], (db, session) => {
            const msgs: string[] = [];
            const kind = input.kind || "ambulanta";
            const fromDoctorId = session.role === "lijecnik" ? session.employeeId : input.fromDoctorId;
            if (!input.patientId) msgs.push("Pacijent je obavezan.");
            if (!fromDoctorId) msgs.push("Liječnik koji upućuje je obavezan.");
            if (kind === "hospitalizacija") {
              if (!input.toDepartmentId) msgs.push("Odredišni odjel je obavezan.");
            } else if (!input.toClinicId && !input.toDoctorId) {
              msgs.push("Odaberite odredišnu ambulantu ili odredišnog liječnika.");
            }
            if ((session.role === "lijecnik" || session.role === "sestra") && input.fromClinicId) {
              const mine = db.users.find((u) => u.id === session.userId)?.clinicIds ?? [];
              if (!mine.includes(input.fromClinicId)) msgs.push("Uputnica se izdaje samo iz dodijeljene ambulante.");
            }
            requireText(msgs, input.reason, "Razlog upućivanja");
            if (msgs.length) throw new ValError(msgs);
            if (input.id) {
              const r = db.referrals.find((x) => x.id === input.id);
              if (!r) throw new Error("Uputnica nije pronađena.");
              Object.assign(r, {
                fromDoctorId,
                fromClinicId: input.fromClinicId,
                toDepartmentId: input.toDepartmentId,
                toClinicId: input.toClinicId || "",
                toDoctorId: input.toDoctorId,
                kind,
                reason: input.reason.trim(),
                diagnosisCode: input.diagnosisCode,
                diagnosisName: input.diagnosisName,
                note: input.note.trim(),
                refNo: r.refNo || r.id,
              });
              id = r.id;
            } else {
              id = nextId(db, "RF");
              db.referrals.unshift({
                id,
                patientId: input.patientId,
                fromDoctorId,
                fromClinicId: input.fromClinicId,
                toDepartmentId: input.toDepartmentId,
                toClinicId: input.toClinicId || "",
                toDoctorId: input.toDoctorId,
                kind,
                reason: input.reason.trim(),
                diagnosisCode: input.diagnosisCode,
                diagnosisName: input.diagnosisName,
                note: input.note.trim(),
                issuedAt: new Date().toISOString(),
                status: "izdana",
                refNo: id,
              });
            }
            audit(db, session, input.id ? "Izmjena" : "Uputnica", "uputnica", id, input.reason.trim().slice(0, 80));
          });
          return id;
        },

        setReferralStatus: (id, status) => {
          commit(["clinic.exam", "clinic.work"], (db, session) => {
            const r = db.referrals.find((x) => x.id === id);
            if (!r) throw new Error("Uputnica nije pronađena.");
            r.status = status;
            audit(db, session, "Status", "uputnica", id, status);
          });
        },

        createLabRequest: (input) => {
          let id = "";
          commit(["lab.order"], (db, session) => {
            const msgs: string[] = [];
            if (!input.patientId) msgs.push("Pacijent je obavezan.");
            if (!input.doctorId) msgs.push("Liječnik je obavezan.");
            if (!input.paramIds.length) msgs.push("Odaberite barem jedan laboratorijski parametar.");
            const patient = db.patients.find((p) => p.id === input.patientId);
            if (patient?.archived) msgs.push("Pacijent je arhiviran.");
            if (msgs.length) throw new ValError(msgs);
            const groupIds = [...new Set(input.paramIds.map((pid) => db.labParams.find((p) => p.id === pid)?.groupId).filter((x): x is string => !!x))];
            id = nextId(db, "LR");
            db.labRequests.unshift({
              id,
              patientId: input.patientId,
              doctorId: input.doctorId,
              at: new Date().toISOString(),
              note: input.note.trim(),
              status: "novi",
              groupIds,
              paramIds: input.paramIds,
              acceptedBy: "",
              acceptedAt: "",
              finishedAt: "",
            });
            audit(db, session, "Zahtjev", "laboratorij", id, patient ? `${patient.lastName} ${patient.firstName}` : id);
          });
          return id;
        },

        acceptLabRequest: (id) => {
          commit(["lab.process"], (db, session) => {
            const r = db.labRequests.find((x) => x.id === id);
            if (!r) throw new Error("Zahtjev nije pronađen.");
            if (r.status !== "novi" && r.status !== "prihvaćen") throw new Error("Zahtjev nije u statusu koji se može prihvatiti.");
            r.status = "prihvaćen";
            r.acceptedBy = session.employeeId;
            r.acceptedAt = new Date().toISOString();
            audit(db, session, "Prihvat", "laboratorij", id, "Zahtjev prihvaćen.");
          });
        },

        setLabStatus: (id, status) => {
          commit(["lab.process"], (db, session) => {
            const r = db.labRequests.find((x) => x.id === id);
            if (!r) throw new Error("Zahtjev nije pronađen.");
            if (status === "završen" || status === "poslan") {
              const missing = r.paramIds.filter((pid) => !db.labResults.some((res) => res.requestId === id && res.paramId === pid && res.value.trim()));
              if (missing.length) throw new Error("Nisu uneseni svi rezultati. Dovršite obradu prije zaključivanja.");
              r.finishedAt = r.finishedAt || new Date().toISOString();
            }
            if (status === "u obradi" && !r.acceptedBy) {
              r.acceptedBy = session.employeeId;
              r.acceptedAt = new Date().toISOString();
            }
            r.status = status;
            audit(db, session, "Status", "laboratorij", id, status);
          });
        },

        saveLabResults: (requestId, rows) => {
          commit(["lab.process"], (db, session) => {
            const req = db.labRequests.find((x) => x.id === requestId);
            if (!req) throw new Error("Zahtjev nije pronađen.");
            if (req.status === "poslan") throw new Error("Nalaz je već poslan liječniku i zaključan je.");
            const msgs: string[] = [];
            for (const row of rows) {
              const param = db.labParams.find((p) => p.id === row.paramId);
              if (!param) continue;
              if (!row.value.trim()) continue;
              if (param.resultType === "brojčani" && !Number.isFinite(Number(row.value.replace(",", ".")))) {
                msgs.push(`${param.name}: brojčani rezultat nije ispravan.`);
              }
            }
            if (msgs.length) throw new ValError(msgs);
            const now = new Date().toISOString();
            for (const row of rows) {
              const existing = db.labResults.find((r) => r.requestId === requestId && r.paramId === row.paramId);
              if (!row.value.trim() && !row.note.trim()) {
                if (existing) db.labResults = db.labResults.filter((r) => r.id !== existing.id);
                continue;
              }
              if (existing) {
                existing.value = row.value.trim();
                existing.note = row.note.trim();
                existing.enteredBy = session.employeeId;
                existing.enteredAt = now;
              } else {
                db.labResults.push({
                  id: nextId(db, "RS"),
                  requestId,
                  paramId: row.paramId,
                  value: row.value.trim(),
                  note: row.note.trim(),
                  enteredBy: session.employeeId,
                  enteredAt: now,
                });
              }
            }
            if (req.status === "novi" || req.status === "prihvaćen") {
              req.status = "u obradi";
              req.acceptedBy = req.acceptedBy || session.employeeId;
              req.acceptedAt = req.acceptedAt || now;
            }
            audit(db, session, "Rezultati", "laboratorij", requestId, "Spremljeni rezultati.");
          });
        },

        sendLabToDoctor: (id) => {
          commit(["lab.process"], (db, session) => {
            const r = db.labRequests.find((x) => x.id === id);
            if (!r) throw new Error("Zahtjev nije pronađen.");
            const missing = r.paramIds.filter((pid) => !db.labResults.some((res) => res.requestId === id && res.paramId === pid && res.value.trim()));
            if (missing.length) throw new Error("Nisu uneseni svi traženi rezultati.");
            r.status = "poslan";
            r.finishedAt = new Date().toISOString();
            audit(db, session, "Slanje", "laboratorij", id, "Nalaz poslan liječniku i upisan u karton.");
          });
        },

        releaseLab: (id) => {
          commit(["lab.process"], (db, session) => {
            const r = db.labRequests.find((x) => x.id === id);
            if (!r) throw new Error("Zahtjev nije pronađen.");
            if (r.status !== "poslan" && r.status !== "završen") throw new Error("Otpust je moguć tek kad je nalaz završen i poslan liječniku.");
            r.releasedAt = new Date().toISOString();
            audit(db, session, "Otpust", "laboratorij", id, "Zahtjev je skinut s liste tekućih nalaza.");
          });
        },

        importLabCatalog: (groups, params) => {
          let gCount = 0;
          let pCount = 0;
          commit(["codes.write"], (db, session) => {
            const byCode = new Map(db.labGroups.map((g) => [g.code.toLowerCase(), g]));
            for (const g of groups) {
              const code = g.code.trim();
              const name = g.name.trim();
              if (!code || !name) continue;
              const hit = byCode.get(code.toLowerCase());
              if (hit) {
                hit.name = name;
                if (g.description.trim()) hit.description = g.description.trim();
              } else {
                const row = { id: nextId(db, "LG"), code, name, description: g.description.trim() };
                db.labGroups.push(row);
                byCode.set(code.toLowerCase(), row);
              }
              gCount += 1;
            }
            for (const p of params) {
              const group = byCode.get(p.groupCode.trim().toLowerCase()) ?? db.labGroups.find((g) => g.name.toLowerCase() === p.groupCode.trim().toLowerCase());
              if (!group) continue;
              const name = p.name.trim();
              if (!name) continue;
              const type = p.resultType === "opisni" ? "opisni" : "brojčani";
              const hit = db.labParams.find((x) => x.groupId === group.id && x.name.toLowerCase() === name.toLowerCase());
              if (hit) {
                hit.refRange = p.refRange.trim();
                hit.resultType = type;
                hit.unit = p.unit.trim();
                hit.abbr = p.abbr.trim();
                hit.active = true;
              } else {
                db.labParams.push({
                  id: nextId(db, "LP"),
                  groupId: group.id,
                  name,
                  refRange: p.refRange.trim(),
                  resultType: type,
                  unit: p.unit.trim(),
                  active: true,
                  abbr: p.abbr.trim(),
                });
              }
              pCount += 1;
            }
            audit(db, session, "Uvoz", "laboratorij", "", `${gCount} grupa, ${pCount} parametara`);
          });
          return { groups: gCount, params: pCount };
        },

        admitHospital: (input) => {
          let id = "";
          commit(["hosp.admit"], (db, session) => {
            const msgs: string[] = [];
            if (!input.patientId) msgs.push("Pacijent je obavezan.");
            if (!input.departmentId) msgs.push("Odjel je obavezan.");
            if (!input.doctorId) msgs.push("Liječnik je obavezan.");
            if (!input.roomId) msgs.push("Soba je obavezna.");
            if (!input.bedId) msgs.push("Krevet je obavezan.");
            requireText(msgs, input.reason, "Razlog prijema");
            requireText(msgs, input.diagnosisCode, "Dijagnoza");
            const patient = db.patients.find((p) => p.id === input.patientId);
            if (!patient) msgs.push("Pacijent nije pronađen.");
            if (patient?.archived) msgs.push("Pacijent je arhiviran.");
            if (patient && activeHosp(db, patient.id)) msgs.push("Pacijent je već hospitaliziran.");
            const bed = db.beds.find((b) => b.id === input.bedId);
            const room = db.rooms.find((r) => r.id === input.roomId);
            if (!bed || !room || bed.roomId !== room.id) msgs.push("Krevet ne pripada odabranoj sobi.");
            if (room && room.departmentId !== input.departmentId) msgs.push("Soba ne pripada odabranom odjelu.");
            if (bed && bed.status !== "slobodan" && bed.status !== "rezerviran") msgs.push("Krevet nije slobodan.");
            let referralId = "";
            const later = !!input.referralLater && !input.noReferral;
            if (!input.noReferral && !later) {
              if (!input.referralRef?.trim()) msgs.push("Upišite REF uputnice, označite prijem bez uputnice ili da će uputnica biti donesena naknadno.");
            }
            if (msgs.length) throw new ValError(msgs);
            if (!input.noReferral && !later) {
              const ref = claimReferral(db, input.referralRef ?? "", input.patientId, "hospitalizacija");
              referralId = ref.id;
              if (ref.toDoctorId && input.doctorId && ref.toDoctorId !== input.doctorId) {
                throw new ValError(["Uputnica je izdana drugom liječniku."]);
              }
            }
            id = nextId(db, "H");
            const now = new Date().toISOString();
            db.hospitalizations.unshift({
              id,
              patientId: input.patientId,
              departmentId: input.departmentId,
              klinikaId: input.klinikaId || db.departments.find((d) => d.id === input.departmentId)?.klinikaId || "",
              doctorId: input.doctorId,
              roomId: input.roomId,
              bedId: input.bedId,
              admittedAt: now,
              reason: input.reason.trim(),
              diagnosisCode: input.diagnosisCode,
              diagnosisName: input.diagnosisName,
              note: input.note.trim(),
              status: "aktivna",
              dischargedAt: "",
              dischargeId: "",
              referralId,
              noReferral: !!input.noReferral,
              referralLater: later,
            });
            if (bed) bed.status = "zauzet";
            db.diagnoses.push({
              id: nextId(db, "DG"),
              patientId: input.patientId,
              examinationId: "",
              hospitalizationId: id,
              mkbCode: input.diagnosisCode,
              name: input.diagnosisName,
              type: "prijemna",
              at: now,
              doctorId: input.doctorId,
            });
            audit(db, session, "Prijem", "hospitalizacija", id, patient ? `${patient.lastName} ${patient.firstName}` : id);
          });
          return id;
        },

        moveBed: (hospitalizationId, roomId, bedId) => {
          commit(["hosp.admit", "hosp.nurse"], (db, session) => {
            const h = db.hospitalizations.find((x) => x.id === hospitalizationId);
            if (!h || h.status !== "aktivna") throw new Error("Aktivna hospitalizacija nije pronađena.");
            const bed = db.beds.find((b) => b.id === bedId);
            const room = db.rooms.find((r) => r.id === roomId);
            if (!bed || !room || bed.roomId !== room.id) throw new Error("Krevet ne pripada sobi.");
            if (room.departmentId !== h.departmentId) throw new Error("Soba nije na odjelu bolesnika. Premještaj odjela nije dopušten ovim obrascem.");
            if (bed.id !== h.bedId && bed.status !== "slobodan" && bed.status !== "rezerviran") throw new Error("Odabrani krevet nije slobodan.");
            const old = db.beds.find((b) => b.id === h.bedId);
            if (old && old.id !== bed.id) old.status = "slobodan";
            bed.status = "zauzet";
            h.roomId = roomId;
            h.bedId = bedId;
            audit(db, session, "Krevet", "hospitalizacija", h.id, `${room.code}/${bed.code}`);
          });
        },

        transferWard: (hospitalizationId, departmentId, klinikaId, roomId, bedId) => {
          commit(["hosp.admit", "hosp.doctor"], (db, session) => {
            const h = db.hospitalizations.find((x) => x.id === hospitalizationId);
            if (!h || h.status !== "aktivna") throw new Error("Aktivna hospitalizacija nije pronađena.");
            const bed = db.beds.find((b) => b.id === bedId);
            const room = db.rooms.find((r) => r.id === roomId);
            if (!bed || !room || bed.roomId !== room.id) throw new Error("Krevet ne pripada sobi.");
            if (room.departmentId !== departmentId) throw new Error("Soba nije na odabranom odjelu.");
            if (bed.id !== h.bedId && bed.status !== "slobodan" && bed.status !== "rezerviran") throw new Error("Odabrani krevet nije slobodan.");
            const old = db.beds.find((b) => b.id === h.bedId);
            if (old && old.id !== bed.id) old.status = "slobodan";
            bed.status = "zauzet";
            h.departmentId = departmentId;
            h.klinikaId = klinikaId || db.departments.find((d) => d.id === departmentId)?.klinikaId || h.klinikaId;
            h.roomId = roomId;
            h.bedId = bedId;
            audit(db, session, "Premještaj", "hospitalizacija", h.id, db.departments.find((d) => d.id === departmentId)?.name ?? departmentId);
          });
        },

        requestConsult: (input) => {
          let id = "";
          commit(["hosp.doctor"], (db, session) => {
            const h = db.hospitalizations.find((x) => x.id === input.hospitalizationId);
            if (!h || h.status !== "aktivna") throw new Error("Aktivna hospitalizacija nije pronađena.");
            if (session.role === "lijecnik" && h.doctorId !== session.employeeId && session.role === "lijecnik") {
              /* vodeći liječnik ili drugi liječnik odjela smije zatražiti */
            }
            if (!input.toDoctorId || !input.toClinicId) throw new ValError(["Odaberite ambulantu i liječnika konzilijarnog pregleda."]);
            const clinic = db.clinics.find((c) => c.id === input.toClinicId);
            if (!clinic) throw new Error("Ambulanta nije pronađena.");
            id = nextId(db, "KZ");
            db.consults.unshift({
              id,
              hospitalizationId: h.id,
              patientId: h.patientId,
              departmentId: h.departmentId,
              fromDoctorId: session.employeeId,
              toDoctorId: input.toDoctorId,
              toClinicId: input.toClinicId,
              requestedAt: new Date().toISOString(),
              status: "zatražen",
              anamnesis: "",
              clinical: "",
              opinion: "",
              recommendation: "",
              therapy: "",
              diagnosisCode: "",
              diagnosisName: "",
              specialty: specialtyGenitive(clinic.name),
              writtenAt: "",
            });
            audit(db, session, "Konzilij", "hospitalizacija", h.id, clinic.name);
          });
          return id;
        },

        saveConsult: (input) => {
          commit(["hosp.doctor"], (db, session) => {
            const c = db.consults.find((x) => x.id === input.id);
            if (!c || c.status === "završen") throw new Error("Zahtjev za konzilijarni pregled nije otvoren.");
            if (session.role === "lijecnik" && c.toDoctorId !== session.employeeId) throw new Error("Konzilijarni pregled piše liječnik kojem je zahtjev upućen.");
            const mine = db.users.find((u) => u.id === session.userId)?.clinicIds ?? [];
            if (session.role !== "administrator" && !mine.includes(input.toClinicId)) throw new Error("Možete pisati samo iz vlastite ambulante.");
            const clinic = db.clinics.find((x) => x.id === input.toClinicId);
            if (!clinic) throw new Error("Ambulanta nije pronađena.");
            const msgs: string[] = [];
            if (!input.anamnesis.trim() && !input.clinical.trim()) msgs.push("Unesite anamnezu ili status i klinički pregled.");
            if (msgs.length) throw new ValError(msgs);
            Object.assign(c, {
              toClinicId: input.toClinicId,
              anamnesis: input.anamnesis.trim(),
              clinical: input.clinical.trim(),
              opinion: input.opinion.trim(),
              recommendation: input.recommendation.trim(),
              therapy: input.therapy.trim(),
              diagnosisCode: input.diagnosisCode,
              diagnosisName: input.diagnosisName,
              specialty: specialtyGenitive(clinic.name),
              status: "završen",
              writtenAt: new Date().toISOString(),
            });
            audit(db, session, "Konzilijarni pregled", "hospitalizacija", c.hospitalizationId, `Konzilijarni pregled ${c.specialty}`);
          });
        },

        saveVital: (input) => {
          let id = input.id ?? "";
          commit(["hosp.nurse", "hosp.doctor"], (db, session) => {
            const h = db.hospitalizations.find((x) => x.id === input.hospitalizationId);
            if (!h) throw new Error("Hospitalizacija nije pronađena.");
            const msgs: string[] = [];
            if (!input.at) msgs.push("Datum i vrijeme su obavezni.");
            const temp = Number(input.temperature.replace(",", "."));
            if (!Number.isFinite(temp) || temp < 30 || temp > 43) msgs.push("Temperatura mora biti između 30 i 43.");
            if (msgs.length) throw new ValError(msgs);
            if (input.id) {
              const v = db.vitals.find((x) => x.id === input.id);
              if (!v) throw new Error("Unos nije pronađen.");
              const age = Date.now() - new Date(v.at).getTime();
              const own = v.employeeId === session.employeeId;
              if (session.role !== "administrator" && !own && age > 24 * 3600 * 1000) {
                throw new Error("Unos je zaključan. Moguće je uređivati vlastite unose unutar 24 sata.");
              }
              Object.assign(v, {
                at: new Date(input.at).toISOString(),
                temperature: input.temperature.replace(",", "."),
                systolic: input.systolic.trim(),
                diastolic: input.diastolic.trim(),
                pulse: input.pulse.trim(),
                respiration: input.respiration.trim(),
                spo2: input.spo2.trim(),
                note: input.note.trim(),
              });
              id = v.id;
            } else {
              id = nextId(db, "VS");
              db.vitals.push({
                id,
                hospitalizationId: h.id,
                patientId: h.patientId,
                at: new Date(input.at).toISOString(),
                temperature: input.temperature.replace(",", "."),
                systolic: input.systolic.trim(),
                diastolic: input.diastolic.trim(),
                pulse: input.pulse.trim(),
                respiration: input.respiration.trim(),
                spo2: input.spo2.trim(),
                note: input.note.trim(),
                employeeId: session.employeeId,
              });
            }
            audit(db, session, input.id ? "Izmjena" : "Vitalni znakovi", "vitalni", id, input.temperature);
          });
          return id;
        },

        deleteVital: (id) => {
          commit(["hosp.nurse", "hosp.doctor"], (db, session) => {
            const v = db.vitals.find((x) => x.id === id);
            if (!v) throw new Error("Unos nije pronađen.");
            const age = Date.now() - new Date(v.at).getTime();
            if (session.role !== "administrator" && (v.employeeId !== session.employeeId || age > 24 * 3600 * 1000)) {
              throw new Error("Brisanje ovog unosa nije dopušteno.");
            }
            db.vitals = db.vitals.filter((x) => x.id !== id);
            audit(db, session, "Brisanje", "vitalni", id, v.temperature);
          });
        },

        saveTherapy: (input) => {
          let id = input.id ?? "";
          commit(["hosp.doctor", "clinic.exam"], (db, session) => {
            const msgs: string[] = [];
            if (!input.patientId) msgs.push("Pacijent je obavezan.");
            requireText(msgs, input.drugName, "Lijek");
            requireText(msgs, input.dose, "Doza");
            requireText(msgs, input.frequency, "Učestalost");
            if (!input.startDate) msgs.push("Datum početka je obavezan.");
            if (msgs.length) throw new ValError(msgs);
            if (input.id) {
              const t = db.therapies.find((x) => x.id === input.id);
              if (!t) throw new Error("Terapija nije pronađena.");
              Object.assign(t, {
                atcCode: input.atcCode,
                drugName: input.drugName.trim(),
                dose: input.dose.trim(),
                route: input.route.trim() || "per os",
                frequency: input.frequency.trim(),
                times: input.times.trim(),
                startDate: input.startDate,
                endDate: input.endDate,
                note: input.note.trim(),
                hospitalizationId: input.hospitalizationId,
                examinationId: input.examinationId,
              });
              id = t.id;
            } else {
              id = nextId(db, "TH");
              db.therapies.unshift({
                id,
                patientId: input.patientId,
                hospitalizationId: input.hospitalizationId,
                examinationId: input.examinationId,
                atcCode: input.atcCode,
                drugName: input.drugName.trim(),
                dose: input.dose.trim(),
                route: input.route.trim() || "per os",
                frequency: input.frequency.trim(),
                times: input.times.trim(),
                startDate: input.startDate,
                endDate: input.endDate,
                doctorId: input.doctorId || session.employeeId,
                status: "aktivna",
                note: input.note.trim(),
              });
            }
            audit(db, session, input.id ? "Izmjena" : "Terapija", "terapija", id, input.drugName.trim());
          });
          return id;
        },

        setTherapyStatus: (id, status) => {
          commit(["hosp.doctor", "clinic.exam"], (db, session) => {
            const t = db.therapies.find((x) => x.id === id);
            if (!t) throw new Error("Terapija nije pronađena.");
            t.status = status;
            if (status !== "aktivna" && !t.endDate) t.endDate = new Date().toISOString().slice(0, 10);
            audit(db, session, "Status", "terapija", id, status);
          });
        },

        administerTherapy: (input) => {
          let id = "";
          commit(["hosp.nurse"], (db, session) => {
            const t = db.therapies.find((x) => x.id === input.therapyId);
            if (!t) throw new Error("Terapija nije pronađena.");
            if (t.status !== "aktivna") throw new Error("Terapija nije aktivna.");
            id = nextId(db, "TA");
            db.therapyAdmins.unshift({
              id,
              therapyId: t.id,
              patientId: t.patientId,
              at: input.at ? new Date(input.at).toISOString() : new Date().toISOString(),
              employeeId: session.employeeId,
              note: input.note.trim(),
              given: input.given,
            });
            audit(db, session, "Primjena", "terapija", t.id, input.given ? "Dano" : "Nije dano");
          });
          return id;
        },

        saveDaily: (input) => {
          let id = input.id ?? "";
          commit(["hosp.doctor"], (db, session) => {
            const h = db.hospitalizations.find((x) => x.id === input.hospitalizationId);
            if (!h) throw new Error("Hospitalizacija nije pronađena.");
            const msgs: string[] = [];
            if (!input.date) msgs.push("Datum je obavezan.");
            if (!input.subjective.trim() && !input.objective.trim() && !input.course.trim()) msgs.push("Unesite barem subjektivni ili objektivni nalaz.");
            if (msgs.length) throw new ValError(msgs);
            if (input.id) {
              const d = db.dailyReports.find((x) => x.id === input.id);
              if (!d) throw new Error("Izvješće nije pronađeno.");
              Object.assign(d, {
                date: input.date,
                subjective: input.subjective.trim(),
                objective: input.objective.trim(),
                course: input.course.trim(),
                plan: input.plan.trim(),
                note: input.note.trim(),
              });
              id = d.id;
            } else {
              id = nextId(db, "DR");
              db.dailyReports.unshift({
                id,
                hospitalizationId: h.id,
                patientId: h.patientId,
                date: input.date,
                subjective: input.subjective.trim(),
                objective: input.objective.trim(),
                course: input.course.trim(),
                plan: input.plan.trim(),
                note: input.note.trim(),
                doctorId: session.employeeId,
              });
            }
            audit(db, session, "Dnevno izvješće", "izvješće", id, input.date);
          });
          return id;
        },

        saveDischarge: (input) => {
          let id = input.id ?? "";
          commit(["hosp.doctor"], (db, session) => {
            const h = db.hospitalizations.find((x) => x.id === input.hospitalizationId);
            if (!h) throw new Error("Hospitalizacija nije pronađena.");
            const msgs: string[] = [];
            requireText(msgs, input.reason, "Razlog prijema");
            requireText(msgs, input.course, "Tijek hospitalizacije");
            requireText(msgs, input.condition, "Stanje pri otpustu");
            requireText(msgs, input.recommendations, "Preporuke");
            if (msgs.length) throw new ValError(msgs);
            const now = new Date().toISOString();
            if (input.id) {
              const d = db.discharges.find((x) => x.id === input.id);
              if (!d) throw new Error("Otpusno pismo nije pronađeno.");
              if (d.confirmed) throw new Error("Potvrđeno otpusno pismo je zaključano.");
              Object.assign(d, {
                reason: input.reason.trim(),
                anamnesis: input.anamnesis.trim(),
                admissionFinding: input.admissionFinding.trim(),
                course: input.course.trim(),
                diagnostics: input.diagnostics.trim(),
                labSummary: input.labSummary.trim(),
                diagnosesText: input.diagnosesText.trim(),
                therapyText: input.therapyText.trim(),
                condition: input.condition.trim(),
                recommendations: input.recommendations.trim(),
              });
              id = d.id;
            } else {
              id = nextId(db, "DC");
              db.discharges.unshift({
                id,
                hospitalizationId: h.id,
                patientId: h.patientId,
                reason: input.reason.trim(),
                anamnesis: input.anamnesis.trim(),
                admissionFinding: input.admissionFinding.trim(),
                course: input.course.trim(),
                diagnostics: input.diagnostics.trim(),
                labSummary: input.labSummary.trim(),
                diagnosesText: input.diagnosesText.trim(),
                therapyText: input.therapyText.trim(),
                condition: input.condition.trim(),
                recommendations: input.recommendations.trim(),
                confirmed: false,
                at: now,
                doctorId: session.employeeId,
              });
              h.dischargeId = id;
            }
            audit(db, session, "Otpusno pismo", "otpust", id, h.id);
          });
          return id;
        },

        confirmDischarge: (hospitalizationId) => {
          commit(["hosp.doctor"], (db, session) => {
            const h = db.hospitalizations.find((x) => x.id === hospitalizationId);
            if (!h || h.status !== "aktivna") throw new Error("Aktivna hospitalizacija nije pronađena.");
            if (!h.referralId) throw new Error("Otpust nije moguć dok se ne upiše REF uputnice za ovu hospitalizaciju.");
            const d = db.discharges.find((x) => x.hospitalizationId === h.id);
            if (!d) throw new Error("Prvo spremite otpusno pismo.");
            d.confirmed = true;
            h.status = "otpušten";
            h.dischargedAt = new Date().toISOString();
            h.dischargeId = d.id;
            const bed = db.beds.find((b) => b.id === h.bedId);
            if (bed) bed.status = "slobodan";
            for (const t of db.therapies) {
              if (t.hospitalizationId === h.id && t.status === "aktivna") {
                t.status = "završena";
                if (!t.endDate) t.endDate = h.dischargedAt.slice(0, 10);
              }
            }
            const dx = db.diagnoses.find((x) => x.hospitalizationId === h.id && x.type === "prijemna");
            if (dx && !db.diagnoses.some((x) => x.hospitalizationId === h.id && x.type === "otpusna")) {
              db.diagnoses.push({ ...dx, id: nextId(db, "DG"), type: "otpusna", at: h.dischargedAt, doctorId: session.employeeId });
            }
            audit(db, session, "Otpust", "hospitalizacija", h.id, "Krevet oslobođen, dokumentacija ostaje u kartonu.");
          });
        },

        linkHospitalReferral: (hospitalizationId, input) => {
          const brought = asBrought(input);
          commit(["hosp.admit", "hosp.doctor", "clinic.work", "patient.write"], (db, session) => {
            const h = db.hospitalizations.find((x) => x.id === hospitalizationId);
            if (!h) throw new Error("Hospitalizacija nije pronađena.");
            if (h.status !== "aktivna") throw new Error("Uputnica se veže samo na aktivnu hospitalizaciju.");
            const ref = takeOrCreateReferral(db, session, brought, h.patientId, "hospitalizacija", {
              toDepartmentId: h.departmentId,
              toDoctorId: h.doctorId,
              fromDoctorId: h.doctorId,
            }, h.referralId || "");
            h.referralId = ref.id;
            h.referralLater = false;
            h.noReferral = false;
            audit(db, session, "Uputnica", "hospitalizacija", h.id, ref.refNo || ref.id);
          });
        },

        linkVisitReferral: (visitId, input) => {
          const brought = asBrought(input);
          commit(["clinic.work", "patient.write"], (db, session) => {
            const v = db.visits.find((x) => x.id === visitId);
            if (!v) throw new Error("Posjet nije pronađen.");
            if (v.noReferral && !v.referralLater) throw new Error("Posjet je označen kao dolazak bez uputnice.");
            if (v.referralId && !v.referralLater) throw new Error("Uputnica je već upisana za ovaj pregled.");
            const ref = takeOrCreateReferral(db, session, brought, v.patientId, "ambulanta", {
              toClinicId: v.clinicId,
              toDoctorId: v.doctorId,
              fromClinicId: v.clinicId,
              fromDoctorId: v.doctorId,
            }, v.referralId || "");
            v.referralId = ref.id;
            v.referralLater = false;
            v.noReferral = false;
            audit(db, session, "Uputnica", "posjet", v.id, ref.refNo || ref.id);
          });
        },

        saveTemplate: (input) => {
          let id = input.id ?? "";
          commit(["templates"], (db, session) => {
            const msgs: string[] = [];
            requireText(msgs, input.name, "Naziv predloška");
            requireText(msgs, input.body, "Sadržaj predloška");
            if (msgs.length) throw new ValError(msgs);
            if (input.id) {
              const t = db.templates.find((x) => x.id === input.id);
              if (!t) throw new Error("Predložak nije pronađen.");
              if (t.ownerId !== session.employeeId && session.role !== "administrator") throw new Error("Možete uređivati samo vlastite predloške.");
              Object.assign(t, { name: input.name.trim(), category: input.category.trim() || "Općenito", body: input.body, shared: input.shared });
              id = t.id;
            } else {
              id = nextId(db, "TP");
              db.templates.unshift({ id, name: input.name.trim(), category: input.category.trim() || "Općenito", body: input.body, ownerId: session.employeeId, shared: input.shared });
            }
            audit(db, session, input.id ? "Izmjena" : "Predložak", "predložak", id, input.name.trim());
          });
          return id;
        },

        deleteTemplate: (id) => {
          commit(["templates"], (db, session) => {
            const t = db.templates.find((x) => x.id === id);
            if (!t) throw new Error("Predložak nije pronađen.");
            if (t.ownerId !== session.employeeId && session.role !== "administrator") throw new Error("Možete brisati samo vlastite predloške.");
            db.templates = db.templates.filter((x) => x.id !== id);
            audit(db, session, "Brisanje", "predložak", id, t.name);
          });
        },

        exportBackup: () => {
          let json = "";
          commit(["admin.backup"], (db, session) => {
            audit(db, session, "Sigurnosna kopija", "sustav", "backup", "Izvoz baze.");
            json = JSON.stringify(db);
          });
          return json;
        },

        restoreBackup: (raw) => {
          const session = get().session;
          if (!session || !canAny(session.role, ["admin.backup"])) throw new Error("Nemate ovlasti za ovu radnju.");
          let parsed: unknown = raw;
          if (typeof raw === "string") {
            try {
              parsed = JSON.parse(raw);
            } catch {
              throw new ValError(["Datoteka nije valjani JSON."]);
            }
          }
          if (!isDb(parsed)) throw new ValError(["Datoteka nije valjana sigurnosna kopija CIBIS."]);
          const db = structuredClone(parsed);
          if (!db.users.some((u) => u.id === session.userId && u.active)) {
            throw new Error("Kopija ne sadrži vaš aktivni račun. Vraćanje je odbijeno da ne ostanete zaključani.");
          }
          audit(db, session, "Vraćanje", "sustav", "restore", "Vraćena sigurnosna kopija.");
          set({ db });
        },

        resetDemo: () => {
          const session = get().session;
          if (!session || !canAny(session.role, ["admin.settings"])) throw new Error("Nemate ovlasti za ovu radnju.");
          const db = buildSeed();
          const still = db.users.find((u) => u.username === session.username);
          audit(db, session, "Reset", "sustav", "demo", "Vraćeni početni podaci.");
          if (still) set({ db, session: sessionOf(db, still.id) });
          else set({ db, session: null });
        },
      };
    },
    {
      name: "bis98-db",
      version: 1,
      partialize: (s) => {
        const packed = packMkb(s.db.mkb);
        const packedAtc = packAtc(s.db.atc);
        const db = {
          ...s.db,
          mkb: packed.upserts,
          atc: packedAtc.upserts,
          settings: {
            ...s.db.settings,
            ...(mkbBase ? { mkbRev: 1 as const, mkbDeleted: packed.deleted ?? [] } : {}),
            ...(atcBase ? { atcRev: 1 as const, atcDeleted: packedAtc.deleted } : {}),
          },
        };
        if (!mkbBase && s.db.mkb.length > 3000) db.mkb = [];
        if (!atcBase && s.db.atc.length > 2000) db.atc = [];
        return { db } as unknown as BisState;
      },
      merge: (persisted, current) => {
        const p = persisted as Partial<BisState> | undefined;
        const db = p && isDb(p.db) ? normalizeDb(p.db) : current.db;
        return { ...current, db };
      },
    },
  ),
);

export function useDb() {
  return useBis((s) => s.db);
}

export function useSession() {
  return useBis((s) => s.session);
}

let catalogsStarted = false;

export function installEmbeddedMkb() {
  if (catalogsStarted) return;
  catalogsStarted = true;
  void Promise.allSettled([fetchMkbCatalog(), fetchAtcCatalog()]).then((res) => {
    const mkb = res[0].status === "fulfilled" ? res[0].value : null;
    const atc = res[1].status === "fulfilled" ? res[1].value : null;
    if (!mkb && !atc) {
      catalogsStarted = false;
      return;
    }
    if (mkb) {
      mkbBase = new Map(mkb.map((m) => [m.code.toUpperCase(), { code: m.code.toUpperCase(), name: m.name, category: m.category }]));
    }
    if (atc) {
      atcBase = new Map(atc.map((a) => [atcKey(a), { ...a, id: atcKey(a), code: a.code.toUpperCase() }]));
    }
    useBis.setState((s) => {
      const db = structuredClone(s.db);
      applyMkb(db);
      applyAtc(db);
      return { db };
    });
  });
}
