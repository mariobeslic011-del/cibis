import { useEffect, useMemo, useState } from "react";
import { assignedClinics, doctorsInClinic, doctorsInDept, empName, findReferral, fmtDate, fmtDateTime, inScope, labFindingLine, patName, todayISO } from "@/bis/helpers";
import { can } from "@/bis/perms";
import { useBis, useDb, useSession } from "@/bis/store";
import type { FormProps, VisitStatus } from "@/bis/types";
import { dismiss, useWm } from "@/bis/wm";
import { Area, Btn, Check, Cmb, DataGrid, ErrBox, Field, FormShell, GB, MonthCal, Radios, Txt } from "@/ui/controls";
import { run, saved, useDirtyFlag } from "@/ui/run";

export function FrmClinicMain({ windowId }: FormProps) {
  const db = useDb();
  const session = useSession();
  const today = todayISO();
  const scope = assignedClinics(db, session);
  const rows = db.clinics.filter((c) => c.active && inScope(scope, c.id)).map((c) => ({
    id: c.id,
    name: c.name,
    dept: db.departments.find((d) => d.id === c.departmentId)?.name ?? "",
    waiting: db.visits.filter((v) => v.clinicId === c.id && v.date === today && (v.status === "čeka" || v.status === "u tijeku") && (session?.role !== "lijecnik" || v.doctorId === session.employeeId)).length,
    done: db.visits.filter((v) => v.clinicId === c.id && v.date === today && v.status === "završeno").length,
    location: c.location,
  }));
  return (
    <FormShell
      commands={
        <>
          <Btn onClick={() => useWm.getState().open("frmWaitingRoom")}>Čekaonica</Btn>
          <Btn onClick={() => useWm.getState().open("frmAppointmentList")}>Dnevni raspored</Btn>
          <Btn onClick={() => useWm.getState().open("frmPatientAdmission")}>Prijem pacijenta</Btn>
          <Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>
        </>
      }
    >
      <DataGrid
        columns={[
          { key: "n", title: "Ambulanta", value: (r) => r.name },
          { key: "o", title: "Odjel", value: (r) => r.dept },
          { key: "c", title: "Čeka", value: (r) => r.waiting },
          { key: "z", title: "Završeno danas", value: (r) => r.done },
          { key: "l", title: "Lokacija", value: (r) => r.location },
        ]}
        rows={rows}
        onOpen={(r) => useWm.getState().open("frmWaitingRoom", { clinicId: r.id })}
      />
    </FormShell>
  );
}

export function FrmWaitingRoom({ windowId, params }: FormProps) {
  const db = useDb();
  const session = useSession();
  const [clinicId, setClinicId] = useState(params.clinicId || session?.role === "lijecnik" ? "" : "");
  const [status, setStatus] = useState("");
  const [sel, setSel] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const user = db.users.find((u) => u.id === session?.userId);
  const scope = assignedClinics(db, session);
  const clinics = db.clinics.filter((c) => c.active && inScope(scope, c.id));
  const defaultClinic = params.clinicId || user?.clinicIds[0] || clinics[0]?.id || "";
  const [clinic, setClinic] = useState(defaultClinic);
  const rows = db.visits.filter((v) => {
    if (!inScope(scope, v.clinicId)) return false;
    if (session?.role === "lijecnik" && v.doctorId !== session.employeeId) return false;
    if (clinic && v.clinicId !== clinic) return false;
    if (status) return v.status === status;
    return v.status === "čeka" || v.status === "u tijeku";
  });
  void clinicId;
  void setClinicId;
  return (
    <FormShell
      commands={
        <>
          <Btn
            primary
            disabled={!sel}
            onClick={() =>
              void run(setErrors, async () => {
                if (!sel) return;
                const v = db.visits.find((x) => x.id === sel);
                if (!v) return;
                if (v.status === "čeka") useBis.getState().setVisitStatus(sel, "u tijeku");
                useWm.getState().open("frmMedicalExamination", { visitId: v.id, patientId: v.patientId });
              })
            }
          >
            Primi pacijenta
          </Btn>
          <Btn disabled={!sel} onClick={() => {
            const v = db.visits.find((x) => x.id === sel);
            if (v) useWm.getState().open("frmPatientCard", { patientId: v.patientId }, `Karton — ${patName(db, v.patientId)}`);
          }}>Otvori karton</Btn>
          <Btn
            disabled={!sel}
            onClick={() =>
              void run(setErrors, async () => {
                const id = await useWm.getState().openModal("frmSelectDoctor");
                if (id && sel) useBis.getState().assignVisitDoctor(sel, id);
              })
            }
          >
            Dodijeli liječniku
          </Btn>
          <Btn
            disabled={!sel}
            onClick={() =>
              void run(setErrors, async () => {
                if (!sel) return;
                useBis.getState().setVisitStatus(sel, "završeno");
                await saved("Pacijent je otpušten iz ove ambulante.");
                setSel(null);
              })
            }
          >
            Otpusti
          </Btn>
          <Btn onClick={() => useWm.getState().setStatus("Čekaonica je osvježena.")}>Osvježi</Btn>
          <Btn onClick={() => useWm.getState().open("frmReportAmbulatory")}>Ispis</Btn>
          <Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>
        </>
      }
    >
      <ErrBox errors={errors} />
      {(() => {
        const picked = db.visits.find((v) => v.id === sel);
        return picked && picked.referralLater && !picked.referralId ? (
          <p>Čeka se uputnica. REF se upisuje u kartonu pacijenta, kartica Iskorištene uputnice. Pregled ostaje ovaj isti. Otpust iz čekaonice nije moguć dok REF nije upisan.</p>
        ) : null;
      })()}
      <div className="cols">
        <Field label="Ambulanta">
          <Cmb value={clinic} onChange={setClinic} options={[{ value: "", label: "Sve moje ambulante" }, ...clinics.map((c) => ({ value: c.id, label: c.name }))]} />
        </Field>
        <Field label="Status">
          <Cmb value={status} onChange={setStatus} options={[{ value: "", label: "Aktivni" }, ...(["čeka", "u tijeku", "završeno", "otkazano"] as VisitStatus[]).map((s) => ({ value: s, label: s }))]} />
        </Field>
      </div>
      <div className="grow">
        <DataGrid
          columns={[
            { key: "n", title: "R.br.", value: (r) => rows.findIndex((x) => x.id === r.id) + 1 },
            { key: "p", title: "Pacijent", value: (r) => patName(db, r.patientId) },
            { key: "d", title: "Datum rođenja", value: (r) => fmtDate(db.patients.find((p) => p.id === r.patientId)?.birthDate) },
            { key: "v", title: "Vrijeme prijema", value: (r) => `${fmtDate(r.date)} ${r.time}` },
            { key: "r", title: "Razlog dolaska", value: (r) => r.reason },
            { key: "l", title: "Liječnik", value: (r) => empName(db, r.doctorId) },
            { key: "s", title: "Status", value: (r) => (r.referralLater && !r.referralId ? "čeka se uputnica" : r.status) },
          ]}
          rows={rows}
          selected={sel}
          onSelect={(r) => setSel(r.id)}
          onOpen={(r) => useWm.getState().open("frmMedicalExamination", { visitId: r.id, patientId: r.patientId })}
        />
      </div>
    </FormShell>
  );
}

