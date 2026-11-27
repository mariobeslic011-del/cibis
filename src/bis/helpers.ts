import type { DB, Patient, Sex } from "./types";

export class ValError extends Error {
  messages: string[];
  constructor(messages: string[]) {
    super(messages[0] ?? "Podaci nisu ispravni.");
    this.name = "ValError";
    this.messages = messages;
  }
}

export function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function todayISO(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function nowTime(d = new Date()) {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function isoAt(dayOffset: number, hh: number, mm: number) {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hh, mm, 0, 0);
  return d.toISOString();
}

export function fmtDate(iso?: string) {
  if (!iso) return "";
  const s = iso.slice(0, 10);
  const [y, m, d] = s.split("-");
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

export function fmtDateTime(iso?: string) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return fmtDate(iso);
  return `${fmtDate(iso)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function ageOf(birth: string) {
  if (!birth) return "";
  const b = new Date(birth + "T12:00:00");
  if (Number.isNaN(b.getTime())) return "";
  const n = new Date();
  let a = n.getFullYear() - b.getFullYear();
  const m = n.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && n.getDate() < b.getDate())) a--;
  return String(Math.max(0, a));
}

export function jmbgOk(jmbg: string) {
  if (!/^\d{13}$/.test(jmbg)) return false;
  const a = jmbg.split("").map(Number);
  const s =
    7 * (a[0]! + a[6]!) +
    6 * (a[1]! + a[7]!) +
    5 * (a[2]! + a[8]!) +
    4 * (a[3]! + a[9]!) +
    3 * (a[4]! + a[10]!) +
    2 * (a[5]! + a[11]!);
  let k = 11 - (s % 11);
  if (k === 11) k = 0;
  if (k === 10) return false;
  return k === a[12];
}

export function makeJmbg(date: string, female: boolean, region = "410", serialBase = 100) {
  const [y, m, d] = date.split("-");
  if (!y || !m || !d) throw new Error("datum");
  const yyy = y.slice(1);
  for (let i = 0; i < 400; i++) {
    const serial = serialBase + i + (female ? 500 : 0);
    const base = `${d}${m}${yyy}${region}${String(serial).padStart(3, "0")}`;
    const a = base.split("").map(Number);
    const s =
      7 * (a[0]! + a[6]!) +
      6 * (a[1]! + a[7]!) +
      5 * (a[2]! + a[8]!) +
      4 * (a[3]! + a[9]!) +
      3 * (a[4]! + a[10]!) +
      2 * (a[5]! + a[11]!);
    let k = 11 - (s % 11);
    if (k === 11) k = 0;
    if (k === 10) continue;
    return base + String(k);
  }
  throw new Error("JMBG");
}

export function sexFromJmbg(jmbg: string): Sex | "" {
  if (!jmbgOk(jmbg)) return "";
  return Number(jmbg.slice(9, 12)) >= 500 ? "Ž" : "M";
}

export function empName(db: DB, id?: string) {
  const e = db.employees.find((x) => x.id === id);
  if (!e) return "—";
  return `${e.title ? e.title + " " : ""}${e.lastName} ${e.firstName}`.replace(/\s+/g, " ").trim();
}

export function patName(db: DB, id?: string) {
  const p = db.patients.find((x) => x.id === id);
  if (!p) return "—";
  return `${p.lastName} ${p.firstName}`;
}

export function patById(db: DB, id?: string) {
  return db.patients.find((x) => x.id === id);
}

export function deptName(db: DB, id?: string) {
  return db.departments.find((d) => d.id === id)?.name ?? "—";
}

export function clinicName(db: DB, id?: string) {
  return db.clinics.find((d) => d.id === id)?.name ?? "—";
}

export function roomName(db: DB, id?: string) {
  return db.rooms.find((d) => d.id === id)?.code ?? "—";
}

export function bedName(db: DB, id?: string) {
  return db.beds.find((d) => d.id === id)?.code ?? "—";
}

export function activeHosp(db: DB, patientId: string) {
  return db.hospitalizations.find((h) => h.patientId === patientId && h.status === "aktivna");
}

export function rangeFlag(ref: string, value: string) {
  const n = Number(value.replace(",", "."));
  if (!Number.isFinite(n)) return "";
  const m = ref.replace(/,/g, ".").match(/(-?\d+(?:\.\d+)?)\s*[-–]\s*(-?\d+(?:\.\d+)?)/);
  if (!m) return "";
  const a = Number(m[1]);
  const b = Number(m[2]);
  if (n < a || n > b) return "izvan raspona";
  return "u rasponu";
}

export function requireText(messages: string[], value: string, label: string) {
  if (!value.trim()) messages.push(`${label} je obavezno.`);
}

export function patientLabel(p: Patient) {
  return `${p.lastName} ${p.firstName} (${p.id})`;
}

export function nextId(db: DB, prefix: string) {
  const n = db.seq[prefix] ?? 1;
  db.seq[prefix] = n + 1;
  return `${prefix}${String(n).padStart(4, "0")}`;
}

export const INSURERS = [
  "ZZO Kantona 10",
  "ZZO Zapadnohercegovačkog kantona",
  "ZZO Hercegovačko-neretvanskog kantona",
  "ZZO HNŽ",
  "ZZO Kantona Sarajevo",
  "ZZO Tuzlanskog kantona",
  "ZZO Zeničko-dobojskog kantona",
  "ZZO Unsko-sanskog kantona",
  "ZZO Srednjobosanskog kantona",
  "ZZO Bosansko-podrinjskog kantona",
  "ZZO Posavskog kantona",
  "ZZO FBiH",
  "Fond zdravstvenog osiguranja Republike Srpske",
  "ZZO Brčko distrikta BiH",
  "Neosigurano",
  "Privatno osiguranje",
  "Inozemno osiguranje",
];

export const PLACES: { city: string; postal: string }[] = [
  { city: "Livno", postal: "80101" },
  { city: "Posušje", postal: "88240" },
  { city: "Tomislavgrad", postal: "80240" },
  { city: "Kupres", postal: "80320" },
  { city: "Glamoč", postal: "80230" },
  { city: "Drvar", postal: "80260" },
  { city: "Bosansko Grahovo", postal: "80270" },
  { city: "Široki Brijeg", postal: "88220" },
  { city: "Ljubuški", postal: "88320" },
  { city: "Grude", postal: "88340" },
  { city: "Čitluk", postal: "88260" },
  { city: "Mostar", postal: "88000" },
  { city: "Čapljina", postal: "88300" },
  { city: "Stolac", postal: "88360" },
  { city: "Neum", postal: "88390" },
  { city: "Jablanica", postal: "88420" },
  { city: "Konjic", postal: "88400" },
  { city: "Bugojno", postal: "70230" },
  { city: "Travnik", postal: "72270" },
  { city: "Sarajevo", postal: "71000" },
  { city: "Banja Luka", postal: "78000" },
  { city: "Tuzla", postal: "75000" },
  { city: "Zenica", postal: "72000" },
  { city: "Bihać", postal: "77000" },
];

export function allPlaces(db: DB) {
  const map = new Map<string, { city: string; postal: string }>();
  const add = (city: string, postal: string) => {
    const c = city.trim();
    const p = postal.trim();
    if (!c || !p) return;
    map.set(c.toLowerCase(), { city: c, postal: p });
  };
  for (const p of PLACES) add(p.city, p.postal);
  for (const p of db.settings.places ?? []) add(p.city, p.postal);
  for (const p of db.patients) add(p.city, p.postal);
  return [...map.values()].sort((a, b) => a.city.localeCompare(b.city, "hr"));
}

type Who = { role: string; userId: string; employeeId: string } | null;

export function assignedClinics(db: DB, who: Who) {
  if (!who || who.role === "administrator") return null;
  return db.users.find((u) => u.id === who.userId)?.clinicIds ?? [];
}

export function assignedDepts(db: DB, who: Who) {
  if (!who || who.role === "administrator") return null;
  return db.users.find((u) => u.id === who.userId)?.departmentIds ?? [];
}

export function inScope(ids: string[] | null, id: string) {
  return ids === null || ids.includes(id);
}

export function doctorsInClinic(db: DB, clinicId: string) {
  const ids = new Set(
    db.users.filter((u) => u.active && u.role === "lijecnik" && u.clinicIds.includes(clinicId)).map((u) => u.employeeId),
  );
  for (const e of db.employees) {
    if (e.active && e.profession === "liječnik" && e.clinicIds?.includes(clinicId)) ids.add(e.id);
  }
  return db.employees.filter((e) => ids.has(e.id));
}

export function doctorsInDept(db: DB, deptId: string) {
  const ids = new Set(
    db.users.filter((u) => u.active && u.role === "lijecnik" && (u.departmentIds ?? []).includes(deptId)).map((u) => u.employeeId),
  );
  for (const e of db.employees) {
    const depts = e.departmentIds?.length ? e.departmentIds : [e.departmentId];
    if (e.active && e.profession === "liječnik" && depts.includes(deptId)) ids.add(e.id);
  }
  return db.employees.filter((e) => ids.has(e.id));
}

export function specialtyGenitive(clinicName: string) {
  const low = clinicName.toLowerCase();
  const hit = low.match(/([a-zčćžšđ]+ologija)/);
  let stem = hit ? hit[1]!.replace(/ologija$/, "olog") : "";
  if (!stem) {
    stem = low
      .replace(/ambulanta|odjel|pedijatrijsk[ae]|dječj[ae]|djecj[ae]/g, "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .pop() || "specijalist";
  }
  if (stem.endsWith("log")) return `${stem}a`;
  if (stem.endsWith("a")) return stem;
  return `${stem}a`;
}

export function freshInsuranceNo(used: Set<string>) {
  for (let i = 0; i < 300; i++) {
    const mid = String(Math.floor(Math.random() * 100)).padStart(2, "0");
    const tail = String(Math.floor(Math.random() * 1000)).padStart(3, "0");
    const n = `038-5${mid}-${tail}`;
    if (!used.has(n)) return n;
  }
  const n = `038-5${String(Date.now() % 100).padStart(2, "0")}-${String((Date.now() / 1000) % 1000).padStart(3, "0")}`;
  return used.has(n) ? `${n.slice(0, -1)}${(Date.now() % 9)}` : n;
}

export function freshProtocol(used: Set<string>, year = new Date().getFullYear()) {
  const yy = String(year).slice(-2);
  for (let i = 0; i < 400; i++) {
    const n = `${String(Math.floor(Math.random() * 10000)).padStart(4, "0")}/${yy}`;
    if (!used.has(n)) return n;
  }
  let seq = used.size + 1;
  while (used.has(`${String(seq).padStart(4, "0")}/${yy}`)) seq++;
  return `${String(seq).padStart(4, "0")}/${yy}`;
}

export function patientHit(p: { firstName: string; lastName: string; jmbg: string; birthDate: string }, q: string) {
  const s = q.trim().toLowerCase();
  if (!s) return true;
  const name = `${p.lastName} ${p.firstName}`.toLowerCase();
  const name2 = `${p.firstName} ${p.lastName}`.toLowerCase();
  const dmy = p.birthDate ? fmtDate(p.birthDate).toLowerCase() : "";
  return name.includes(s) || name2.includes(s) || p.jmbg.includes(s.replace(/\s/g, "")) || dmy.includes(s) || p.birthDate.includes(s);
}

export function labStillListed(releasedAt?: string) {
  return !releasedAt;
}

export function findReferral(db: DB, refNo: string) {
  const q = refNo.trim().toLowerCase();
  if (!q) return undefined;
  return db.referrals.find((r) => r.id.toLowerCase() === q || (r.refNo || r.id).toLowerCase() === q);
}

export function labFindingLine(db: DB, requestId: string) {
  const req = db.labRequests.find((r) => r.id === requestId);
  if (!req) return "";
  const bits = req.paramIds
    .map((pid) => {
      const param = db.labParams.find((p) => p.id === pid);
      const res = db.labResults.find((r) => r.requestId === req.id && r.paramId === pid);
      if (!res?.value.trim()) return "";
      const name = (param?.abbr || param?.name || pid).trim();
      return `${name} (${res.value.trim().replace(".", ",")})`;
    })
    .filter(Boolean);
  if (!bits.length) return "";
  return `Lab. nalaz (${fmtDate(req.at).replaceAll("/", ".")}) u prilogu: ${bits.join(", ")}`;
}

export function filled(value?: string) {
  const v = (value ?? "").trim();
  return v !== "" && v !== "—" && v !== "-" && v !== "–";
}
