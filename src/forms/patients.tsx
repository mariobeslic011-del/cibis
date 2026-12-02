import { useState } from "react";
import { ageOf, allPlaces, empName, fmtDate, fmtDateTime, INSURERS, makeJmbg, patName, rangeFlag, todayISO } from "@/bis/helpers";
import { patientPrint } from "@/bis/print";
import { useBis, useDb, useSession } from "@/bis/store";
import type { FormProps, Patient, Sex } from "@/bis/types";
import { dismiss, useWm } from "@/bis/wm";
import { Area, Btn, Check, CityBox, Cmb, DataGrid, ErrBox, Field, FormShell, GB, Radios, Tabs, Txt } from "@/ui/controls";
import { confirm, run, saved, useDirtyFlag } from "@/ui/run";
import { can } from "@/bis/perms";

function blankPatient(): Omit<Patient, "id" | "archived" | "archivedAt" | "createdAt" | "createdBy"> {
  return {
    firstName: "",
    lastName: "",
    jmbg: "",
    birthDate: "",
    sex: "M",
    birthPlace: "",
    street: "",
    houseNo: "",
    city: "",
    postal: "",
    phone: "",
    email: "",
    guardianFirst: "",
    guardianLast: "",
    guardianPhone: "",
    guardianRelation: "",
    insurance: "ZZO Kantona 10",
    insuranceNo: "",
    notes: "",
  };
}

function PatientEditor({ windowId, params, mode }: FormProps & { mode: "new" | "edit" }) {
  const db = useDb();
  const existing = mode === "edit" ? db.patients.find((p) => p.id === params.patientId) : undefined;
  const [form, setForm] = useState(() => (existing ? { ...existing } : blankPatient()));
  const [tab, setTab] = useState("osn");
  const [errors, setErrors] = useState<string[]>([]);
  const [dirty, setDirty] = useState(false);
  const [jmbgLock, setJmbgLock] = useState(mode === "edit");
  useDirtyFlag(windowId, dirty);
  function set<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm((f) => ({ ...f, [k]: v }));
    setDirty(true);
  }
  function identity(next: { birthDate?: string; sex?: Sex }) {
    setForm((f) => {
      const birthDate = next.birthDate ?? f.birthDate;
      const sex = next.sex ?? f.sex;
      let jmbg = f.jmbg;
      if (!jmbgLock && birthDate && (sex === "M" || sex === "Ž")) {
        try {
          jmbg = makeJmbg(birthDate, sex === "Ž", "41", 20 + Math.floor(Math.random() * 300));
        } catch {
          /* ostavi ručni unos */
        }
      }
      return { ...f, birthDate, sex, jmbg };
    });
    setDirty(true);
  }
  async function save(andNew: boolean) {
    await run(setErrors, async () => {
      const id = useBis.getState().savePatient({ ...form, id: mode === "edit" ? params.patientId : undefined });
      setDirty(false);
      await saved();
      if (andNew) {
        setForm(blankPatient());
        setDirty(false);
      } else {
        dismiss(windowId);
        if (mode === "new") useWm.getState().open("frmPatientCard", { patientId: id }, `Karton — ${form.lastName} ${form.firstName}`);
      }
    });
  }
  if (mode === "edit" && !existing) return <FormShell><p>Pacijent nije pronađen.</p></FormShell>;
  return (
    <form
      className="form"
      onSubmit={(e) => {
        e.preventDefault();
        void save(false);
      }}
    >
      <div className="form-scroll">
        <ErrBox errors={errors} />
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { id: "osn", label: "Osnovni podaci" },
            { id: "kon", label: "Kontakt" },
            { id: "skr", label: "Roditelj / skrbnik" },
            { id: "zdr", label: "Zdravstveni podaci" },
          ]}
        />
        <div className="tabbody">
          {tab === "osn" ? (
            <>
              <Field label="Ime"><Txt value={form.firstName} onChange={(v) => set("firstName", v)} /></Field>
              <Field label="Prezime"><Txt value={form.lastName} onChange={(v) => set("lastName", v)} /></Field>
              <Field label="JMBG">
                <span className="num">
                  <Txt value={form.jmbg} maxLength={13} onChange={(v) => { setJmbgLock(true); set("jmbg", v.replace(/\D/g, "").slice(0, 13)); }} />
                  <Btn
                    onClick={() => {
                      setJmbgLock(false);
                      identity({});
                    }}
                  >
                    Generiraj
                  </Btn>
                </span>
              </Field>
              <Field label="Datum rođenja"><Txt type="date" value={form.birthDate} onChange={(v) => identity({ birthDate: v })} /></Field>
              <Field label="Spol">
                <Radios name={"sex" + windowId} value={form.sex} onChange={(v) => identity({ sex: v as Sex })} options={[{ value: "M", label: "Muški" }, { value: "Ž", label: "Ženski" }, { value: "N", label: "Nepoznato" }]} />
              </Field>
              <Field label="Mjesto rođenja"><Txt value={form.birthPlace} onChange={(v) => set("birthPlace", v)} /></Field>
            </>
          ) : null}
          {tab === "kon" ? (
            <>
              <Field label="Ulica"><Txt value={form.street} onChange={(v) => set("street", v)} /></Field>
              <Field label="Kućni broj"><Txt value={form.houseNo} onChange={(v) => set("houseNo", v)} /></Field>
              <Field label="Grad">
                <CityBox
                  city={form.city}
                  places={allPlaces(db)}
                  onChange={(v) => set("city", v)}
                  onPick={(city, postal) => {
                    setForm((f) => ({ ...f, city, postal }));
                    setDirty(true);
                  }}
                />
              </Field>
              <Field label="Poštanski broj"><Txt value={form.postal} onChange={(v) => set("postal", v)} /></Field>
              <Field label="Telefon"><Txt value={form.phone} onChange={(v) => set("phone", v)} /></Field>
              <Field label="E-mail"><Txt value={form.email} onChange={(v) => set("email", v)} /></Field>
            </>
          ) : null}
          {tab === "skr" ? (
            <>
              <Field label="Ime"><Txt value={form.guardianFirst} onChange={(v) => set("guardianFirst", v)} /></Field>
              <Field label="Prezime"><Txt value={form.guardianLast} onChange={(v) => set("guardianLast", v)} /></Field>
              <Field label="Telefon"><Txt value={form.guardianPhone} onChange={(v) => set("guardianPhone", v)} /></Field>
              <Field label="Odnos"><Cmb value={form.guardianRelation} onChange={(v) => set("guardianRelation", v)} options={["", "majka", "otac", "skrbnik", "supružnik", "drugo"].map((v) => ({ value: v, label: v || "—" }))} /></Field>
            </>
          ) : null}
          {tab === "zdr" ? (
            <>
              <Field label="Osiguranje">
                <Cmb allowCustom value={form.insurance} onChange={(v) => set("insurance", v)} options={INSURERS.map((v) => ({ value: v, label: v }))} />
              </Field>
              <Field label="Broj osiguranika"><Txt value={form.insuranceNo} placeholder="prazno = 038-5XX-XXX" onChange={(v) => set("insuranceNo", v)} /></Field>
              <Field label="Napomene"><Area value={form.notes} onChange={(v) => set("notes", v)} /></Field>
            </>
          ) : null}
        </div>
      </div>
      <div className="cmdbar">
        <Btn type="submit" primary>Spremi</Btn>
        {mode === "new" ? <Btn onClick={() => void save(true)}>Spremi i novi</Btn> : null}
        <Btn onClick={() => { setForm(existing ? { ...existing } : blankPatient()); setDirty(false); setErrors([]); }}>Poništi</Btn>
        <Btn onClick={() => dismiss(windowId)}>Odustani</Btn>
      </div>
    </form>
  );
}