export function FrmPatientAdmission({ windowId, params }: FormProps) {
  const db = useDb();
  const session = useSession();
  const scope = assignedClinics(db, session);
  const clinics = db.clinics.filter((c) => c.active && inScope(scope, c.id));
  const existing = db.visits.find((v) => v.id === params.visitId);
  const [patientId, setPatientId] = useState(params.patientId ?? existing?.patientId ?? "");
  const [clinicId, setClinicId] = useState(existing?.clinicId || clinics[0]?.id || "");
  const doctors = doctorsInClinic(db, clinicId);
  const [doctorId, setDoctorId] = useState(existing?.doctorId || (session?.role === "lijecnik" ? session.employeeId : doctors[0]?.id ?? ""));
  const [date, setDate] = useState(existing?.date || todayISO());
  const [time, setTime] = useState(existing?.time || new Date().toTimeString().slice(0, 5));
  const [reason, setReason] = useState(existing?.reason ?? "");
  const [noReferral, setNoReferral] = useState(existing?.noReferral ?? false);
  const [referralLater, setLater] = useState(existing?.referralLater ?? false);
  const [refNo, setRefNo] = useState(existing?.referralId ? (db.referrals.find((r) => r.id === existing.referralId)?.refNo || existing.referralId) : "");
  const [errors, setErrors] = useState<string[]>([]);
  const [dirty, setDirty] = useState(false);
  useDirtyFlag(windowId, dirty);
  useEffect(() => {
    if (!doctors.some((d) => d.id === doctorId)) setDoctorId(doctors[0]?.id ?? "");
  }, [clinicId, doctors, doctorId]);
  const patient = db.patients.find((p) => p.id === patientId);
  return (
    <FormShell
      commands={
        <>
          <Btn
            primary
            onClick={() =>
              void run(setErrors, async () => {
                if (existing) useBis.getState().updateVisit({ id: existing.id, clinicId, doctorId, date, time, reason, noReferral, referralLater, referralRef: refNo });
                else useBis.getState().admitVisit({ patientId, clinicId, doctorId, date, time, reason, noReferral, referralLater, referralRef: refNo });
                setDirty(false);
                await saved(existing ? "Termin je izmijenjen." : "Pacijent je upisan kod odabranog liječnika.");
                dismiss(windowId);
              })
            }
          >
            Spremi
          </Btn>
          <Btn onClick={() => dismiss(windowId)}>Odustani</Btn>
        </>
      }
    >
      <ErrBox errors={errors} />
      <Field label="Pacijent">
        <span className="num">
          <Txt value={patient ? `${patient.lastName} ${patient.firstName}` : ""} readOnly />
          <Btn
            onClick={() =>
              void run(setErrors, async () => {
                const id = await useWm.getState().openModal("frmSelectPatient");
                if (id) {
                  setPatientId(id);
                  setDirty(true);
                }
              })
            }
          >
            Odaberi
          </Btn>
        </span>
      </Field>
      <Field label="Ambulanta">
        <span className="num" style={{ width: "100%" }}>
          <Txt readOnly value={db.clinics.find((c) => c.id === clinicId)?.name ?? ""} />
          <Btn
            onClick={() =>
              void useWm.getState().openModal("frmSelectClinic", { ids: clinics.map((c) => c.id).join(",") }).then((id) => {
                if (!id) return;
                setClinicId(id);
                setDirty(true);
              })
            }
          >
            Odaberi
          </Btn>
        </span>
      </Field>
      <Field label="Liječnik">
        <Cmb
          value={doctorId}
          onChange={(v) => {
            setDoctorId(v);
            setDirty(true);
          }}
          options={doctors.length ? doctors.map((e) => ({ value: e.id, label: `${e.title} ${e.lastName} ${e.firstName}`.trim() })) : [{ value: "", label: "Nema dodijeljenog liječnika" }]}
        />
      </Field>
      <Field label="Datum"><Txt type="date" value={date} onChange={(v) => { setDate(v); setDirty(true); }} /></Field>
      <Field label="Vrijeme"><Txt type="time" value={time} onChange={(v) => { setTime(v); setDirty(true); }} /></Field>
      <Field label="Razlog dolaska"><Area value={reason} onChange={(v) => { setReason(v); setDirty(true); }} rows={3} /></Field>
      <Check label="Bez uputnice (npr. obiteljski liječnik)" checked={noReferral} onChange={(v) => { setNoReferral(v); if (v) setLater(false); setDirty(true); }} />
      <Check label="Uputnica će se donijeti naknadno (npr. hitni prijem)" checked={referralLater} onChange={(v) => { setLater(v); if (v) setNoReferral(false); setDirty(true); }} />
      {noReferral || referralLater ? (
        referralLater ? <p>Uputnica nije uz pacijenta. Pregled se radi odmah, a REF se kasnije upisuje u kartonu, na kartici Iskorištene uputnice. Pacijent se ne upisuje ponovno. Otpust iz čekaonice nije moguć dok REF nije upisan.</p> : null
      ) : (
        <Field label="REF uputnice">
          <span className="num">
            <Txt value={refNo} onChange={(v) => { setRefNo(v); setDirty(true); }} />
            <Btn
              onClick={() => {
                const r = findReferral(db, refNo);
                if (!r) {
                  setErrors(["Uputnica s tim REF brojem nije pronađena."]);
                  return;
                }
                if ((r.kind || "ambulanta") !== "ambulanta") {
                  setErrors(["To nije ambulantna uputnica."]);
                  return;
                }
                setPatientId(r.patientId);
                if (r.toClinicId) setClinicId(r.toClinicId);
                if (r.toDoctorId) setDoctorId(r.toDoctorId);
                else setDoctorId("");
                if (r.status === "realizirana") {
                  setErrors(["Uputnica je već iskorištena."]);
                  return;
                }
                if (r.reason) setReason(r.reason);
                setErrors([]);
                setDirty(true);
              }}
            >
              Učitaj
            </Btn>
          </span>
        </Field>
      )}
    </FormShell>
  );
}

