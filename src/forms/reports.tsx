import { useState } from "react";
import { deptName, empName, fmtDate, fmtDateTime, patName, todayISO } from "@/bis/helpers";
import { useBis, useDb } from "@/bis/store";
import type { FormProps } from "@/bis/types";
import type { PrintDoc } from "@/bis/print";
import { dismiss, useWm } from "@/bis/wm";
import { Btn, Cmb, DataGrid, Field, FormShell, Txt } from "@/ui/controls";

function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return todayISO(d);
}

function inRange(iso: string, from: string, to: string) {
  const day = iso.slice(0, 10);
  if (from && day < from) return false;
  if (to && day > to) return false;
  return true;
}

function printGrid(title: string, headers: string[], rows: string[][]) {
  const db = useBis.getState().db;
  const doc: PrintDoc = {
    title,
    subtitle: db.settings.hospitalName,
    meta: [{ label: "Ustanova", value: `${db.settings.hospitalName}, ${db.settings.hospitalCity}` }],
    blocks: [],
    tables: [{ title, headers, rows }],
  };
  useWm.getState().setPrint(doc);
  useWm.getState().open("frmPrintPreview", { kind: "slot", id: "report" });
}

function Range({ from, to, setFrom, setTo }: { from: string; to: string; setFrom: (v: string) => void; setTo: (v: string) => void }) {
  return (
    <div className="cols">
      <Field label="Od"><Txt type="date" value={from} onChange={setFrom} /></Field>
      <Field label="Do"><Txt type="date" value={to} onChange={setTo} /></Field>
    </div>
  );
}

export function FrmReportAmbulatory({ windowId }: FormProps) {
  const db = useDb();
  const [from, setFrom] = useState(daysAgo(30));
  const [to, setTo] = useState(todayISO());
  const [clinic, setClinic] = useState("");
  const rows = db.visits.filter((v) => inRange(v.date, from, to) && (!clinic || v.clinicId === clinic));
  return (
    <FormShell
      commands={
        <>
          <Btn
            primary
            onClick={() =>
              printGrid(
                "Ambulantna izvješća",
                ["Datum", "Vrijeme", "Pacijent", "Ambulanta", "Liječnik", "Status", "Razlog"],
                rows.map((r) => [fmtDate(r.date), r.time, patName(db, r.patientId), db.clinics.find((c) => c.id === r.clinicId)?.name ?? "", empName(db, r.doctorId), r.status, r.reason]),
              )
            }
          >
            Ispis
          </Btn>
          <Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>
        </>
      }
    >
      <Range from={from} to={to} setFrom={setFrom} setTo={setTo} />
      <Field label="Ambulanta">
        <Cmb value={clinic} onChange={setClinic} options={[{ value: "", label: "Sve" }, ...db.clinics.map((c) => ({ value: c.id, label: c.name }))]} />
      </Field>
      <p>Zapisa: {rows.length}</p>
      <div className="grow">
        <DataGrid
          columns={[
            { key: "d", title: "Datum", value: (r) => `${fmtDate(r.date)} ${r.time}` },
            { key: "p", title: "Pacijent", value: (r) => patName(db, r.patientId) },
            { key: "a", title: "Ambulanta", value: (r) => db.clinics.find((c) => c.id === r.clinicId)?.name ?? "" },
            { key: "l", title: "Liječnik", value: (r) => empName(db, r.doctorId) },
            { key: "s", title: "Status", value: (r) => r.status },
          ]}
          rows={rows}
          onOpen={(r) => useWm.getState().open("frmPatientCard", { patientId: r.patientId })}
        />
      </div>
    </FormShell>
  );
}

export function FrmReportHospital({ windowId }: FormProps) {
  const db = useDb();
  const [from, setFrom] = useState(daysAgo(90));
  const [to, setTo] = useState(todayISO());
  const [dept, setDept] = useState("");
  const rows = db.hospitalizations.filter((h) => inRange(h.admittedAt, from, to) && (!dept || h.departmentId === dept));
  return (
    <FormShell
      commands={
        <>
          <Btn
            primary
            onClick={() =>
              printGrid(
                "Izvješće hospitalizacija",
                ["Prijem", "Pacijent", "Odjel", "Dijagnoza", "Status", "Otpust"],
                rows.map((r) => [fmtDateTime(r.admittedAt), patName(db, r.patientId), deptName(db, r.departmentId), `${r.diagnosisCode} ${r.diagnosisName}`, r.status, r.dischargedAt ? fmtDateTime(r.dischargedAt) : "—"]),
              )
            }
          >
            Ispis
          </Btn>
          <Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>
        </>
      }
    >
      <Range from={from} to={to} setFrom={setFrom} setTo={setTo} />
      <Field label="Odjel">
        <Cmb value={dept} onChange={setDept} options={[{ value: "", label: "Svi" }, ...db.departments.map((d) => ({ value: d.id, label: d.name }))]} />
      </Field>
      <p>Boravaka: {rows.length} · aktivnih {rows.filter((r) => r.status === "aktivna").length}</p>
      <div className="grow">
        <DataGrid
          columns={[
            { key: "d", title: "Prijem", value: (r) => fmtDateTime(r.admittedAt) },
            { key: "p", title: "Pacijent", value: (r) => patName(db, r.patientId) },
            { key: "o", title: "Odjel", value: (r) => deptName(db, r.departmentId) },
            { key: "dg", title: "Dijagnoza", value: (r) => r.diagnosisCode },
            { key: "s", title: "Status", value: (r) => r.status },
          ]}
          rows={rows}
          onOpen={(r) => useWm.getState().open("frmHospitalizationMain", { hospitalizationId: r.id })}
        />
      </div>
    </FormShell>
  );
}