export function FrmPatientRegistration(props: FormProps) {
  return <PatientEditor {...props} mode="new" />;
}
export function FrmPatientEdit(props: FormProps) {
  return <PatientEditor {...props} mode="edit" />;
}

export function FrmPatientSearch({ windowId }: FormProps) {
  const db = useDb();
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [jmbg, setJmbg] = useState("");
  const [birth, setBirth] = useState("");
  const [applied, setApplied] = useState({ first: "", last: "", jmbg: "", birth: "" });
  const [showArch, setShowArch] = useState(false);
  const [sel, setSel] = useState<string | null>(null);
  const role = useSession()?.role;
  const admin = role === "administrator";
  const rows = db.patients.filter((p) => {
    if (!admin || !showArch) {
      if (p.archived) return false;
    }
    if (applied.first && !p.firstName.toLowerCase().includes(applied.first.toLowerCase())) return false;
    if (applied.last && !p.lastName.toLowerCase().includes(applied.last.toLowerCase())) return false;
    if (applied.jmbg && !p.jmbg.includes(applied.jmbg)) return false;
    if (applied.birth) {
      const want = applied.birth;
      const dmy = fmtDate(p.birthDate);
      if (p.birthDate !== want && !dmy.includes(want) && !p.birthDate.includes(want)) return false;
    }
    return true;
  });
  function openCard(id: string) {
    const p = db.patients.find((x) => x.id === id);
    if (!p) return;
    useWm.getState().open("frmPatientCard", { patientId: id }, `Karton — ${p.lastName} ${p.firstName}`);
  }
  return (
    <FormShell
      commands={
        <>
          <Btn disabled={!sel} onClick={() => sel && openCard(sel)}>Otvori karton</Btn>
          {role && can(role, "patient.write") ? <Btn onClick={() => useWm.getState().open("frmPatientRegistration")}>Novi pacijent</Btn> : null}
          {role && can(role, "clinic.work") ? (
            <Btn disabled={!sel} onClick={() => sel && useWm.getState().open("frmPatientAdmission", { patientId: sel })}>
              Upiši u ambulantu
            </Btn>
          ) : null}
          <Btn disabled={!sel} onClick={() => sel && useWm.getState().open("frmPrintPreview", { kind: "patient", id: sel })}>Ispis</Btn>
          {admin && sel && !db.patients.find((p) => p.id === sel)?.archived ? (
            <Btn
              onClick={() =>
                void (async () => {
                  if (!sel || !(await confirm("Arhivirati pacijenta? Nakon dva mjeseca zapis se briše."))) return;
                  try {
                    useBis.getState().archivePatient(sel);
                    await saved("Pacijent je arhiviran.");
                  } catch (e) {
                    await useWm.getState().openModal("frmError", { title: "Greška", message: e instanceof Error ? e.message : "Greška" });
                  }
                })()
              }
            >
              Arhiviraj
            </Btn>
          ) : null}
          {admin && sel && db.patients.find((p) => p.id === sel)?.archived ? (
            <Btn
              onClick={() =>
                void (async () => {
                  if (!sel) return;
                  try {
                    useBis.getState().restorePatient(sel);
                    await saved("Pacijent je vraćen iz arhive.");
                  } catch (e) {
                    await useWm.getState().openModal("frmError", { title: "Greška", message: e instanceof Error ? e.message : "Greška" });
                  }
                })()
              }
            >
              Vrati iz arhive
            </Btn>
          ) : null}
          <Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>
        </>
      }
    >
      <div className="cols">
        <Field label="Ime"><Txt value={first} onChange={setFirst} /></Field>
        <Field label="Prezime"><Txt value={last} onChange={setLast} /></Field>
        <Field label="JMBG"><Txt value={jmbg} onChange={setJmbg} /></Field>
        <Field label="Datum rođenja"><Txt type="date" value={birth} onChange={setBirth} /></Field>
      </div>
      <div className="cmdbar" style={{ border: "none", padding: "4px 0" }}>
        <Btn primary onClick={() => setApplied({ first, last, jmbg, birth })}>Pretraži</Btn>
        <Btn onClick={() => { setFirst(""); setLast(""); setJmbg(""); setBirth(""); setApplied({ first: "", last: "", jmbg: "", birth: "" }); }}>Očisti</Btn>
        {admin ? <label className="check"><input type="checkbox" checked={showArch} onChange={(e) => setShowArch(e.target.checked)} /> Prikaži arhivirane</label> : null}
      </div>
      <div className="grow">
        <DataGrid
          columns={[
            { key: "id", title: "ID pacijenta", value: (r) => r.id },
            { key: "i", title: "Ime", value: (r) => r.firstName },
            { key: "p", title: "Prezime", value: (r) => r.lastName },
            { key: "j", title: "JMBG", value: (r) => r.jmbg },
            { key: "d", title: "Datum rođenja", value: (r) => fmtDate(r.birthDate) },
            { key: "s", title: "Spol", value: (r) => r.sex },
            { key: "g", title: "Grad", value: (r) => r.city },
            { key: "t", title: "Telefon", value: (r) => r.phone },
          ]}
          rows={rows}
          selected={sel}
          onSelect={(r) => setSel(r.id)}
          onOpen={(r) => openCard(r.id)}
        />
      </div>
    </FormShell>
  );
}