export function FrmAppointmentList({ windowId }: FormProps) {
  const db = useDb();
  const session = useSession();
  const scope = assignedClinics(db, session);
  const clinics = db.clinics.filter((c) => c.active && inScope(scope, c.id));
  const [day, setDay] = useState(todayISO());
  const [clinic, setClinic] = useState("");
  const [sel, setSel] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const rows = db.visits.filter((v) => {
    if (v.date !== day) return false;
    if (!inScope(scope, v.clinicId)) return false;
    if (session?.role === "lijecnik" && v.doctorId !== session.employeeId) return false;
    if (clinic && v.clinicId !== clinic) return false;
    return true;
  });
  return (
    <FormShell
      commands={
        <>
          <Btn onClick={() => useWm.getState().open("frmPatientAdmission")}>Novi termin</Btn>
          <Btn disabled={!sel} onClick={() => sel && useWm.getState().open("frmPatientAdmission", { visitId: sel })}>Uredi</Btn>
          <Btn
            disabled={!sel}
            onClick={() =>
              void run(setErrors, async () => {
                if (!sel) return;
                useBis.getState().deleteVisit(sel);
                setSel(null);
                await saved("Termin je obrisan.");
              })
            }
          >
            Obriši
          </Btn>
          <Btn
            disabled={!sel}
            onClick={() =>
              void run(setErrors, async () => {
                if (!sel) return;
                useBis.getState().setVisitStatus(sel, "otkazano");
                await saved("Termin je otkazan.");
              })
            }
          >
            Otkaži
          </Btn>
          <Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>
        </>
      }
    >
      <ErrBox errors={errors} />
      <div className="split">
        <div className="pane side">
          <MonthCal value={day} onChange={setDay} />
          <Field label="Ambulanta">
            <Cmb value={clinic} onChange={setClinic} options={[{ value: "", label: "Sve" }, ...clinics.map((c) => ({ value: c.id, label: c.name }))]} />
          </Field>
        </div>
        <div className="pane">
          <DataGrid
            columns={[
              { key: "v", title: "Vrijeme", value: (r) => r.time },
              { key: "p", title: "Pacijent", value: (r) => patName(db, r.patientId) },
              { key: "a", title: "Ambulanta", value: (r) => db.clinics.find((c) => c.id === r.clinicId)?.name ?? "" },
              { key: "l", title: "Liječnik", value: (r) => empName(db, r.doctorId) },
              { key: "s", title: "Status", value: (r) => r.status },
              { key: "r", title: "Razlog", value: (r) => r.reason },
            ]}
            rows={rows}
            selected={sel}
            onSelect={(r) => setSel(r.id)}
            onOpen={(r) => useWm.getState().open("frmPatientAdmission", { visitId: r.id })}
          />
        </div>
      </div>
    </FormShell>
  );
}

export function FrmDoctorWorkspace({ windowId }: FormProps) {
  const db = useDb();
  const session = useSession();
  const today = todayISO();
  const mine = db.visits.filter((v) => v.doctorId === session?.employeeId && v.date === today && (v.status === "čeka" || v.status === "u tijeku"));
  const exams = db.examinations.filter((e) => e.doctorId === session?.employeeId).slice(0, 20);
  return (
    <FormShell
      commands={
        <>
          <Btn onClick={() => useWm.getState().open("frmWaitingRoom")}>Čekaonica</Btn>
          <Btn onClick={() => useWm.getState().open("frmReportTemplates")}>Predlošci</Btn>
          <Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>
        </>
      }
    >
      <GB title={"Današnji pacijenti — " + (session?.displayName ?? "")}>
        <DataGrid
          columns={[
            { key: "t", title: "Vrijeme", value: (r) => r.time },
            { key: "p", title: "Pacijent", value: (r) => patName(db, r.patientId) },
            { key: "s", title: "Status", value: (r) => (r.referralLater && !r.referralId ? "čeka se uputnica" : r.status) },
            { key: "r", title: "Razlog", value: (r) => r.reason },
          ]}
          rows={mine}
          onOpen={(r) => useWm.getState().open("frmMedicalExamination", { visitId: r.id, patientId: r.patientId })}
        />
      </GB>
      <GB title="Moji nalazi">
        <DataGrid
          columns={[
            { key: "n", title: "Protokol", value: (r) => r.number },
            { key: "d", title: "Datum", value: (r) => fmtDateTime(r.at) },
            { key: "p", title: "Pacijent", value: (r) => patName(db, r.patientId) },
            { key: "s", title: "Status", value: (r) => r.status },
          ]}
          rows={exams}
          onOpen={(r) => useWm.getState().open("frmMedicalReport", { examinationId: r.id })}
        />
      </GB>
    </FormShell>
  );
}

