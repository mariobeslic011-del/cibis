import {
  bedName,
  clinicName,
  deptName,
  empName,
  fmtDate,
  fmtDateTime,
  patById,
  patName,
  rangeFlag,
  roomName,
} from "./helpers";
import type { DB } from "./types";

export type PrintDoc = {
  title: string;
  subtitle: string;
  meta: { label: string; value: string }[];
  blocks: { title: string; text: string }[];
  tables: { title: string; headers: string[]; rows: string[][] }[];
  signer?: string;
};

function head(db: DB, title: string, subtitle: string): Pick<PrintDoc, "title" | "subtitle"> {
  return { title, subtitle: `${db.settings.hospitalName} — ${subtitle}` };
}

export function emptyDoc(title: string): PrintDoc {
  return { title, subtitle: "", meta: [], blocks: [], tables: [] };
}

export function buildPrint(db: DB, kind: string, id: string): PrintDoc {
  if (kind === "exam") return examDoc(db, id);
  if (kind === "referral") return refDoc(db, id);
  if (kind === "lab") return labDoc(db, id);
  if (kind === "discharge") return disDoc(db, id);
  if (kind === "daily") return dailyDoc(db, id);
  if (kind === "vitals") return vitalDoc(db, id);
  if (kind === "patient") return patientDoc(db, id);
  if (kind === "mkb") return mkbDoc(db);
  return emptyDoc("Ispis");
}

function patientDoc(db: DB, id: string): PrintDoc {
  const p = patById(db, id);
  if (!p) return emptyDoc("Karton");
  const dx = db.diagnoses.filter((d) => d.patientId === id);
  return {
    ...head(db, `Karton ${p.lastName} ${p.firstName}`, p.id),
    meta: [
      { label: "JMBG", value: p.jmbg },
      { label: "Rođenje", value: `${fmtDate(p.birthDate)} ${p.birthPlace}` },
      { label: "Spol", value: p.sex },
      { label: "Adresa", value: `${p.street} ${p.houseNo}, ${p.postal} ${p.city}` },
      { label: "Telefon", value: p.phone },
      { label: "Osiguranje", value: `${p.insurance} ${p.insuranceNo}` },
    ],
    blocks: [{ title: "Napomene", text: p.notes }],
    tables: [
      {
        title: "Dijagnoze",
        headers: ["Šifra", "Naziv", "Vrsta", "Datum"],
        rows: dx.map((d) => [d.mkbCode, d.name, d.type, fmtDateTime(d.at)]),
      },
      {
        title: "Terapije",
        headers: ["Lijek", "Doza", "Put", "Učestalost", "Status"],
        rows: db.therapies.filter((t) => t.patientId === id).map((t) => [t.drugName, t.dose, t.route, t.frequency, t.status]),
      },
    ],
    signer: "",
  };
}

export function patientPrint(
  db: DB,
  id: string,
  flags: { dx?: boolean; th?: boolean; hosp?: boolean; lab?: boolean; ref?: boolean; vit?: boolean },
): PrintDoc {
  const base = patientDoc(db, id);
  const tables = [];
  if (flags.dx !== false) tables.push(...base.tables.filter((t) => t.title === "Dijagnoze"));
  if (flags.th !== false) tables.push(...base.tables.filter((t) => t.title === "Terapije"));
  if (flags.hosp) {
    tables.push({
      title: "Hospitalizacije",
      headers: ["Prijem", "Odjel", "Dijagnoza", "Status"],
      rows: db.hospitalizations.filter((h) => h.patientId === id).map((h) => [fmtDateTime(h.admittedAt), deptName(db, h.departmentId), `${h.diagnosisCode} ${h.diagnosisName}`, h.status]),
    });
  }
  if (flags.lab) {
    tables.push({
      title: "Laboratorij",
      headers: ["Broj", "Datum", "Status"],
      rows: db.labRequests.filter((r) => r.patientId === id).map((r) => [r.id, fmtDateTime(r.at), r.status]),
    });
  }
  if (flags.ref) {
    tables.push({
      title: "Uputnice",
      headers: ["REF", "Datum", "Vrsta", "Status", "Razlog"],
      rows: db.referrals.filter((r) => r.patientId === id).map((r) => [r.refNo || r.id, fmtDateTime(r.issuedAt), r.kind || "ambulanta", r.status, r.reason]),
    });
  }
  if (flags.vit) {
    tables.push({
      title: "Vitalni znakovi",
      headers: ["Vrijeme", "Temp.", "Tlak", "Puls"],
      rows: db.vitals.filter((v) => v.patientId === id).map((v) => [fmtDateTime(v.at), v.temperature, `${v.systolic}/${v.diastolic}`, v.pulse]),
    });
  }
  return { ...base, tables };
}