export function FrmReportLab({ windowId }: FormProps) {
  const db = useDb();
  const [from, setFrom] = useState(daysAgo(30));
  const [to, setTo] = useState(todayISO());
  const [status, setStatus] = useState("");
  const rows = db.labRequests.filter((r) => inRange(r.at, from, to) && (!status || r.status === status));
  return (
    <FormShell
      commands={
        <>
          <Btn
            primary
            onClick={() =>
              printGrid(
                "Laboratorijska izvješća",
                ["Broj", "Datum", "Pacijent", "Liječnik", "Status", "Parametri"],
                rows.map((r) => [r.id, fmtDateTime(r.at), patName(db, r.patientId), empName(db, r.doctorId), r.status, String(r.paramIds.length)]),
              )
            }
          >
            Ispis
          </Btn>
          <Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>
        </>
      }
    >
      <Range from={from} to={to} setFrom={setFrom} setTo={setTo} />
      <Field label="Status">
        <Cmb value={status} onChange={setStatus} options={[{ value: "", label: "Svi" }, ...["novi", "prihvaćen", "u obradi", "završen", "poslan"].map((s) => ({ value: s, label: s }))]} />
      </Field>
      <p>Zahtjeva: {rows.length}</p>
      <div className="grow">
        <DataGrid
          columns={[
            { key: "i", title: "Broj", value: (r) => r.id },
            { key: "d", title: "Datum", value: (r) => fmtDateTime(r.at) },
            { key: "p", title: "Pacijent", value: (r) => patName(db, r.patientId) },
            { key: "s", title: "Status", value: (r) => r.status },
          ]}
          rows={rows}
          onOpen={(r) => useWm.getState().open("frmLaboratoryResults", { requestId: r.id })}
        />
      </div>
    </FormShell>
  );
}

export function FrmReportEmployees({ windowId }: FormProps) {
  const db = useDb();
  const [dept, setDept] = useState("");
  const rows = db.employees.filter((e) => !dept || e.departmentId === dept);
  return (
    <FormShell
      commands={
        <>
          <Btn
            primary
            onClick={() =>
              printGrid(
                "Evidencija zaposlenika",
                ["Ime", "Zanimanje", "Odjel", "Telefon", "Aktivan"],
                rows.map((e) => [`${e.title} ${e.lastName} ${e.firstName}`.trim(), e.profession, deptName(db, e.departmentId), e.phone, e.active ? "da" : "ne"]),
              )
            }
          >
            Ispis
          </Btn>
          <Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>
        </>
      }
    >
      <Field label="Odjel">
        <Cmb value={dept} onChange={setDept} options={[{ value: "", label: "Svi" }, ...db.departments.map((d) => ({ value: d.id, label: d.name }))]} />
      </Field>
      <div className="grow">
        <DataGrid
          columns={[
            { key: "n", title: "Ime", value: (r) => `${r.title} ${r.lastName} ${r.firstName}`.trim() },
            { key: "p", title: "Zanimanje", value: (r) => r.profession },
            { key: "o", title: "Odjel", value: (r) => deptName(db, r.departmentId) },
            { key: "t", title: "Telefon", value: (r) => r.phone },
            { key: "a", title: "Aktivan", value: (r) => (r.active ? "da" : "ne") },
          ]}
          rows={rows}
        />
      </div>
    </FormShell>
  );
}

export function FrmReportPatients({ windowId }: FormProps) {
  const db = useDb();
  const alive = db.patients.filter((p) => !p.archived);
  const bySex = ["M", "Ž", "N"].map((s) => ({ id: s, label: s, n: alive.filter((p) => p.sex === s).length }));
  const cities = [...new Set(alive.map((p) => p.city || "—"))].map((c) => ({ id: c, city: c, n: alive.filter((p) => (p.city || "—") === c).length }));
  return (
    <FormShell
      commands={
        <>
          <Btn
            primary
            onClick={() =>
              printGrid(
                "Statistika pacijenata",
                ["Skupina", "Broj"],
                [...bySex.map((s) => [`Spol ${s.label}`, String(s.n)]), ...cities.map((c) => [c.city, String(c.n)])],
              )
            }
          >
            Ispis
          </Btn>
          <Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>
        </>
      }
    >
      <GBStat title="Ukupno aktivnih" value={String(alive.length)} extra={`Arhiviranih: ${db.patients.length - alive.length}`} />
      <div className="cols">
        {bySex.map((s) => (
          <div key={s.id}>Spol {s.label}: {s.n}</div>
        ))}
      </div>
      <div className="grow">
        <DataGrid
          columns={[
            { key: "g", title: "Grad", value: (r) => r.city },
            { key: "n", title: "Pacijenata", value: (r) => r.n },
          ]}
          rows={cities}
        />
      </div>
    </FormShell>
  );
}

function GBStat({ title, value, extra }: { title: string; value: string; extra: string }) {
  return (
    <div className="idbar">
      <div>
        <b>{value}</b>
        <div>{title}</div>
        <div>{extra}</div>
      </div>
    </div>
  );
}