type DraftTh = { atcCode: string; drugName: string; dose: string; route: string; frequency: string; times: string; startDate: string; endDate: string };

export function FrmMedicalExamination({ windowId, params }: FormProps) {
  const db = useDb();
  const session = useSession();
  const visit = db.visits.find((v) => v.id === params.visitId);
  const existing = db.examinations.find((e) => e.id === (params.examinationId || visit?.examinationId));
  const patientId = params.patientId || visit?.patientId || existing?.patientId || "";
  const patient = db.patients.find((p) => p.id === patientId);
  const scope = assignedClinics(db, session);
  const clinicChoices = db.clinics.filter((c) => c.active && (session?.role === "administrator" || inScope(scope, c.id)));
  const lockedDoctor = session?.role === "lijecnik";
  const [doctorId, setDoctorId] = useState(lockedDoctor ? session?.employeeId || "" : existing?.doctorId || visit?.doctorId || "");
  const [clinicId, setClinicId] = useState(existing?.clinicId || visit?.clinicId || clinicChoices[0]?.id || "");
  const [presentIllness, setPresent] = useState(existing?.presentIllness ?? "");
  const [pastIllness, setPast] = useState(existing?.pastIllness ?? "");
  const [allergies, setAll] = useState(existing?.allergies ?? "");
  const [familyHistory, setFam] = useState(existing?.familyHistory ?? "");
  const [clinicalFinding, setFind] = useState(existing?.clinicalFinding ?? "");
  const [clinicalNotes, setNotes] = useState(existing?.clinicalNotes ?? "");
  const [therapyText, setThText] = useState(existing?.therapyText ?? "");
  const [recommendation, setRec] = useState(existing?.recommendation ?? "");
  const [examId, setExamId] = useState(existing?.id ?? "");
  const [dx, setDx] = useState<{ code: string; name: string; type: "glavna" | "sporedna" }[]>(() =>
    db.diagnoses.filter((d) => d.examinationId && d.examinationId === (existing?.id ?? "")).map((d) => ({ code: d.mkbCode, name: d.name, type: d.type === "sporedna" ? "sporedna" : "glavna" })),
  );
  const [drafts, setDrafts] = useState<DraftTh[]>([]);
  const [drug, setDrug] = useState<DraftTh>({ atcCode: "", drugName: "", dose: "", route: "per os", frequency: "", times: "", startDate: todayISO(), endDate: "" });
  const [mkbQ, setMkbQ] = useState("");
  const [labPick, setLabPick] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [dirty, setDirty] = useState(false);
  useDirtyFlag(windowId, dirty);
  const mark = () => setDirty(true);
  const number = existing?.number || (examId ? db.examinations.find((e) => e.id === examId)?.number : "novi");
  const templates = db.templates.filter((t) => t.shared || t.ownerId === session?.employeeId);
  async function save(status: "nacrt" | "završen", print: boolean) {
    await run(setErrors, async () => {
      const id = useBis.getState().saveExamination({
        id: examId || undefined,
        visitId: visit?.id ?? existing?.visitId ?? "",
        patientId,
        doctorId,
        clinicId,
        presentIllness,
        pastIllness,
        allergies,
        familyHistory,
        clinicalFinding,
        clinicalNotes,
        therapyText,
        recommendation,
        status,
        diagnoses: dx,
        therapies: drafts,
      });
      setExamId(id);
      setDrafts([]);
      setDirty(false);
      await saved(status === "završen" ? "Nalaz je završen." : "Nacrt nalaza je spremljen.");
      if (print) useWm.getState().open("frmPrintPreview", { kind: "exam", id });
    });
  }
  if (!patient) return <FormShell><p>Odaberite pacijenta.</p><Btn onClick={() => dismiss(windowId)}>Zatvori</Btn></FormShell>;
  return (
    <FormShell
      commands={
        <>
          <Btn primary onClick={() => void save("završen", false)}>Spremi nalaz</Btn>
          <Btn onClick={() => void save("završen", true)}>Spremi i ispiši</Btn>
          <Btn onClick={() => void save("nacrt", false)}>Spremi nacrt</Btn>
          <Btn onClick={() => useWm.getState().open("frmReportTemplates")}>Predlošci</Btn>
          <Btn onClick={() => useWm.getState().open("frmReferralCreate", { patientId, fromDoctorId: doctorId, fromClinicId: clinicId })}>Uputnica</Btn>
          <Btn onClick={() => useWm.getState().open("frmHospitalAdmission", { patientId, doctorId, diagnosisCode: dx[0]?.code ?? "", diagnosisName: dx[0]?.name ?? "" })}>Hospitalizacija</Btn>
          <Btn onClick={() => dismiss(windowId)}>Odustani</Btn>
        </>
      }
    >
      <ErrBox errors={errors} />
      <div className="idbar">
        <div><b>{patient.lastName} {patient.firstName}</b></div>
        <div>JMBG {patient.jmbg}</div>
        <div>{fmtDate(patient.birthDate)}</div>
        <div>Broj protokola: {number === "novi" ? "dodjeljuje se pri spremanju (XXXX/GG)" : number}</div>
      </div>
      <div className="cols">
        <Field label="Datum i vrijeme"><Txt value={existing ? fmtDateTime(existing.at) : fmtDateTime(new Date().toISOString())} readOnly /></Field>
        <Field label="Liječnik">
          {lockedDoctor ? (
            <Txt value={empName(db, doctorId)} readOnly />
          ) : (
            <Cmb
              value={doctorId}
              onChange={(v) => { setDoctorId(v); mark(); }}
              options={[{ value: "", label: "— odaberite —" }, ...doctorsInClinic(db, clinicId).map((e) => ({ value: e.id, label: `${e.title} ${e.lastName} ${e.firstName}`.trim() }))]}
            />
          )}
        </Field>
        <Field label="Ambulanta">
          <span className="num" style={{ width: "100%" }}>
            <Txt readOnly value={db.clinics.find((c) => c.id === clinicId)?.name ?? ""} />
            <Btn onClick={() => void useWm.getState().openModal("frmSelectClinic", { ids: clinicChoices.map((c) => c.id).join(",") }).then((id) => { if (id) { setClinicId(id); if (!lockedDoctor) setDoctorId(""); mark(); } })}>Odaberi</Btn>
          </span>
        </Field>
        <Field label="Predložak">
          <Cmb
            value=""
            onChange={(id) => {
              const t = templates.find((x) => x.id === id);
              if (!t) return;
              setPresent((p) => (p ? p + "\n" + t.body : t.body));
              mark();
            }}
            options={[{ value: "", label: "Umetni predložak…" }, ...templates.map((t) => ({ value: t.id, label: t.name }))]}
          />
        </Field>
      </div>
      <GB title="Anamneza">
        <Field label="Sadašnja bolest"><Area value={presentIllness} onChange={(v) => { setPresent(v); mark(); }} /></Field>
        <Field label="Ranije bolesti"><Area value={pastIllness} onChange={(v) => { setPast(v); mark(); }} /></Field>
        <Field label="Alergije"><Area value={allergies} onChange={(v) => { setAll(v); mark(); }} rows={2} /></Field>
        <Field label="Obiteljska anamneza"><Area value={familyHistory} onChange={(v) => { setFam(v); mark(); }} rows={2} /></Field>
      </GB>
      <GB title="Klinički nalaz">
        <Area value={clinicalFinding} onChange={(v) => { setFind(v); mark(); }} rows={4} />
        <Field label="Dodatne napomene"><Area value={clinicalNotes} onChange={(v) => { setNotes(v); mark(); }} rows={2} /></Field>
      </GB>
      <GB title="Dijagnoze">
        <Field label="Pretraživanje MKB-10"><Txt value={mkbQ} onChange={setMkbQ} /></Field>
        <Btn
          onClick={() =>
            void run(setErrors, async () => {
              const codes = await useWm.getState().openModal("frmDiagnosisSelection");
              if (!codes) return;
              const add = codes.split(",").filter(Boolean).map((code) => {
                const m = db.mkb.find((x) => x.code === code);
                return m ? { code: m.code, name: m.name, type: "glavna" as const } : null;
              }).filter((x): x is { code: string; name: string; type: "glavna" } => !!x);
              setDx((d) => {
                const have = new Set(d.map((x) => x.code));
                return [...d, ...add.filter((a) => !have.has(a.code))];
              });
              mark();
            })
          }
        >
          Odaberi dijagnozu
        </Btn>
        {mkbQ.trim() ? (
          <DataGrid
            columns={[
              { key: "c", title: "Šifra", value: (r) => r.code },
              { key: "n", title: "Naziv", value: (r) => r.name },
            ]}
            rows={db.mkb.filter((m) => (m.code + m.name).toLowerCase().includes(mkbQ.toLowerCase())).slice(0, 8).map((m) => ({ id: m.code, ...m }))}
            onOpen={(r) => {
              setDx((d) => (d.some((x) => x.code === r.code) ? d : [...d, { code: r.code, name: r.name, type: d.length ? "sporedna" : "glavna" }]));
              mark();
            }}
          />
        ) : null}
        <DataGrid
          columns={[
            { key: "c", title: "Šifra", value: (r) => r.code },
            { key: "n", title: "Naziv", value: (r) => r.name },
            { key: "t", title: "Vrsta", value: (r) => r.type },
          ]}
          rows={dx.map((d) => ({ id: d.code, ...d }))}
          onOpen={(r) => setDx((d) => d.filter((x) => x.code !== r.id))}
        />
        <p className="hint">Dvostruki klik na odabranu dijagnozu uklanja je.</p>
      </GB>
      <GB title="Terapija">
        <Area value={therapyText} onChange={(v) => { setThText(v); mark(); }} rows={3} />
        <div className="cols">
          <Field label="Lijek"><Txt value={drug.drugName} onChange={(v) => setDrug({ ...drug, drugName: v })} /></Field>
          <Field label="Doza"><Txt value={drug.dose} onChange={(v) => setDrug({ ...drug, dose: v })} /></Field>
          <Field label="Put"><Cmb value={drug.route} onChange={(v) => setDrug({ ...drug, route: v })} options={["per os", "i.v.", "i.m.", "s.c.", "inhalacija", "lokalno"].map((v) => ({ value: v, label: v }))} /></Field>
          <Field label="Učestalost"><Txt value={drug.frequency} onChange={(v) => setDrug({ ...drug, frequency: v })} /></Field>
        </div>
        <Btn
          onClick={() =>
            void run(setErrors, async () => {
              const picked = await useWm.getState().openModal("frmSelectMedication");
              if (!picked) return;
              const atc = db.atc.find((a) => a.id === picked) ?? db.atc.find((a) => a.code === picked);
              if (atc) setDrug((d) => ({ ...d, atcCode: atc.code, drugName: atc.name }));
            })
          }
        >
          Odaberi iz ATC šifrarnika
        </Btn>
        <Btn
          onClick={() => {
            if (!drug.drugName.trim()) {
              setErrors(["Upišite naziv lijeka."]);
              return;
            }
            setDrafts((d) => [...d, drug]);
            setThText((t) => (t ? t + "\n" : "") + `${drug.drugName} ${drug.dose}, ${drug.route}, ${drug.frequency}`.trim());
            setDrug({ atcCode: "", drugName: "", dose: "", route: "per os", frequency: "", times: "", startDate: todayISO(), endDate: "" });
            mark();
          }}
        >
          Dodaj lijek
        </Btn>
        {drafts.length ? <div>Za spremiti: {drafts.map((d) => d.drugName).join(", ")}</div> : null}
      </GB>
      <GB title="Preporuka">
        <Area value={recommendation} onChange={(v) => { setRec(v); mark(); }} rows={3} />
      </GB>
      <GB title="Laboratorij">
        <Field label="Nalaz pacijenta">
          <Cmb
            value={labPick}
            onChange={setLabPick}
            options={[{ value: "", label: "— odaberite laboratorijski nalaz —" }, ...db.labRequests.filter((r) => r.patientId === patientId && (r.status === "završen" || r.status === "poslan")).map((r) => ({ value: r.id, label: `${r.id} · ${fmtDate(r.at)} · ${r.status}` }))]}
          />
        </Field>
        <Btn
          onClick={() => {
            const line = labFindingLine(db, labPick);
            if (!line) {
              setErrors(["Odabrani laboratorijski nalaz nema upisanih rezultata."]);
              return;
            }
            setFind((v) => (v.trim() ? `${v.trim()}\n${line}` : line));
            mark();
            setErrors([]);
          }}
        >
          Uvedi u trenutni klinički nalaz
        </Btn>
        <Btn onClick={() => useWm.getState().open("frmLaboratoryRequestDetails", { patientId, doctorId })}>Novi laboratorijski zahtjev</Btn>
        <DataGrid
          columns={[
            { key: "i", title: "Zahtjev", value: (r) => r.id },
            { key: "s", title: "Status", value: (r) => r.status },
            { key: "d", title: "Datum", value: (r) => fmtDateTime(r.at) },
          ]}
          rows={db.labRequests.filter((r) => r.patientId === patientId)}
          onOpen={(r) => useWm.getState().open("frmLaboratoryResults", { requestId: r.id })}
        />
      </GB>
    </FormShell>
  );
}