function examDoc(db: DB, id: string): PrintDoc {
  const e = db.examinations.find((x) => x.id === id);
  if (!e) return emptyDoc("Nalaz");
  const p = patById(db, e.patientId);
  const dx = db.diagnoses.filter((d) => d.examinationId === id);
  return {
    ...head(db, `Ambulantni nalaz ${e.number}`, patName(db, e.patientId)),
    meta: [
      { label: "Pacijent", value: p ? `${p.lastName} ${p.firstName}, JMBG ${p.jmbg}` : "—" },
      { label: "Datum", value: fmtDateTime(e.at) },
      { label: "Ambulanta", value: clinicName(db, e.clinicId) },
    ],
    blocks: [
      { title: "Sadašnja bolest", text: e.presentIllness },
      { title: "Ranije bolesti", text: e.pastIllness },
      { title: "Alergije", text: e.allergies },
      { title: "Obiteljska anamneza", text: e.familyHistory },
      { title: "Klinički nalaz", text: e.clinicalFinding },
      { title: "Napomene", text: e.clinicalNotes },
      { title: "Terapija", text: e.therapyText },
      { title: "Preporuka", text: e.recommendation },
    ],
    tables: [
      {
        title: "Dijagnoze",
        headers: ["MKB", "Naziv", "Vrsta"],
        rows: dx.map((d) => [d.mkbCode, d.name, d.type]),
      },
    ],
    signer: empName(db, e.doctorId),
  };
}

function refDoc(db: DB, id: string): PrintDoc {
  const r = db.referrals.find((x) => x.id === id);
  if (!r) return emptyDoc("Uputnica");
  const p = patById(db, r.patientId);
  return {
    ...head(db, `Uputnica ${r.id}`, patName(db, r.patientId)),
    meta: [
      { label: "Pacijent", value: p ? `${p.lastName} ${p.firstName}, ${fmtDate(p.birthDate)}, JMBG ${p.jmbg}` : "—" },
      { label: "Izdana", value: fmtDateTime(r.issuedAt) },
      { label: "Upućuje", value: empName(db, r.fromDoctorId) },
      { label: "Iz ambulante", value: clinicName(db, r.fromClinicId) },
      { label: "Prema odjelu", value: deptName(db, r.toDepartmentId) },
      { label: "Liječniku", value: r.toDoctorId ? empName(db, r.toDoctorId) : "—" },
      { label: "Dijagnoza", value: `${r.diagnosisCode} ${r.diagnosisName}` },
      { label: "Status", value: r.status },
    ],
    blocks: [
      { title: "Razlog upućivanja", text: r.reason },
      { title: "Napomena", text: r.note },
    ],
    tables: [],
    signer: empName(db, r.fromDoctorId),
  };
}

function labDoc(db: DB, id: string): PrintDoc {
  const r = db.labRequests.find((x) => x.id === id);
  if (!r) return emptyDoc("Laboratorij");
  const p = patById(db, r.patientId);
  const rows = r.paramIds.map((pid) => {
    const param = db.labParams.find((x) => x.id === pid);
    const res = db.labResults.find((x) => x.requestId === id && x.paramId === pid);
    return [
      param?.name ?? pid,
      res?.value ?? "",
      param?.unit ?? "",
      param?.refRange ?? "",
      res ? rangeFlag(param?.refRange ?? "", res.value) : "",
      res?.note ?? "",
    ];
  });
  return {
    ...head(db, `Laboratorijski nalaz ${r.id}`, patName(db, r.patientId)),
    meta: [
      { label: "Pacijent", value: p ? `${p.lastName} ${p.firstName}` : "—" },
      { label: "JMBG", value: p?.jmbg ?? "" },
      { label: "Rođen", value: fmtDate(p?.birthDate) },
      { label: "Zahtjev", value: fmtDateTime(r.at) },
      { label: "Status", value: r.status },
    ],
    blocks: [{ title: "Napomena uz zahtjev", text: r.note || "—" }],
    tables: [{ title: "Rezultati", headers: ["Parametar", "Rezultat", "Jedinica", "Referentno", "Ocjena", "Napomena"], rows }],
    signer: empName(db, r.acceptedBy || r.doctorId),
  };
}