export function FrmPatientCard({ windowId, params }: FormProps) {
  const db = useDb();
  const p = db.patients.find((x) => x.id === params.patientId);
  const [tab, setTab] = useState("osn");
  const [printOn, setPrintOn] = useState({ dx: true, th: true, hosp: false, lab: false, ref: false, vit: false });
  const [refPick, setRefPick] = useState<string | null>(null);
  const [refErr, setRefErr] = useState<string[]>([]);
  const [bind, setBind] = useState<null | {
    source: "visit" | "hosp";
    sourceId: string;
    refNo: string;
    issuedOn: string;
    fromDoctor: string;
    fromPlace: string;
    diagnosisCode: string;
    diagnosisName: string;
    reason: string;
    note: string;
    found: string;
  }>(null);
  const role = useSession()?.role;
  const open = useWm.getState().open;
  if (!p) return <FormShell><p>Pacijent nije pronađen.</p></FormShell>;
  const id = p.id;
  const exams = db.examinations.filter((e) => e.patientId === id);
  const visits = db.visits.filter((v) => v.patientId === id);
  const dx = db.diagnoses.filter((d) => d.patientId === id);
  const labs = db.labRequests.filter((r) => r.patientId === id);
  const th = db.therapies.filter((t) => t.patientId === id);
  const refs = db.referrals.filter((r) => r.patientId === id);
  const hosps = db.hospitalizations.filter((h) => h.patientId === id);
  const canLink = !!role && (can(role, "clinic.work") || can(role, "patient.write") || can(role, "hosp.admit") || can(role, "hosp.doctor"));
  const used = [
    ...visits.map((v) => {
      const pending = !!(v.referralLater && !v.referralId);
      const ref = v.referralId ? db.referrals.find((r) => r.id === v.referralId) : undefined;
      const exam = exams.find((e) => e.id === v.examinationId);
      return {
        id: "V-" + v.id,
        source: "visit" as const,
        sourceId: v.id,
        pending,
        datum: `${fmtDate(v.date)} ${v.time}`,
        vrsta: "Ambulantni pregled",
        mjesto: db.clinics.find((c) => c.id === v.clinicId)?.name ?? "",
        uputnica: pending ? "" : v.noReferral ? "bez uputnice" : ref?.refNo || "",
        status: pending ? "čeka se uputnica" : v.noReferral ? "bez uputnice" : ref ? "iskorištena" : v.status,
        detalj: exam ? `${exam.number} · ${exam.status}` : v.reason,
        sort: `${v.date}T${v.time || "00:00"}`,
      };
    }),
    ...hosps.map((h) => {
      const pending = !!(h.referralLater && !h.referralId);
      const ref = h.referralId ? db.referrals.find((r) => r.id === h.referralId) : undefined;
      return {
        id: "H-" + h.id,
        source: "hosp" as const,
        sourceId: h.id,
        pending,
        datum: fmtDateTime(h.admittedAt),
        vrsta: "Hospitalizacija",
        mjesto: db.departments.find((d) => d.id === h.departmentId)?.name ?? "",
        uputnica: pending ? "" : h.noReferral ? "bez uputnice" : ref?.refNo || "",
        status: pending ? "čeka se uputnica" : h.noReferral ? "bez uputnice" : ref ? "iskorištena" : h.status,
        detalj: h.diagnosisCode ? `${h.diagnosisCode} ${h.diagnosisName}` : h.reason,
        sort: h.admittedAt,
      };
    }),
  ].sort((a, b) => (a.pending === b.pending ? b.sort.localeCompare(a.sort) : a.pending ? -1 : 1));
  const pickedUsed = used.find((r) => r.id === refPick) ?? used.find((r) => r.pending) ?? null;
  const vitals = db.vitals.filter((v) => v.patientId === id);
  const daily = db.dailyReports.filter((d) => d.patientId === id);
  const discs = db.discharges.filter((d) => d.patientId === id);
  return (
    <FormShell
      commands={
        <>
          {role && can(role, "clinic.exam") ? <Btn onClick={() => open("frmMedicalExamination", { patientId: id })}>Novi pregled</Btn> : null}
          {role && can(role, "clinic.exam") ? <Btn onClick={() => open("frmReferralCreate", { patientId: id })}>Nova uputnica</Btn> : null}
          {role && can(role, "lab.order") ? <Btn onClick={() => open("frmLaboratoryRequestDetails", { patientId: id })}>Novi laboratorijski zahtjev</Btn> : null}
          {role && can(role, "hosp.admit") ? <Btn onClick={() => open("frmHospitalAdmission", { patientId: id })}>Hospitalizacija</Btn> : null}
          <Btn
            onClick={() => {
              useWm.getState().setPrint(patientPrint(db, id, printOn));
              open("frmPrintPreview", { slot: "1", kind: "patient", id });
            }}
          >
            Ispis kartona
          </Btn>
          <Btn onClick={() => useWm.getState().setStatus("Karton je osvježen.")}>Osvježi</Btn>
          <Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>
        </>
      }
    >
      <div className="idbar">
        <div><b>{p.lastName} {p.firstName}</b></div>
        <div>JMBG: {p.jmbg}</div>
        <div>Rođen: {fmtDate(p.birthDate)} ({ageOf(p.birthDate)} god.)</div>
        <div>Spol: {p.sex}</div>
        <div>Interni broj: {p.id}</div>
        {p.archived ? <div>ARHIVIRAN</div> : null}
      </div>
      <div className="cmdbar" style={{ border: "none", flexWrap: "wrap" }}>
        <span>Na ispisu kartona:</span>
        <Check label="Dijagnoze" checked={printOn.dx} onChange={(v) => setPrintOn({ ...printOn, dx: v })} />
        <Check label="Terapije" checked={printOn.th} onChange={(v) => setPrintOn({ ...printOn, th: v })} />
        <Check label="Hospitalizacije" checked={printOn.hosp} onChange={(v) => setPrintOn({ ...printOn, hosp: v })} />
        <Check label="Laboratorij" checked={printOn.lab} onChange={(v) => setPrintOn({ ...printOn, lab: v })} />
        <Check label="Uputnice" checked={printOn.ref} onChange={(v) => setPrintOn({ ...printOn, ref: v })} />
        <Check label="Vitalni znakovi" checked={printOn.vit} onChange={(v) => setPrintOn({ ...printOn, vit: v })} />
      </div>
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "osn", label: "Osnovni podaci" },
          { id: "amb", label: "Ambulantni pregledi" },
          { id: "nal", label: "Liječnički nalazi" },
          { id: "dij", label: "Dijagnoze" },
          { id: "lab", label: "Laboratorijski nalazi" },
          { id: "ter", label: "Terapije" },
          { id: "upu", label: "Uputnice" },
          { id: "hos", label: "Hospitalizacije" },
          { id: "vit", label: "Vitalni znakovi" },
          { id: "dn", label: "Dnevna izvješća" },
          { id: "otp", label: "Otpusna pisma" },
          { id: "dok", label: "Iskorištene uputnice" },
        ]}
      />
      <div className="tabbody grow">
        {tab === "osn" ? (
          <GB title="Identitet">
            <div>{p.street} {p.houseNo}, {p.postal} {p.city}</div>
            <div>Tel. {p.phone} {p.email}</div>
            <div>Rođen u: {p.birthPlace}</div>
            <div>Osiguranje: {p.insurance} {p.insuranceNo}</div>
            <div>Skrbnik: {p.guardianLast} {p.guardianFirst} {p.guardianRelation} {p.guardianPhone}</div>
            <div>Napomene: {p.notes || "—"}</div>
            <div className="cmdbar" style={{ border: "none" }}>
              {role && can(role, "patient.write") ? <Btn onClick={() => open("frmPatientEdit", { patientId: id })}>Uredi podatke</Btn> : null}
            </div>
          </GB>
        ) : null}
        {tab === "amb" ? (
          <DataGrid
            columns={[
              { key: "d", title: "Datum", value: (r) => `${fmtDate(r.date)} ${r.time}` },
              { key: "a", title: "Ambulanta", value: (r) => db.clinics.find((c) => c.id === r.clinicId)?.name ?? "" },
              { key: "l", title: "Liječnik", value: (r) => empName(db, r.doctorId) },
              { key: "r", title: "Razlog", value: (r) => r.reason },
              { key: "s", title: "Status", value: (r) => r.status },
            ]}
            rows={visits}
            onOpen={(r) => r.examinationId && open("frmMedicalReport", { examinationId: r.examinationId })}
          />
        ) : null}
        {tab === "nal" ? (
          <DataGrid
            columns={[
              { key: "n", title: "Broj", value: (r) => r.number },
              { key: "d", title: "Datum", value: (r) => fmtDateTime(r.at) },
              { key: "l", title: "Liječnik", value: (r) => empName(db, r.doctorId) },
              { key: "s", title: "Status", value: (r) => r.status },
            ]}
            rows={exams}
            onOpen={(r) => open("frmMedicalReport", { examinationId: r.id })}
          />
        ) : null}
        {tab === "dij" ? (
          <DataGrid
            columns={[
              { key: "c", title: "MKB", value: (r) => r.mkbCode },
              { key: "n", title: "Naziv", value: (r) => r.name },
              { key: "t", title: "Vrsta", value: (r) => r.type },
              { key: "d", title: "Datum", value: (r) => fmtDateTime(r.at) },
              { key: "l", title: "Liječnik", value: (r) => empName(db, r.doctorId) },
            ]}
            rows={dx}
          />
        ) : null}
        {tab === "lab" ? (
          <DataGrid
            columns={[
              { key: "i", title: "Broj", value: (r) => r.id },
              { key: "d", title: "Datum", value: (r) => fmtDateTime(r.at) },
              { key: "l", title: "Liječnik", value: (r) => empName(db, r.doctorId) },
              { key: "s", title: "Status", value: (r) => r.status },
              { key: "n", title: "Rezultata", value: (r) => db.labResults.filter((x) => x.requestId === r.id && x.value).length + "/" + r.paramIds.length },
            ]}
            rows={labs}
            onOpen={(r) => open(r.status === "poslan" || r.status === "završen" ? "frmLaboratoryResults" : "frmLaboratoryProcessing", { requestId: r.id })}
          />
        ) : null}
        {tab === "ter" ? (
          <DataGrid
            columns={[
              { key: "l", title: "Lijek", value: (r) => r.drugName },
              { key: "d", title: "Doza", value: (r) => r.dose },
              { key: "p", title: "Put", value: (r) => r.route },
              { key: "u", title: "Učestalost", value: (r) => r.frequency },
              { key: "s", title: "Status", value: (r) => r.status },
            ]}
            rows={th}
            onOpen={() => open("frmTherapyManagement", { patientId: id })}
          />
        ) : null}
        {tab === "upu" ? (
          <DataGrid
            columns={[
              { key: "i", title: "Broj", value: (r) => r.id },
              { key: "d", title: "Datum", value: (r) => fmtDateTime(r.issuedAt) },
              { key: "o", title: "Odjel", value: (r) => db.departments.find((d) => d.id === r.toDepartmentId)?.name ?? "" },
              { key: "s", title: "Status", value: (r) => r.status },
              { key: "r", title: "Razlog", value: (r) => r.reason },
            ]}
            rows={refs}
            onOpen={(r) => open("frmReferralDetails", { referralId: r.id })}
          />
        ) : null}
        {tab === "hos" ? (
          <DataGrid
            columns={[
              { key: "d", title: "Prijem", value: (r) => fmtDateTime(r.admittedAt) },
              { key: "o", title: "Odjel", value: (r) => db.departments.find((d) => d.id === r.departmentId)?.name ?? "" },
              { key: "s", title: "Soba", value: (r) => db.rooms.find((x) => x.id === r.roomId)?.code ?? "" },
              { key: "k", title: "Krevet", value: (r) => db.beds.find((x) => x.id === r.bedId)?.code ?? "" },
              { key: "dg", title: "Dijagnoza", value: (r) => r.diagnosisCode },
              { key: "st", title: "Status", value: (r) => r.status },
            ]}
            rows={hosps}
            onOpen={(r) => open("frmHospitalizationMain", { hospitalizationId: r.id })}
          />
        ) : null}
        {tab === "vit" ? (
          <DataGrid
            columns={[
              { key: "t", title: "Vrijeme", value: (r) => fmtDateTime(r.at) },
              { key: "c", title: "Temp.", value: (r) => r.temperature },
              { key: "tl", title: "Tlak", value: (r) => `${r.systolic}/${r.diastolic}` },
              { key: "p", title: "Puls", value: (r) => r.pulse },
              { key: "o", title: "SpO2", value: (r) => r.spo2 },
            ]}
            rows={vitals}
          />
        ) : null}
        {tab === "dn" ? (
          <DataGrid
            columns={[
              { key: "d", title: "Datum", value: (r) => fmtDate(r.date) },
              { key: "l", title: "Liječnik", value: (r) => empName(db, r.doctorId) },
              { key: "s", title: "Subjektivno", value: (r) => r.subjective.slice(0, 80) },
            ]}
            rows={daily}
            onOpen={(r) => open("frmDailyReport", { reportId: r.id, hospitalizationId: r.hospitalizationId })}
          />
        ) : null}
        {tab === "otp" ? (
          <DataGrid
            columns={[
              { key: "d", title: "Datum", value: (r) => fmtDateTime(r.at) },
              { key: "l", title: "Liječnik", value: (r) => empName(db, r.doctorId) },
              { key: "s", title: "Stanje", value: (r) => r.condition.slice(0, 80) },
              { key: "p", title: "Potvrđeno", value: (r) => (r.confirmed ? "da" : "ne") },
            ]}
            rows={discs}
            onOpen={(r) => open("frmPrintPreview", { kind: "discharge", id: r.id })}
          />
        ) : null}
        {tab === "dok" ? (
          <>
            <ErrBox errors={refErr} />
            <p className="hint">
              Pregledi i hospitalizacije. Red „čeka se uputnica” je na vrhu. Uputnica se ne upisuje u ovoj tablici — otvara se zaseban prozor i veže na taj isti pregled.
            </p>
            <div className="cmdbar" style={{ border: "none" }}>
              <Btn
                primary
                disabled={!canLink || !pickedUsed?.pending}
                onClick={() => {
                  if (!pickedUsed?.pending) return;
                  setRefErr([]);
                  setBind({
                    source: pickedUsed.source,
                    sourceId: pickedUsed.sourceId,
                    refNo: "",
                    issuedOn: todayISO(),
                    fromDoctor: "",
                    fromPlace: "",
                    diagnosisCode: "",
                    diagnosisName: "",
                    reason: "",
                    note: "",
                    found: "",
                  });
                }}
              >
                Upiši uputnicu…
              </Btn>
            </div>
            <DataGrid
              columns={[
                { key: "d", title: "Datum", value: (r) => r.datum },
                { key: "v", title: "Vrsta", value: (r) => r.vrsta },
                { key: "m", title: "Ambulanta / odjel", value: (r) => r.mjesto },
                { key: "u", title: "Uputnica", value: (r) => r.uputnica },
                { key: "s", title: "Status", value: (r) => r.status },
                { key: "n", title: "Nalaz / razlog", value: (r) => r.detalj },
              ]}
              rows={used}
              selected={refPick ?? pickedUsed?.id ?? null}
              onSelect={(r) => setRefPick(r.id)}
              onOpen={(r) => {
                if (r.pending && canLink) {
                  setRefPick(r.id);
                  setRefErr([]);
                  setBind({
                    source: r.source,
                    sourceId: r.sourceId,
                    refNo: "",
                    issuedOn: todayISO(),
                    fromDoctor: "",
                    fromPlace: "",
                    diagnosisCode: "",
                    diagnosisName: "",
                    reason: "",
                    note: "",
                    found: "",
                  });
                  return;
                }
                if (r.source === "visit") {
                  const v = db.visits.find((x) => x.id === r.sourceId);
                  if (v?.examinationId) open("frmMedicalReport", { examinationId: v.examinationId });
                } else open("frmHospitalizationMain", { hospitalizationId: r.sourceId });
              }}
            />
          </>
        ) : null}
      </div>
      {bind ? (
        <div className="bind-back">
          <div className="bind-win" role="dialog" aria-label="Naknadno donesena uputnica">
            <div className="titlebar wintitle">
              <span className="caption">Naknadno donesena uputnica</span>
              <button type="button" className="wbtn" aria-label="Zatvori" onClick={() => setBind(null)}>×</button>
            </div>
            <div className="bodypad">
              <ErrBox errors={refErr} />
              <Field label="Pacijent"><Txt value={`${p.lastName} ${p.firstName}`} readOnly /></Field>
              <Field label="Veže se na"><Txt value={`${pickedUsed?.vrsta ?? ""} · ${pickedUsed?.datum ?? ""} · ${pickedUsed?.mjesto ?? ""}`} readOnly /></Field>
              <Field label="REF broj">
                <span className="num">
                  <Txt value={bind.refNo} onChange={(v) => setBind({ ...bind, refNo: v, found: "" })} />
                  <Btn
                    onClick={() => {
                      const q = bind.refNo.trim().toLowerCase();
                      const hit = db.referrals.find((x) => x.id.toLowerCase() === q || (x.refNo || "").toLowerCase() === q);
                      if (!hit) {
                        setBind({ ...bind, found: "Nema je u sustavu. Upišite podatke s papirnate uputnice." });
                        return;
                      }
                      if (hit.patientId !== id) {
                        setBind({ ...bind, found: "REF postoji, ali nije za ovog pacijenta." });
                        return;
                      }
                      setBind({
                        ...bind,
                        found: `Pronađena u sustavu (${hit.status}). Podaci su popunjeni.`,
                        issuedOn: hit.issuedAt.slice(0, 10),
                        fromDoctor: empName(db, hit.fromDoctorId),
                        fromPlace: db.clinics.find((c) => c.id === hit.fromClinicId)?.name || bind.fromPlace,
                        diagnosisCode: hit.diagnosisCode,
                        diagnosisName: hit.diagnosisName,
                        reason: hit.reason,
                        note: hit.note,
                      });
                    }}
                  >
                    Provjeri REF
                  </Btn>
                </span>
              </Field>
              {bind.found ? <p className="hint">{bind.found}</p> : null}
              <Field label="Datum uputnice"><Txt type="date" value={bind.issuedOn} onChange={(v) => setBind({ ...bind, issuedOn: v })} /></Field>
              <Field label="Uputio (liječnik)"><Txt value={bind.fromDoctor} onChange={(v) => setBind({ ...bind, fromDoctor: v })} /></Field>
              <Field label="Ustanova"><Txt value={bind.fromPlace} onChange={(v) => setBind({ ...bind, fromPlace: v })} /></Field>
              <Field label="Dijagnoza na uputnici">
                <span className="num">
                  <Txt value={bind.diagnosisCode ? `${bind.diagnosisCode} ${bind.diagnosisName}` : ""} readOnly />
                  <Btn
                    onClick={() =>
                      void useWm.getState().openModal("frmSelectDiagnosis").then((code) => {
                        if (!code) return;
                        const m = useBis.getState().db.mkb.find((x) => x.code === code);
                        if (m) setBind((cur) => (cur ? { ...cur, diagnosisCode: m.code, diagnosisName: m.name } : cur));
                      })
                    }
                  >
                    MKB
                  </Btn>
                </span>
              </Field>
              <Field label="Razlog upućivanja"><Area value={bind.reason} onChange={(v) => setBind({ ...bind, reason: v })} rows={3} /></Field>
              <Field label="Napomena"><Area value={bind.note} onChange={(v) => setBind({ ...bind, note: v })} rows={2} /></Field>
              <div className="cmdbar" style={{ border: "none" }}>
                <Btn
                  primary
                  onClick={() =>
                    void run(setRefErr, async () => {
                      const payload = {
                        refNo: bind.refNo,
                        issuedOn: bind.issuedOn,
                        fromDoctor: bind.fromDoctor,
                        fromPlace: bind.fromPlace,
                        diagnosisCode: bind.diagnosisCode,
                        diagnosisName: bind.diagnosisName,
                        reason: bind.reason,
                        note: bind.note,
                      };
                      if (bind.source === "visit") useBis.getState().linkVisitReferral(bind.sourceId, payload);
                      else useBis.getState().linkHospitalReferral(bind.sourceId, payload);
                      setBind(null);
                      await saved("Uputnica je vezana uz postojeći pregled. Sada se pacijent može otpustiti iz čekaonice.");
                    })
                  }
                >
                  Veži uputnicu
                </Btn>
                <Btn onClick={() => setBind(null)}>Odustani</Btn>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </FormShell>
  );
}