export function FrmMedicalReport({ windowId, params }: FormProps) {
  const db = useDb();
  const e = db.examinations.find((x) => x.id === params.examinationId);
  if (!e) return <FormShell><p>Nalaz nije pronađen.</p></FormShell>;
  const dx = db.diagnoses.filter((d) => d.examinationId === e.id);
  const role = useSession()?.role;
  return (
    <FormShell
      commands={
        <>
          {role && can(role, "clinic.exam") ? (
            <Btn onClick={() => useWm.getState().open("frmMedicalExamination", { examinationId: e.id, patientId: e.patientId, visitId: e.visitId })}>Uredi</Btn>
          ) : null}
          <Btn onClick={() => useWm.getState().open("frmPrintPreview", { kind: "exam", id: e.id })}>Ispis</Btn>
          <Btn onClick={() => useWm.getState().open("frmPatientCard", { patientId: e.patientId })}>Karton</Btn>
          <Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>
        </>
      }
    >
      <div className="idbar">
        <b>{patName(db, e.patientId)}</b>
        <span>{e.number}</span>
        <span>{fmtDateTime(e.at)}</span>
        <span>{empName(db, e.doctorId)}</span>
        <span>{e.status}</span>
      </div>
      <GB title="Anamneza"><div style={{ whiteSpace: "pre-wrap" }}>{e.presentIllness}</div></GB>
      <GB title="Ranije bolesti"><div style={{ whiteSpace: "pre-wrap" }}>{e.pastIllness || "—"}</div></GB>
      <GB title="Alergije"><div>{e.allergies || "—"}</div></GB>
      <GB title="Klinički nalaz"><div style={{ whiteSpace: "pre-wrap" }}>{e.clinicalFinding}</div></GB>
      <GB title="Dijagnoze">{dx.map((d) => <div key={d.id}>{d.mkbCode} {d.name} ({d.type})</div>)}</GB>
      <GB title="Terapija"><div style={{ whiteSpace: "pre-wrap" }}>{e.therapyText || "—"}</div></GB>
      <GB title="Preporuka"><div style={{ whiteSpace: "pre-wrap" }}>{e.recommendation || "—"}</div></GB>
    </FormShell>
  );
}