function disDoc(db: DB, id: string): PrintDoc {
  const d = db.discharges.find((x) => x.id === id || x.hospitalizationId === id);
  if (!d) return emptyDoc("Otpusno pismo");
  const h = db.hospitalizations.find((x) => x.id === d.hospitalizationId);
  return {
    ...head(db, "Otpusno pismo", patName(db, d.patientId)),
    meta: [
      { label: "Pacijent", value: patName(db, d.patientId) },
      { label: "Odjel", value: h ? deptName(db, h.departmentId) : "—" },
      { label: "Soba / krevet", value: h ? `${roomName(db, h.roomId)} / ${bedName(db, h.bedId)}` : "—" },
      { label: "Prijem", value: h ? fmtDateTime(h.admittedAt) : "—" },
      { label: "Otpust", value: h?.dischargedAt ? fmtDateTime(h.dischargedAt) : "nije potvrđen" },
    ],
    blocks: [
      { title: "Razlog prijema", text: d.reason },
      { title: "Anamneza", text: d.anamnesis },
      { title: "Nalaz pri prijemu", text: d.admissionFinding },
      { title: "Tijek hospitalizacije", text: d.course },
      { title: "Dijagnostika", text: d.diagnostics },
      { title: "Laboratorij", text: d.labSummary },
      { title: "Dijagnoze", text: d.diagnosesText },
      { title: "Terapija", text: d.therapyText },
      { title: "Stanje pri otpustu", text: d.condition },
      { title: "Preporuke", text: d.recommendations },
    ],
    tables: [],
    signer: empName(db, d.doctorId),
  };
}

function dailyDoc(db: DB, id: string): PrintDoc {
  const d = db.dailyReports.find((x) => x.id === id);
  if (!d) return emptyDoc("Dnevno izvješće");
  return {
    ...head(db, "Dnevno izvješće", patName(db, d.patientId)),
    meta: [
      { label: "Pacijent", value: patName(db, d.patientId) },
      { label: "Datum", value: fmtDate(d.date) },
    ],
    blocks: [
      { title: "Subjektivno", text: d.subjective },
      { title: "Objektivno", text: d.objective },
      { title: "Tijek", text: d.course },
      { title: "Plan", text: d.plan },
      { title: "Napomena", text: d.note },
    ],
    tables: [],
    signer: empName(db, d.doctorId),
  };
}

function vitalDoc(db: DB, hospId: string): PrintDoc {
  const h = db.hospitalizations.find((x) => x.id === hospId);
  const rows = db.vitals
    .filter((v) => v.hospitalizationId === hospId)
    .sort((a, b) => a.at.localeCompare(b.at))
    .map((v) => [fmtDateTime(v.at), v.temperature, `${v.systolic}/${v.diastolic}`, v.pulse, v.respiration, v.spo2, v.note, empName(db, v.employeeId)]);
  return {
    ...head(db, "Temperaturna lista", h ? patName(db, h.patientId) : ""),
    meta: h
      ? [
          { label: "Odjel", value: deptName(db, h.departmentId) },
          { label: "Soba / krevet", value: `${roomName(db, h.roomId)} / ${bedName(db, h.bedId)}` },
          { label: "Prijem", value: fmtDateTime(h.admittedAt) },
        ]
      : [],
    blocks: [],
    tables: [{ title: "Vitalni znakovi", headers: ["Vrijeme", "Temp.", "Tlak", "Puls", "Disanje", "SpO2", "Napomena", "Zaposlenik"], rows }],
  };
}

function mkbDoc(db: DB): PrintDoc {
  const sample = db.mkb.slice(0, 40);
  return {
    ...head(db, "Šifrarnik MKB-10", `${db.mkb.length} šifri`),
    meta: [],
    blocks: [{ title: "Napomena", text: `Šifrarnik ima ${db.mkb.length} šifri. Na papir staje samo isječak; cijeli popis pretražuje se u programu.` }],
    tables: [{ title: "Isječak", headers: ["Šifra", "Naziv", "Kategorija"], rows: sample.map((m) => [m.code, m.name, m.category]) }],
  };
}