export function FrmPatientHistory({ windowId, params }: FormProps) {
  const db = useDb();
  const rows = db.examinations.filter((e) => !params.patientId || e.patientId === params.patientId);
  return (
    <FormShell commands={<Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>}>
      <p>{params.patientId ? patName(db, params.patientId) : "Svi pregledi"}</p>
      <DataGrid
        columns={[
          { key: "p", title: "Pacijent", value: (r) => patName(db, r.patientId) },
          { key: "n", title: "Broj", value: (r) => r.number },
          { key: "d", title: "Datum", value: (r) => fmtDateTime(r.at) },
          { key: "l", title: "Liječnik", value: (r) => empName(db, r.doctorId) },
          { key: "s", title: "Status", value: (r) => r.status },
        ]}
        rows={rows}
        onOpen={(r) => useWm.getState().open("frmMedicalReport", { examinationId: r.id })}
      />
    </FormShell>
  );
}

export function FrmPatientVisits({ windowId, params }: FormProps) {
  const db = useDb();
  const rows = db.visits.filter((v) => !params.patientId || v.patientId === params.patientId);
  return (
    <FormShell commands={<Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>}>
      <DataGrid
        columns={[
          { key: "p", title: "Pacijent", value: (r) => patName(db, r.patientId) },
          { key: "d", title: "Datum", value: (r) => `${fmtDate(r.date)} ${r.time}` },
          { key: "a", title: "Ambulanta", value: (r) => db.clinics.find((c) => c.id === r.clinicId)?.name ?? "" },
          { key: "s", title: "Status", value: (r) => r.status },
          { key: "r", title: "Razlog", value: (r) => r.reason },
        ]}
        rows={rows}
      />
    </FormShell>
  );
}