export function FrmReferralManagement({ windowId }: FormProps) {
  return <ReferralTable windowId={windowId} />;
}
export function FrmReferralList({ windowId, params }: FormProps) {
  return <ReferralTable windowId={windowId} patientId={params.patientId} />;
}

function ReferralTable({ windowId, patientId }: { windowId: string; patientId?: string }) {
  const db = useDb();
  const [status, setStatus] = useState("");
  const [sel, setSel] = useState<string | null>(null);
  const rows = db.referrals.filter((r) => (!patientId || r.patientId === patientId) && (!status || r.status === status));
  return (
    <FormShell
      commands={
        <>
          <Btn onClick={() => useWm.getState().open("frmReferralCreate", { patientId: patientId ?? "" })}>Nova</Btn>
          <Btn disabled={!sel} onClick={() => sel && useWm.getState().open("frmReferralDetails", { referralId: sel })}>Pregled</Btn>
          <Btn disabled={!sel} onClick={() => sel && useWm.getState().open("frmReferralPrint", { referralId: sel })}>Ispis</Btn>
          <Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>
        </>
      }
    >
      <Field label="Status">
        <Cmb value={status} onChange={setStatus} options={[{ value: "", label: "Sve" }, { value: "izdana", label: "Izdana" }, { value: "realizirana", label: "Realizirana" }, { value: "otkazana", label: "Otkazana" }]} />
      </Field>
      <DataGrid
        columns={[
          { key: "i", title: "Broj", value: (r) => r.id },
          { key: "p", title: "Pacijent", value: (r) => patName(db, r.patientId) },
          { key: "d", title: "Datum", value: (r) => fmtDateTime(r.issuedAt) },
          { key: "o", title: "Odjel", value: (r) => db.departments.find((d) => d.id === r.toDepartmentId)?.name ?? "" },
          { key: "l", title: "Uputio", value: (r) => empName(db, r.fromDoctorId) },
          { key: "s", title: "Status", value: (r) => r.status },
        ]}
        rows={rows}
        selected={sel}
        onSelect={(r) => setSel(r.id)}
        onOpen={(r) => useWm.getState().open("frmReferralDetails", { referralId: r.id })}
      />
    </FormShell>
  );
}

