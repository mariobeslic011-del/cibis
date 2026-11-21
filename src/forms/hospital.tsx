import { useState } from "react";
import { assignedDepts, bedName, deptName, doctorsInDept, empName, findReferral, fmtDate, fmtDateTime, inScope, patName, roomName, todayISO } from "@/bis/helpers";
import { useBis, useDb, useSession } from "@/bis/store";
import type { FormProps, Therapy } from "@/bis/types";
import { dismiss, useWm } from "@/bis/wm";
import { Area, Btn, Check, Cmb, DataGrid, ErrBox, Field, FormShell, GB, Txt } from "@/ui/controls";
import { confirm, run, saved, useDirtyFlag } from "@/ui/run";

function localStamp(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

function toLocal(iso: string) {
  if (!iso) return localStamp();
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 16);
  return localStamp(d);
}

const ROUTES = ["per os", "i.v.", "i.m.", "s.c.", "inhalacija", "lokalno"];

export function FrmHospitalizationMain({ windowId, params }: FormProps) {
  const db = useDb();
  const h = db.hospitalizations.find((x) => x.id === params.hospitalizationId);
  const open = useWm.getState().open;
  if (!h) {
    const rows = db.hospitalizations;
    return (
      <FormShell commands={<Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>}>
        <p>Odaberite hospitalizaciju ili otvorite prijem.</p>
        <div className="cmdbar" style={{ border: "none", padding: "4px 0" }}>
          <Btn primary onClick={() => open("frmHospitalAdmission")}>Novi prijem</Btn>
          <Btn onClick={() => open("frmHospitalizedPatients")}>Trenutačno hospitalizirani</Btn>
        </div>
        <div className="grow">
          <DataGrid
            columns={[
              { key: "p", title: "Pacijent", value: (r) => patName(db, r.patientId) },
              { key: "o", title: "Odjel", value: (r) => deptName(db, r.departmentId) },
              { key: "k", title: "Krevet", value: (r) => `${roomName(db, r.roomId)}/${bedName(db, r.bedId)}` },
              { key: "d", title: "Prijem", value: (r) => fmtDateTime(r.admittedAt) },
              { key: "s", title: "Status", value: (r) => r.status },
            ]}
            rows={rows}
            onOpen={(r) => open("frmHospitalizationMain", { hospitalizationId: r.id }, `Hospitalizacija — ${patName(db, r.patientId)}`)}
          />
        </div>
      </FormShell>
    );
  }
  const pid = h.patientId;
  return (
    <FormShell commands={<Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>}>
      <div className="idbar">
        <div>
          <b>{patName(db, pid)}</b>
          <div>{h.id} · {h.status} · prijem {fmtDateTime(h.admittedAt)}</div>
        </div>
      </div>
      <GB title="Smještaj">
        <div>{deptName(db, h.departmentId)} · soba {roomName(db, h.roomId)} · krevet {bedName(db, h.bedId)}</div>
        <div>Liječnik: {empName(db, h.doctorId)}</div>
        <div>Dijagnoza: {h.diagnosisCode} {h.diagnosisName}</div>
        <div>Razlog: {h.reason}</div>
        <div>Uputnica: {h.referralId ? (db.referrals.find((r) => r.id === h.referralId)?.refNo || h.referralId) : "nije upisana — otpust nije moguć"}</div>
        {h.note ? <div>Napomena: {h.note}</div> : null}
      </GB>
      <div className="cmdbar" style={{ border: "none" }}>
        <Btn onClick={() => open("frmPatientCard", { patientId: pid })}>Karton</Btn>
        <Btn onClick={() => open("frmTemperatureChart", { hospitalizationId: h.id })}>Temperaturna lista</Btn>
        <Btn onClick={() => open("frmVitalSignsEntry", { hospitalizationId: h.id })}>Vitalni znakovi</Btn>
        <Btn onClick={() => open("frmTherapyManagement", { patientId: pid, hospitalizationId: h.id })}>Terapije</Btn>
        <Btn onClick={() => open("frmTherapyAdministration", { hospitalizationId: h.id })}>Primjena</Btn>
        <Btn onClick={() => open("frmDailyReport", { hospitalizationId: h.id })}>Dnevno izvješće</Btn>
        <Btn onClick={() => open("frmBedAssignment", { hospitalizationId: h.id })}>Premjesti krevet</Btn>
        <Btn onClick={() => open("frmDischargeSummary", { hospitalizationId: h.id })}>Otpusno pismo</Btn>
        <Btn onClick={() => open("frmPatientDischarge", { hospitalizationId: h.id })}>Otpust</Btn>
      </div>
    </FormShell>
  );
}