export function FrmPatientDocuments({ windowId, params }: FormProps) {
  const db = useDb();
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState("bilješka");
  const [body, setBody] = useState("");
  const [sel, setSel] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [dirty, setDirty] = useState(false);
  useDirtyFlag(windowId, dirty);
  const rows = db.documents.filter((d) => d.patientId === params.patientId);
  return (
    <FormShell
      commands={
        <>
          <Btn
            primary
            onClick={() =>
              void run(setErrors, async () => {
                useBis.getState().saveDocument({ id: sel ?? undefined, patientId: params.patientId ?? "", title, kind, body });
                setDirty(false);
                setTitle("");
                setBody("");
                setSel(null);
                await saved();
              })
            }
          >
            Spremi
          </Btn>
          <Btn
            disabled={!sel}
            onClick={() =>
              void run(setErrors, async () => {
                if (!sel) return;
                useBis.getState().deleteDocument(sel);
                setSel(null);
              })
            }
          >
            Obriši
          </Btn>
          <Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>
        </>
      }
    >
      <ErrBox errors={errors} />
      <p>{patName(db, params.patientId)}</p>
      <Field label="Naslov"><Txt value={title} onChange={(v) => { setTitle(v); setDirty(true); }} /></Field>
      <Field label="Vrsta"><Cmb value={kind} onChange={setKind} options={["bilješka", "privola", "otpusnica", "ostalo"].map((v) => ({ value: v, label: v }))} /></Field>
      <Area value={body} onChange={(v) => { setBody(v); setDirty(true); }} rows={6} />
      <DataGrid
        columns={[
          { key: "t", title: "Naslov", value: (r) => r.title },
          { key: "k", title: "Vrsta", value: (r) => r.kind },
          { key: "d", title: "Datum", value: (r) => fmtDateTime(r.at) },
        ]}
        rows={rows}
        selected={sel}
        onSelect={(r) => {
          setSel(r.id);
          setTitle(r.title);
          setKind(r.kind);
          setBody(r.body);
          setDirty(false);
        }}
      />
    </FormShell>
  );
}