export function FrmReferralCreate({ windowId, params }: FormProps) {
  const db = useDb();
  const session = useSession();
  const existing = db.referrals.find((r) => r.id === params.referralId);
  const mine = assignedClinics(db, session);
  const myClinics = db.clinics.filter((c) => c.active && (session?.role === "administrator" || inScope(mine, c.id)));
  const [patientId, setPatientId] = useState(params.patientId || existing?.patientId || "");
  const fromDoctorId = session?.role === "lijecnik" ? session.employeeId : existing?.fromDoctorId || session?.employeeId || "";
  const [fromClinicId, setClinic] = useState(params.fromClinicId || existing?.fromClinicId || myClinics[0]?.id || "");
  const [kind, setKind] = useState<"ambulanta" | "hospitalizacija">(existing?.kind || "ambulanta");
  const [toDepartmentId, setDept] = useState(existing?.toDepartmentId || "");
  const [toKlinikaId, setKlinika] = useState(db.departments.find((d) => d.id === existing?.toDepartmentId)?.klinikaId || "");
  const [toClinicId, setToClinic] = useState(existing?.toClinicId || "");
  const [toDoctorId, setTo] = useState(existing?.toDoctorId || "");
  const [reason, setReason] = useState(existing?.reason || "");
  const [diagnosisCode, setCode] = useState(params.diagnosisCode || existing?.diagnosisCode || "");
  const [diagnosisName, setName] = useState(params.diagnosisName || existing?.diagnosisName || "");
  const [note, setNote] = useState(existing?.note || "");
  const [errors, setErrors] = useState<string[]>([]);
  const [dirty, setDirty] = useState(false);
  useDirtyFlag(windowId, dirty);
  const patient = db.patients.find((p) => p.id === patientId);
  return (
    <FormShell
      commands={
        <>
          <Btn
            primary
            onClick={() =>
              void run(setErrors, async () => {
                const id = useBis.getState().saveReferral({ id: existing?.id, patientId, fromDoctorId, fromClinicId, toDepartmentId: kind === "hospitalizacija" ? toDepartmentId : "", toClinicId: kind === "ambulanta" ? toClinicId : "", toDoctorId, reason, diagnosisCode, diagnosisName, note, kind });
                setDirty(false);
                await saved("Uputnica je spremljena.");
                dismiss(windowId);
                useWm.getState().open("frmReferralPrint", { referralId: id });
              })
            }
          >
            Spremi
          </Btn>
          <Btn onClick={() => existing && useWm.getState().open("frmReferralPrint", { referralId: existing.id })} disabled={!existing}>Ispiši</Btn>
          <Btn onClick={() => existing && useWm.getState().open("frmReferralDetails", { referralId: existing.id })} disabled={!existing}>Pregled</Btn>
          <Btn onClick={() => dismiss(windowId)}>Odustani</Btn>
        </>
      }
    >
      <ErrBox errors={errors} />
      <Field label="Pacijent">
        <span className="num">
          <Txt value={patient ? `${patient.lastName} ${patient.firstName}` : ""} readOnly />
          <Btn onClick={() => void useWm.getState().openModal("frmSelectPatient").then((id) => id && (setPatientId(id), setDirty(true)))}>Odaberi</Btn>
        </span>
      </Field>
      <Field label="Liječnik koji upućuje">
        <Txt value={empName(db, fromDoctorId)} readOnly />
      </Field>
      <Field label="Ambulanta">
        <span className="num" style={{ width: "100%" }}>
          <Txt readOnly value={db.clinics.find((c) => c.id === fromClinicId)?.name ?? ""} />
          <Btn onClick={() => void useWm.getState().openModal("frmSelectClinic", { ids: myClinics.map((c) => c.id).join(",") }).then((id) => { if (id) { setClinic(id); setDirty(true); } })}>Odaberi</Btn>
        </span>
      </Field>
      <Field label="Vrsta">
        <Radios name={"refkind" + windowId} value={kind} onChange={(v) => { setKind(v as "ambulanta" | "hospitalizacija"); setDirty(true); }} options={[{ value: "ambulanta", label: "Ambulantna" }, { value: "hospitalizacija", label: "Za hospitalizaciju" }]} />
      </Field>
      {kind === "ambulanta" ? (
        <Field label="Odredišna ambulanta">
          <span className="num" style={{ width: "100%" }}>
            <Txt readOnly value={db.clinics.find((c) => c.id === toClinicId)?.name ?? ""} />
            <Btn onClick={() => void useWm.getState().openModal("frmSelectClinic").then((id) => { if (id) { setToClinic(id); setTo(""); setDirty(true); } })}>Odaberi</Btn>
          </span>
        </Field>
      ) : (
        <>
          <Field label="Klinika">
            <span className="num" style={{ width: "100%" }}>
              <Txt readOnly value={db.klinike.find((k) => k.id === toKlinikaId)?.name ?? ""} />
              <Btn onClick={() => void useWm.getState().openModal("frmSelectKlinika").then((id) => { if (id) { setKlinika(id); setDept(""); setTo(""); setDirty(true); } })}>Odaberi</Btn>
            </span>
          </Field>
          <Field label="Odredišni odjel">
            <span className="num" style={{ width: "100%" }}>
              <Txt readOnly value={db.departments.find((d) => d.id === toDepartmentId)?.name ?? ""} />
              <Btn disabled={!toKlinikaId} onClick={() => void useWm.getState().openModal("frmSelectDepartment", { klinikaId: toKlinikaId }).then((id) => { if (id) { setDept(id); setTo(""); setDirty(true); } })}>Odaberi</Btn>
            </span>
          </Field>
        </>
      )}
      <Field label="Odredišni liječnik (nije obavezan)">
        <Cmb
          value={toDoctorId}
          onChange={(v) => { setTo(v); setDirty(true); }}
          options={[{ value: "", label: "— bez odredišnog liječnika —" }, ...(kind === "ambulanta" && toClinicId ? doctorsInClinic(db, toClinicId) : toDepartmentId ? doctorsInDept(db, toDepartmentId) : []).map((e) => ({ value: e.id, label: empName(db, e.id) }))]}
        />
      </Field>
      <Field label="Dijagnoza">
        <span className="num">
          <Txt value={diagnosisCode ? `${diagnosisCode} ${diagnosisName}` : ""} readOnly />
          <Btn
            onClick={() =>
              void useWm.getState().openModal("frmSelectDiagnosis").then((code) => {
                if (!code) return;
                const m = db.mkb.find((x) => x.code === code);
                if (m) {
                  setCode(m.code);
                  setName(m.name);
                  setDirty(true);
                }
              })
            }
          >
            MKB
          </Btn>
        </span>
      </Field>
      <Field label="Razlog upućivanja"><Area value={reason} onChange={(v) => { setReason(v); setDirty(true); }} /></Field>
      <Field label="Napomena"><Area value={note} onChange={(v) => { setNote(v); setDirty(true); }} rows={2} /></Field>
      <Field label="Datum izdavanja"><Txt value={existing ? fmtDateTime(existing.issuedAt) : "bit će upisan pri spremanju"} readOnly /></Field>
    </FormShell>
  );
}