export function FrmHospitalAdmission({ windowId, params }: FormProps) {
  const db = useDb();
  const session = useSession();
  const [patientId, setPatientId] = useState(params.patientId ?? "");
  const [departmentId, setDepartmentId] = useState(db.departments.find((d) => d.active && d.code !== "LAB")?.id ?? "");
  const [doctorId, setDoctorId] = useState(params.doctorId || (session?.role === "lijecnik" ? session.employeeId : ""));
  const [roomId, setRoomId] = useState("");
  const [bedId, setBedId] = useState("");
  const [reason, setReason] = useState("");
  const [diagnosisCode, setDiagnosisCode] = useState(params.diagnosisCode ?? "");
  const [diagnosisName, setDiagnosisName] = useState(params.diagnosisName ?? "");
  const [note, setNote] = useState("");
  const [noReferral, setNoReferral] = useState(false);
  const [refNo, setRefNo] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [dirty, setDirty] = useState(false);
  useDirtyFlag(windowId, dirty);
  const patient = db.patients.find((p) => p.id === patientId);
  const rooms = db.rooms.filter((r) => r.departmentId === departmentId);
  const beds = db.beds.filter((b) => b.roomId === roomId && (b.status === "slobodan" || b.status === "rezerviran"));
  const depts = assignedDepts(db, session);
  const deptOptions = db.departments.filter((d) => d.active && d.code !== "LAB" && inScope(depts, d.id));
  const doctors = doctorsInDept(db, departmentId);
  return (
    <FormShell
      commands={
        <>
          <Btn
            primary
            onClick={() =>
              void run(setErrors, async () => {
                const id = useBis.getState().admitHospital({
                  patientId,
                  departmentId,
                  doctorId,
                  roomId,
                  bedId,
                  reason,
                  diagnosisCode,
                  diagnosisName,
                  note,
                  noReferral,
                  referralRef: refNo,
                });
                setDirty(false);
                await saved("Pacijent je primljen na odjel.");
                dismiss(windowId);
                useWm.getState().open("frmHospitalizationMain", { hospitalizationId: id }, `Hospitalizacija — ${patName(useBis.getState().db, patientId)}`);
              })
            }
          >
            Primi
          </Btn>
          <Btn onClick={() => dismiss(windowId)}>Odustani</Btn>
        </>
      }
    >
      <ErrBox errors={errors} />
      <Field label="Pacijent">
        <span className="num" style={{ width: "100%" }}>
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
      <Field label="Odjel">
        <Cmb
          value={departmentId}
          onChange={(v) => {
            setDepartmentId(v);
            setRoomId("");
            setBedId("");
            setDirty(true);
          }}
          options={deptOptions.map((d) => ({ value: d.id, label: d.name }))}
        />
      </Field>
      <Field label="Liječnik">
        <Cmb value={doctorId} onChange={(v) => { setDoctorId(v); setDirty(true); }} options={[{ value: "", label: "— odaberite —" }, ...doctors.map((e) => ({ value: e.id, label: `${e.title} ${e.lastName} ${e.firstName}`.trim() }))]} />
      </Field>
      <Field label="Soba">
        <Cmb value={roomId} onChange={(v) => { setRoomId(v); setBedId(""); setDirty(true); }} options={[{ value: "", label: "— odaberite —" }, ...rooms.map((r) => ({ value: r.id, label: `${r.code} · ${r.description}` }))]} />
      </Field>
      <Field label="Krevet">
        <Cmb value={bedId} onChange={(v) => { setBedId(v); setDirty(true); }} options={[{ value: "", label: beds.length ? "— odaberite —" : "Nema slobodnih" }, ...beds.map((b) => ({ value: b.id, label: `${b.code} (${b.status})` }))]} />
      </Field>
      <Field label="Dijagnoza">
        <span className="num" style={{ width: "100%" }}>
          <Txt value={diagnosisCode ? `${diagnosisCode} ${diagnosisName}` : ""} readOnly />
          <Btn
            onClick={() =>
              void run(setErrors, async () => {
                const code = await useWm.getState().openModal("frmSelectDiagnosis");
                if (!code) return;
                const mkb = useBis.getState().db.mkb.find((m) => m.code === code);
                if (mkb) {
                  setDiagnosisCode(mkb.code);
                  setDiagnosisName(mkb.name);
                  setDirty(true);
                }
              })
            }
          >
            MKB-10
          </Btn>
        </span>
      </Field>
      <Field label="Razlog prijema"><Area value={reason} onChange={(v) => { setReason(v); setDirty(true); }} rows={3} /></Field>
      <Field label="Napomena"><Area value={note} onChange={(v) => { setNote(v); setDirty(true); }} rows={2} /></Field>
      <Check label="Prijem bez uputnice (REF se mora upisati prije otpusta)" checked={noReferral} onChange={(v) => { setNoReferral(v); setDirty(true); }} />
      {noReferral ? null : (
        <Field label="REF uputnice">
          <span className="num">
            <Txt value={refNo} onChange={(v) => { setRefNo(v); setDirty(true); }} />
            <Btn
              onClick={() => {
                const r = findReferral(db, refNo);
                if (!r || (r.kind || "ambulanta") !== "hospitalizacija") {
                  setErrors(["Uputnica za hospitalizaciju nije pronađena."]);
                  return;
                }
                setPatientId(r.patientId);
                if (r.toDepartmentId) setDepartmentId(r.toDepartmentId);
                if (r.toDoctorId) setDoctorId(r.toDoctorId);
                if (r.reason) setReason(r.reason);
                if (r.diagnosisCode) {
                  setDiagnosisCode(r.diagnosisCode);
                  setDiagnosisName(r.diagnosisName);
                }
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

export function FrmHospitalizedPatients({ windowId }: FormProps) {
  const db = useDb();
  const session = useSession();
  const depts = assignedDepts(db, session);
  const [status, setStatus] = useState("aktivna");
  const [dept, setDept] = useState("mine");
  const ordered = [
    ...db.departments.filter((d) => d.active && inScope(depts, d.id)),
    ...db.departments.filter((d) => d.active && !inScope(depts, d.id)),
  ];
  const rows = db.hospitalizations.filter((h) => {
    if (status && h.status !== status) return false;
    if (dept === "mine") return inScope(depts, h.departmentId);
    if (dept === "all" || !dept) return true;
    return h.departmentId === dept;
  });
  return (
    <FormShell
      commands={
        <>
          <Btn onClick={() => useWm.getState().open("frmHospitalAdmission")}>Novi prijem</Btn>
          <Btn onClick={() => useWm.getState().open("frmReportHospital")}>Izvješće</Btn>
          <Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>
        </>
      }
    >
      <div className="cols">
        <Field label="Status">
          <Cmb value={status} onChange={setStatus} options={[{ value: "", label: "Svi" }, { value: "aktivna", label: "aktivna" }, { value: "otpušten", label: "otpušten" }]} />
        </Field>
        <Field label="Odjel">
          <Cmb
            value={dept}
            onChange={setDept}
            options={[
              { value: "mine", label: "Sve moje" },
              { value: "all", label: "Svi odjeli" },
              ...ordered.map((d) => ({ value: d.id, label: inScope(depts, d.id) ? d.name : `${d.name} (nije moj)` })),
            ]}
          />
        </Field>
      </div>
      <div className="grow">
        <DataGrid
          columns={[
            { key: "p", title: "Pacijent", value: (r) => patName(db, r.patientId) },
            { key: "o", title: "Odjel", value: (r) => deptName(db, r.departmentId) },
            { key: "s", title: "Soba", value: (r) => roomName(db, r.roomId) },
            { key: "k", title: "Krevet", value: (r) => bedName(db, r.bedId) },
            { key: "l", title: "Liječnik", value: (r) => empName(db, r.doctorId) },
            { key: "d", title: "Prijem", value: (r) => fmtDateTime(r.admittedAt) },
            { key: "dg", title: "Dijagnoza", value: (r) => `${r.diagnosisCode} ${r.diagnosisName}` },
            { key: "st", title: "Status", value: (r) => r.status },
          ]}
          rows={rows}
          onOpen={(r) => useWm.getState().open("frmHospitalizationMain", { hospitalizationId: r.id })}
        />
      </div>
    </FormShell>
  );
}

export function FrmWardOverview({ windowId }: FormProps) {
  const db = useDb();
  const depts = assignedDepts(db, useSession());
  const wards = db.departments.filter((d) => inScope(depts, d.id) && db.rooms.some((r) => r.departmentId === d.id));
  const [dept, setDept] = useState(wards[0]?.id ?? "");
  const rooms = db.rooms.filter((r) => r.departmentId === dept);
  return (
    <FormShell commands={<Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>}>
      <Field label="Odjel">
        <Cmb value={dept} onChange={setDept} options={wards.map((d) => ({ value: d.id, label: d.name }))} />
      </Field>
      {rooms.map((room) => {
        const beds = db.beds.filter((b) => b.roomId === room.id);
        return (
          <GB key={room.id} title={`Soba ${room.code} — ${room.description}`}>
            {beds.map((b) => {
              const stay = db.hospitalizations.find((h) => h.bedId === b.id && h.status === "aktivna");
              return (
                <div key={b.id} className="frow">
                  <span className="flbl">{b.code}</span>
                  <span className="fctl">
                    {b.status}
                    {stay ? ` — ${patName(db, stay.patientId)}` : ""}
                    {stay ? (
                      <Btn onClick={() => useWm.getState().open("frmHospitalizationMain", { hospitalizationId: stay.id })}>Otvori</Btn>
                    ) : null}
                  </span>
                </div>
              );
            })}
          </GB>
        );
      })}
      {!rooms.length ? <p>Nema soba na odjelu.</p> : null}
    </FormShell>
  );
}

export function FrmRoomOverview({ windowId }: FormProps) {
  const db = useDb();
  const rows = db.rooms.map((r) => {
    const beds = db.beds.filter((b) => b.roomId === r.id);
    return {
      id: r.id,
      code: r.code,
      dept: deptName(db, r.departmentId),
      cap: String(r.capacity),
      free: String(beds.filter((b) => b.status === "slobodan" || b.status === "rezerviran").length),
      occ: String(beds.filter((b) => b.status === "zauzet").length),
      desc: r.description,
    };
  });
  return (
    <FormShell commands={<><Btn onClick={() => useWm.getState().open("frmRoomManagement")}>Uredi sobe</Btn><Btn onClick={() => dismiss(windowId)}>Zatvori</Btn></>}>
      <div className="grow">
        <DataGrid
          columns={[
            { key: "d", title: "Odjel", value: (r) => r.dept },
            { key: "c", title: "Soba", value: (r) => r.code },
            { key: "k", title: "Kapacitet", value: (r) => r.cap },
            { key: "s", title: "Slobodno", value: (r) => r.free },
            { key: "z", title: "Zauzeto", value: (r) => r.occ },
            { key: "o", title: "Opis", value: (r) => r.desc },
          ]}
          rows={rows}
          onOpen={(r) => useWm.getState().open("frmWardOverview")}
        />
      </div>
    </FormShell>
  );
}

export function FrmBedAssignment({ windowId, params }: FormProps) {
  const db = useDb();
  const active = db.hospitalizations.filter((h) => h.status === "aktivna");
  const [hid, setHid] = useState(params.hospitalizationId || active[0]?.id || "");
  const hosp = db.hospitalizations.find((h) => h.id === hid);
  const [roomId, setRoomId] = useState(hosp?.roomId ?? "");
  const [bedId, setBedId] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const rooms = db.rooms.filter((r) => r.departmentId === hosp?.departmentId);
  const beds = db.beds.filter((b) => b.roomId === roomId && (b.id === hosp?.bedId || b.status === "slobodan" || b.status === "rezerviran"));
  return (
    <FormShell
      commands={
        <>
          <Btn
            primary
            disabled={!hosp}
            onClick={() =>
              void run(setErrors, async () => {
                if (!hosp) return;
                useBis.getState().moveBed(hosp.id, roomId, bedId);
                await saved("Pacijent je premješten.");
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
      <Field label="Hospitalizacija">
        <Cmb
          value={hid}
          onChange={(v) => {
            setHid(v);
            const next = db.hospitalizations.find((h) => h.id === v);
            setRoomId(next?.roomId ?? "");
            setBedId("");
          }}
          options={active.map((h) => ({ value: h.id, label: `${patName(db, h.patientId)} · ${deptName(db, h.departmentId)}` }))}
        />
      </Field>
      {hosp ? <p>Sada: soba {roomName(db, hosp.roomId)}, krevet {bedName(db, hosp.bedId)}. Premještaj je moguć samo unutar istog odjela.</p> : <p>Nema aktivne hospitalizacije.</p>}
      <Field label="Soba">
        <Cmb value={roomId} onChange={(v) => { setRoomId(v); setBedId(""); }} options={[{ value: "", label: "—" }, ...rooms.map((r) => ({ value: r.id, label: `${r.code} ${r.description}` }))]} />
      </Field>
      <Field label="Krevet">
        <Cmb value={bedId} onChange={setBedId} options={[{ value: "", label: "—" }, ...beds.map((b) => ({ value: b.id, label: `${b.code} (${b.status})` }))]} />
      </Field>
    </FormShell>
  );
}

export function FrmTemperatureChart({ windowId, params }: FormProps) {
  const db = useDb();
  const active = db.hospitalizations.filter((h) => h.status === "aktivna" || h.id === params.hospitalizationId);
  const [hid, setHid] = useState(params.hospitalizationId || active[0]?.id || "");
  const rows = db.vitals.filter((v) => v.hospitalizationId === hid).slice().sort((a, b) => a.at.localeCompare(b.at));
  const hosp = db.hospitalizations.find((h) => h.id === hid);
  return (
    <FormShell
      commands={
        <>
          <Btn disabled={!hid} onClick={() => useWm.getState().open("frmVitalSignsEntry", { hospitalizationId: hid })}>Novi unos</Btn>
          <Btn disabled={!hid} onClick={() => useWm.getState().open("frmPrintPreview", { kind: "vitals", id: hid })}>Ispis</Btn>
          <Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>
        </>
      }
    >
      <Field label="Boravak">
        <Cmb value={hid} onChange={setHid} options={active.map((h) => ({ value: h.id, label: `${patName(db, h.patientId)} · ${fmtDate(h.admittedAt)}` }))} />
      </Field>
      {hosp ? <p>{patName(db, hosp.patientId)} · {deptName(db, hosp.departmentId)} · {roomName(db, hosp.roomId)}/{bedName(db, hosp.bedId)}</p> : null}
      <div className="grow">
        <DataGrid
          columns={[
            { key: "t", title: "Vrijeme", value: (r) => fmtDateTime(r.at) },
            { key: "c", title: "°C", value: (r) => r.temperature },
            { key: "tl", title: "Tlak", value: (r) => `${r.systolic}/${r.diastolic}` },
            { key: "p", title: "Puls", value: (r) => r.pulse },
            { key: "r", title: "Disanje", value: (r) => r.respiration },
            { key: "o", title: "SpO2", value: (r) => r.spo2 },
            { key: "n", title: "Napomena", value: (r) => r.note },
            { key: "e", title: "Unio", value: (r) => empName(db, r.employeeId) },
          ]}
          rows={rows}
          onOpen={(r) => useWm.getState().open("frmVitalSignsEntry", { hospitalizationId: hid, vitalId: r.id })}
        />
      </div>
    </FormShell>
  );
}

export function FrmVitalSignsEntry({ windowId, params }: FormProps) {
  const db = useDb();
  const existing = db.vitals.find((v) => v.id === params.vitalId);
  const active = db.hospitalizations.filter((h) => h.status === "aktivna" || h.id === params.hospitalizationId || h.id === existing?.hospitalizationId);
  const [hid, setHid] = useState(existing?.hospitalizationId || params.hospitalizationId || active[0]?.id || "");
  const [at, setAt] = useState(existing ? toLocal(existing.at) : localStamp());
  const [temperature, setTemperature] = useState(existing?.temperature ?? "");
  const [systolic, setSys] = useState(existing?.systolic ?? "");
  const [diastolic, setDia] = useState(existing?.diastolic ?? "");
  const [pulse, setPulse] = useState(existing?.pulse ?? "");
  const [respiration, setResp] = useState(existing?.respiration ?? "");
  const [spo2, setSpo] = useState(existing?.spo2 ?? "");
  const [note, setNote] = useState(existing?.note ?? "");
  const [errors, setErrors] = useState<string[]>([]);
  const [dirty, setDirty] = useState(false);
  useDirtyFlag(windowId, dirty);
  function mark<T>(set: (v: T) => void) {
    return (v: T) => {
      set(v);
      setDirty(true);
    };
  }
  return (
    <FormShell
      commands={
        <>
          <Btn
            primary
            onClick={() =>
              void run(setErrors, async () => {
                useBis.getState().saveVital({
                  id: existing?.id,
                  hospitalizationId: hid,
                  at,
                  temperature,
                  systolic,
                  diastolic,
                  pulse,
                  respiration,
                  spo2,
                  note,
                });
                setDirty(false);
                await saved("Vitalni znakovi su spremljeni.");
                dismiss(windowId);
              })
            }
          >
            Spremi
          </Btn>
          {existing ? (
            <Btn
              onClick={() =>
                void run(setErrors, async () => {
                  if (!(await confirm("Obrisati ovaj unos?"))) return;
                  useBis.getState().deleteVital(existing.id);
                  setDirty(false);
                  dismiss(windowId);
                })
              }
            >
              Obriši
            </Btn>
          ) : null}
          <Btn onClick={() => dismiss(windowId)}>Odustani</Btn>
        </>
      }
    >
      <ErrBox errors={errors} />
      <Field label="Boravak">
        <Cmb value={hid} onChange={mark(setHid)} disabled={!!existing} options={active.map((h) => ({ value: h.id, label: `${patName(db, h.patientId)} · ${deptName(db, h.departmentId)}` }))} />
      </Field>
      <Field label="Datum i vrijeme"><Txt type="datetime-local" value={at} onChange={mark(setAt)} /></Field>
      <div className="cols">
        <Field label="Temperatura °C"><Txt value={temperature} onChange={mark(setTemperature)} /></Field>
        <Field label="Sistolički"><Txt value={systolic} onChange={mark(setSys)} /></Field>
        <Field label="Dijastolički"><Txt value={diastolic} onChange={mark(setDia)} /></Field>
        <Field label="Puls"><Txt value={pulse} onChange={mark(setPulse)} /></Field>
        <Field label="Disanje"><Txt value={respiration} onChange={mark(setResp)} /></Field>
        <Field label="SpO2"><Txt value={spo2} onChange={mark(setSpo)} /></Field>
      </div>
      <Field label="Napomena"><Area value={note} onChange={mark(setNote)} rows={2} /></Field>
    </FormShell>
  );
}

export function FrmTherapyManagement({ windowId, params }: FormProps) {
  const db = useDb();
  const [patientId, setPatientId] = useState(params.patientId ?? "");
  const [sel, setSel] = useState<string | null>(null);
  const [drugName, setDrug] = useState("");
  const [atcCode, setAtc] = useState("");
  const [dose, setDose] = useState("");
  const [route, setRoute] = useState("per os");
  const [frequency, setFreq] = useState("");
  const [times, setTimes] = useState("");
  const [startDate, setStart] = useState(todayISO());
  const [endDate, setEnd] = useState("");
  const [note, setNote] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [dirty, setDirty] = useState(false);
  useDirtyFlag(windowId, dirty);
  const rows = db.therapies.filter((t) => (!patientId || t.patientId === patientId) && (!params.hospitalizationId || !t.hospitalizationId || t.hospitalizationId === params.hospitalizationId));
  const patient = db.patients.find((p) => p.id === patientId);
  function load(t: Therapy) {
    setSel(t.id);
    setEditing(t.id);
    setPatientId(t.patientId);
    setDrug(t.drugName);
    setAtc(t.atcCode);
    setDose(t.dose);
    setRoute(t.route);
    setFreq(t.frequency);
    setTimes(t.times);
    setStart(t.startDate);
    setEnd(t.endDate);
    setNote(t.note);
    setDirty(false);
  }
  function blank() {
    setSel(null);
    setEditing(null);
    setDrug("");
    setAtc("");
    setDose("");
    setRoute("per os");
    setFreq("");
    setTimes("");
    setStart(todayISO());
    setEnd("");
    setNote("");
    setDirty(false);
  }
  return (
    <FormShell
      commands={
        <>
          <Btn
            primary
            onClick={() =>
              void run(setErrors, async () => {
                useBis.getState().saveTherapy({
                  id: editing ?? undefined,
                  patientId,
                  hospitalizationId: params.hospitalizationId ?? db.hospitalizations.find((h) => h.patientId === patientId && h.status === "aktivna")?.id ?? "",
                  examinationId: "",
                  atcCode,
                  drugName,
                  dose,
                  route,
                  frequency,
                  times,
                  startDate,
                  endDate,
                  note,
                });
                setDirty(false);
                await saved("Terapija je spremljena.");
                blank();
              })
            }
          >
            Spremi
          </Btn>
          <Btn onClick={blank}>Nova</Btn>
          <Btn
            disabled={!sel}
            onClick={() =>
              void run(setErrors, async () => {
                if (!sel) return;
                useBis.getState().setTherapyStatus(sel, "prekinuta");
                await saved("Terapija je prekinuta.");
              })
            }
          >
            Prekini
          </Btn>
          <Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>
        </>
      }
    >
      <ErrBox errors={errors} />
      <Field label="Pacijent">
        <span className="num" style={{ width: "100%" }}>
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
      <div className="grow">
        <DataGrid
          columns={[
            { key: "l", title: "Lijek", value: (r) => r.drugName },
            { key: "d", title: "Doza", value: (r) => r.dose },
            { key: "p", title: "Put", value: (r) => r.route },
            { key: "u", title: "Učestalost", value: (r) => r.frequency },
            { key: "s", title: "Od", value: (r) => fmtDate(r.startDate) },
            { key: "st", title: "Status", value: (r) => r.status },
          ]}
          rows={rows}
          selected={sel}
          onSelect={(r) => load(r)}
        />
      </div>
      <GB title={editing ? "Uređivanje" : "Nova terapija"}>
        <div className="cols">
          <Field label="Lijek"><Txt value={drugName} onChange={(v) => { setDrug(v); setDirty(true); }} /></Field>
          <Field label="Doza"><Txt value={dose} onChange={(v) => { setDose(v); setDirty(true); }} /></Field>
          <Field label="Put">
            <Cmb value={route} onChange={(v) => { setRoute(v); setDirty(true); }} options={ROUTES.map((r) => ({ value: r, label: r }))} />
          </Field>
          <Field label="Učestalost"><Txt value={frequency} onChange={(v) => { setFreq(v); setDirty(true); }} /></Field>
          <Field label="Termini"><Txt value={times} onChange={(v) => { setTimes(v); setDirty(true); }} placeholder="08:00, 20:00" /></Field>
          <Field label="ATC"><Txt value={atcCode} onChange={(v) => { setAtc(v); setDirty(true); }} /></Field>
          <Field label="Početak"><Txt type="date" value={startDate} onChange={(v) => { setStart(v); setDirty(true); }} /></Field>
          <Field label="Kraj"><Txt type="date" value={endDate} onChange={(v) => { setEnd(v); setDirty(true); }} /></Field>
        </div>
        <Btn
          onClick={() =>
            void run(setErrors, async () => {
              const code = await useWm.getState().openModal("frmSelectMedication");
              if (!code) return;
              const atc = useBis.getState().db.atc.find((a) => a.code === code);
              if (atc) {
                setAtc(atc.code);
                setDrug(atc.name);
                setDirty(true);
              }
            })
          }
        >
          Odaberi iz ATC
        </Btn>
        <Field label="Napomena"><Area value={note} onChange={(v) => { setNote(v); setDirty(true); }} rows={2} /></Field>
      </GB>
    </FormShell>
  );
}

export function FrmTherapyAdministration({ windowId, params }: FormProps) {
  const db = useDb();
  const rows = db.therapies.filter((t) => t.status === "aktivna" && (!params.hospitalizationId || t.hospitalizationId === params.hospitalizationId));
  const [sel, setSel] = useState<string | null>(rows[0]?.id ?? null);
  const [at, setAt] = useState(localStamp());
  const [note, setNote] = useState("");
  const [given, setGiven] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);
  const recent = db.therapyAdmins.filter((a) => !sel || a.therapyId === sel).slice(0, 12);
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
                useBis.getState().administerTherapy({ therapyId: sel, at, note, given });
                setNote("");
                await saved(given ? "Primjena je evidentirana." : "Zabilježeno je da terapija nije dana.");
              })
            }
          >
            Evidentiraj
          </Btn>
          <Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>
        </>
      }
    >
      <ErrBox errors={errors} />
      <div className="grow">
        <DataGrid
          columns={[
            { key: "p", title: "Pacijent", value: (r) => patName(db, r.patientId) },
            { key: "l", title: "Lijek", value: (r) => r.drugName },
            { key: "d", title: "Doza", value: (r) => `${r.dose} ${r.route}` },
            { key: "u", title: "Učestalost", value: (r) => r.frequency },
            { key: "t", title: "Termini", value: (r) => r.times },
          ]}
          rows={rows}
          selected={sel}
          onSelect={(r) => setSel(r.id)}
        />
      </div>
      <div className="cols">
        <Field label="Vrijeme"><Txt type="datetime-local" value={at} onChange={setAt} /></Field>
        <Field label="Napomena"><Txt value={note} onChange={setNote} /></Field>
      </div>
      <label className="check">
        <input type="checkbox" checked={given} onChange={(e) => setGiven(e.target.checked)} /> Terapija je dana
      </label>
      <GB title="Zadnje evidencije">
        {recent.length ? recent.map((a) => (
          <div key={a.id}>{fmtDateTime(a.at)} · {a.given ? "dano" : "nije dano"} · {empName(db, a.employeeId)} {a.note ? `· ${a.note}` : ""}</div>
        )) : <p>Nema evidencije.</p>}
      </GB>
    </FormShell>
  );
}

export function FrmDailyReport({ windowId, params }: FormProps) {
  const db = useDb();
  const existing = db.dailyReports.find((d) => d.id === params.reportId);
  const active = db.hospitalizations.filter((h) => h.status === "aktivna" || h.id === params.hospitalizationId || h.id === existing?.hospitalizationId);
  const [hid, setHid] = useState(existing?.hospitalizationId || params.hospitalizationId || active[0]?.id || "");
  const [date, setDate] = useState(existing?.date || todayISO());
  const [subjective, setSub] = useState(existing?.subjective ?? "");
  const [objective, setObj] = useState(existing?.objective ?? "");
  const [course, setCourse] = useState(existing?.course ?? "");
  const [plan, setPlan] = useState(existing?.plan ?? "");
  const [note, setNote] = useState(existing?.note ?? "");
  const [errors, setErrors] = useState<string[]>([]);
  const [dirty, setDirty] = useState(false);
  useDirtyFlag(windowId, dirty);
  const mark = (set: (v: string) => void) => (v: string) => {
    set(v);
    setDirty(true);
  };
  return (
    <FormShell
      commands={
        <>
          <Btn
            primary
            onClick={() =>
              void run(setErrors, async () => {
                const id = useBis.getState().saveDaily({
                  id: existing?.id,
                  hospitalizationId: hid,
                  patientId: db.hospitalizations.find((h) => h.id === hid)?.patientId ?? "",
                  date,
                  subjective,
                  objective,
                  course,
                  plan,
                  note,
                });
                setDirty(false);
                await saved("Dnevno izvješće je spremljeno.");
                useWm.getState().open("frmPrintPreview", { kind: "daily", id });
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
      <Field label="Boravak">
        <Cmb value={hid} onChange={mark(setHid)} disabled={!!existing} options={active.map((h) => ({ value: h.id, label: `${patName(db, h.patientId)} · ${deptName(db, h.departmentId)}` }))} />
      </Field>
      <Field label="Datum"><Txt type="date" value={date} onChange={mark(setDate)} /></Field>
      <Field label="Subjektivno"><Area value={subjective} onChange={mark(setSub)} rows={3} /></Field>
      <Field label="Objektivno"><Area value={objective} onChange={mark(setObj)} rows={3} /></Field>
      <Field label="Tijek"><Area value={course} onChange={mark(setCourse)} rows={3} /></Field>
      <Field label="Plan"><Area value={plan} onChange={mark(setPlan)} rows={2} /></Field>
      <Field label="Napomena"><Area value={note} onChange={mark(setNote)} rows={2} /></Field>
    </FormShell>
  );
}

export function FrmDischargeSummary({ windowId, params }: FormProps) {
  const db = useDb();
  const byStay = db.discharges.find((d) => d.hospitalizationId === params.hospitalizationId);
  const existing = db.discharges.find((d) => d.id === params.dischargeId) ?? byStay;
  const active = db.hospitalizations.filter((h) => h.status === "aktivna" || h.id === params.hospitalizationId || h.id === existing?.hospitalizationId);
  const [hid, setHid] = useState(existing?.hospitalizationId || params.hospitalizationId || active[0]?.id || "");
  const hosp = db.hospitalizations.find((h) => h.id === hid);
  const [reason, setReason] = useState(existing?.reason || hosp?.reason || "");
  const [anamnesis, setAn] = useState(existing?.anamnesis ?? "");
  const [admissionFinding, setAf] = useState(existing?.admissionFinding ?? "");
  const [course, setCourse] = useState(existing?.course ?? "");
  const [diagnostics, setDx] = useState(existing?.diagnostics ?? "");
  const [labSummary, setLab] = useState(existing?.labSummary ?? "");
  const [diagnosesText, setDg] = useState(existing?.diagnosesText || (hosp ? `${hosp.diagnosisCode} ${hosp.diagnosisName}` : ""));
  const [therapyText, setTh] = useState(existing?.therapyText ?? "");
  const [condition, setCond] = useState(existing?.condition ?? "");
  const [recommendations, setRec] = useState(existing?.recommendations ?? "");
  const [errors, setErrors] = useState<string[]>([]);
  const [dirty, setDirty] = useState(false);
  useDirtyFlag(windowId, dirty);
  const locked = !!existing?.confirmed;
  const mark = (set: (v: string) => void) => (v: string) => {
    set(v);
    setDirty(true);
  };
  return (
    <FormShell
      commands={
        <>
          <Btn
            primary
            disabled={locked}
            onClick={() =>
              void run(setErrors, async () => {
                const id = useBis.getState().saveDischarge({
                  id: existing?.id,
                  hospitalizationId: hid,
                  patientId: hosp?.patientId ?? "",
                  reason,
                  anamnesis,
                  admissionFinding,
                  course,
                  diagnostics,
                  labSummary,
                  diagnosesText,
                  therapyText,
                  condition,
                  recommendations,
                });
                setDirty(false);
                await saved(locked ? "Pismo je zaključano." : "Otpusno pismo je spremljeno.");
                useWm.getState().open("frmPrintPreview", { kind: "discharge", id });
              })
            }
          >
            Spremi
          </Btn>
          <Btn disabled={!existing} onClick={() => existing && useWm.getState().open("frmPrintPreview", { kind: "discharge", id: existing.id })}>Ispis</Btn>
          <Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>
        </>
      }
    >
      <ErrBox errors={errors} />
      {locked ? <p>Potvrđeno otpusno pismo je zaključano.</p> : null}
      <Field label="Boravak">
        <Cmb value={hid} onChange={mark(setHid)} disabled={!!existing} options={active.map((h) => ({ value: h.id, label: `${patName(db, h.patientId)} · ${fmtDate(h.admittedAt)}` }))} />
      </Field>
      <Field label="Razlog prijema"><Area value={reason} onChange={mark(setReason)} rows={2} /></Field>
      <Field label="Anamneza"><Area value={anamnesis} onChange={mark(setAn)} rows={2} /></Field>
      <Field label="Nalaz pri prijemu"><Area value={admissionFinding} onChange={mark(setAf)} rows={2} /></Field>
      <Field label="Tijek"><Area value={course} onChange={mark(setCourse)} rows={3} /></Field>
      <Field label="Dijagnostika"><Area value={diagnostics} onChange={mark(setDx)} rows={2} /></Field>
      <Field label="Laboratorij"><Area value={labSummary} onChange={mark(setLab)} rows={2} /></Field>
      <Field label="Dijagnoze"><Area value={diagnosesText} onChange={mark(setDg)} rows={2} /></Field>
      <Field label="Terapija"><Area value={therapyText} onChange={mark(setTh)} rows={2} /></Field>
      <Field label="Stanje pri otpustu"><Area value={condition} onChange={mark(setCond)} rows={2} /></Field>
      <Field label="Preporuke"><Area value={recommendations} onChange={mark(setRec)} rows={2} /></Field>
    </FormShell>
  );
}

export function FrmPatientDischarge({ windowId, params }: FormProps) {
  const db = useDb();
  const active = db.hospitalizations.filter((h) => h.status === "aktivna");
  const [hid, setHid] = useState(params.hospitalizationId || active[0]?.id || "");
  const [refNo, setRefNo] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const hosp = db.hospitalizations.find((h) => h.id === hid);
  const letter = db.discharges.find((d) => d.hospitalizationId === hid);
  return (
    <FormShell
      commands={
        <>
          <Btn
            primary
            disabled={!hosp}
            onClick={() =>
              void run(setErrors, async () => {
                if (!hosp) return;
                if (!(await confirm("Potvrditi otpust? Krevet će se osloboditi, a aktivne terapije završiti."))) return;
                useBis.getState().confirmDischarge(hosp.id);
                await saved("Pacijent je otpušten. Dokumentacija ostaje u kartonu.");
                dismiss(windowId);
              })
            }
          >
            Potvrdi otpust
          </Btn>
          <Btn onClick={() => hosp && useWm.getState().open("frmDischargeSummary", { hospitalizationId: hosp.id })}>Otpusno pismo</Btn>
          <Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>
        </>
      }
    >
      <ErrBox errors={errors} />
      <Field label="Boravak">
        <Cmb value={hid} onChange={setHid} options={active.map((h) => ({ value: h.id, label: `${patName(db, h.patientId)} · ${deptName(db, h.departmentId)}` }))} />
      </Field>
      {hosp && !hosp.referralId ? (
        <Field label="REF uputnice">
          <span className="num">
            <Txt value={refNo} onChange={setRefNo} />
            <Btn
              onClick={() =>
                void run(setErrors, async () => {
                  useBis.getState().linkHospitalReferral(hosp.id, refNo);
                  setRefNo("");
                  await saved("Uputnica za hospitalizaciju je upisana.");
                })
              }
            >
              Upiši
            </Btn>
          </span>
        </Field>
      ) : hosp?.referralId ? (
        <p>Uputnica: {db.referrals.find((r) => r.id === hosp.referralId)?.refNo || hosp.referralId}</p>
      ) : null}
      {hosp && !hosp.referralId ? <p>Otpust nije moguć dok se ne upiše REF uputnice za hospitalizaciju.</p> : null}
      {hosp ? (
        <GB title="Provjera">
          <div>Pacijent: {patName(db, hosp.patientId)}</div>
          <div>Krevet: {roomName(db, hosp.roomId)}/{bedName(db, hosp.bedId)}</div>
          <div>Otpusno pismo: {letter ? (letter.confirmed ? "potvrđeno" : "spremljeno, nije potvrđeno") : "nije spremljeno"}</div>
          <p>Otpust nije moguć dok otpusno pismo nije spremljeno.</p>
        </GB>
      ) : (
        <p>Nema aktivne hospitalizacije.</p>
      )}
    </FormShell>
  );
}