export function FrmPatientReferral({ windowId, params }: FormProps) {
  const db = useDb();
  const rows = db.referrals.filter((r) => !params.patientId || r.patientId === params.patientId);
  return (
    <FormShell
      commands={
        <>
          <Btn onClick={() => useWm.getState().open("frmReferralCreate", { patientId: params.patientId ?? "" })}>Nova uputnica</Btn>
          <Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>
        </>
      }
    >
      <DataGrid
        columns={[
          { key: "p", title: "Pacijent", value: (r) => patName(db, r.patientId) },
          { key: "d", title: "Datum", value: (r) => fmtDateTime(r.issuedAt) },
          { key: "s", title: "Status", value: (r) => r.status },
          { key: "r", title: "Razlog", value: (r) => r.reason },
        ]}
        rows={rows}
        onOpen={(r) => useWm.getState().open("frmReferralDetails", { referralId: r.id })}
      />
    </FormShell>
  );
}

export function labLine(db: ReturnType<typeof useDb>, requestId: string) {
  return db.labResults
    .filter((r) => r.requestId === requestId)
    .map((r) => {
      const p = db.labParams.find((x) => x.id === r.paramId);
      return `${p?.name ?? r.paramId}: ${r.value} ${p?.unit ?? ""} ${rangeFlag(p?.refRange ?? "", r.value)}`;
    })
    .join("\n");
}