export function FrmReferralDetails({ windowId, params }: FormProps) {
  const db = useDb();
  const r = db.referrals.find((x) => x.id === params.referralId);
  const [errors, setErrors] = useState<string[]>([]);
  if (!r) return <FormShell><p>Uputnica nije pronađena.</p></FormShell>;
  return (
    <FormShell
      commands={
        <>
          <Btn onClick={() => useWm.getState().open("frmReferralCreate", { referralId: r.id })}>Uredi</Btn>
          <Btn onClick={() => useWm.getState().open("frmReferralPrint", { referralId: r.id })}>Ispis</Btn>
          <Btn onClick={() => void run(setErrors, async () => { useBis.getState().setReferralStatus(r.id, "realizirana"); await saved("Uputnica je realizirana."); })}>Realiziraj</Btn>
          <Btn onClick={() => void run(setErrors, async () => { useBis.getState().setReferralStatus(r.id, "otkazana"); await saved("Uputnica je otkazana."); })}>Otkaži</Btn>
          <Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>
        </>
      }
    >
      <ErrBox errors={errors} />
      <GB title={r.id}>
        <div>Pacijent: {patName(db, r.patientId)}</div>
        <div>Datum: {fmtDateTime(r.issuedAt)}</div>
        <div>Upućuje: {empName(db, r.fromDoctorId)} · REF {r.refNo || r.id}</div>
        <div>Vrsta: {r.kind || "ambulanta"}</div>
        <div>Ambulanta: {db.clinics.find((c) => c.id === r.fromClinicId)?.name ?? "—"}</div>
        <div>Odredište: {r.toClinicId ? (db.clinics.find((c) => c.id === r.toClinicId)?.name ?? "—") : (db.departments.find((d) => d.id === r.toDepartmentId)?.name ?? "—")}</div>
        <div>Liječnik: {r.toDoctorId ? empName(db, r.toDoctorId) : "—"}</div>
        <div>Dijagnoza: {r.diagnosisCode} {r.diagnosisName}</div>
        <div>Status: {r.status}</div>
        <div style={{ whiteSpace: "pre-wrap" }}>Razlog: {r.reason}</div>
        <div>Napomena: {r.note || "—"}</div>
      </GB>
    </FormShell>
  );
}

export function FrmReferralPrint({ params }: FormProps) {
  return <PrintHost kind="referral" id={params.referralId ?? ""} />;
}

export function PrintHost({ kind, id }: { kind: string; id: string }) {
  const doc = useMemo(() => null, []);
  void doc;
  return (
    <FormShell commands={<Btn primary onClick={() => useWm.getState().open("frmPrintPreview", { kind, id })}>Otvori pregled ispisa</Btn>}>
      <p>Ispis obrasca {kind} {id}. Otvorite pregled za papir A4.</p>
      <Btn onClick={() => useWm.getState().open("frmPrintPreview", { kind, id })}>Pregled</Btn>
    </FormShell>
  );
}
