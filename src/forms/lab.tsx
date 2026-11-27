import { useMemo, useState } from "react";
import { empName, fmtDateTime, labStillListed, patName, rangeFlag } from "@/bis/helpers";
import { buildPrint } from "@/bis/print";
import { printCurrentPaper } from "@/bis/print-page";
import { useBis, useDb, useSession } from "@/bis/store";
import type { FormProps, LabStatus } from "@/bis/types";
import { dismiss, useWm } from "@/bis/wm";
import { Area, Btn, Check, Cmb, DataGrid, ErrBox, Field, FormShell, GB, Txt } from "@/ui/controls";
import { Paper } from "@/forms/system";
import { run, saved } from "@/ui/run";

const STATUSES: LabStatus[] = ["novi", "prihvaćen", "u obradi", "završen", "poslan"];

export function FrmLaboratoryMain({ windowId }: FormProps) {
  const db = useDb();
  const visible = db.labRequests.filter((r) => labStillListed(r.releasedAt));
  const counts = STATUSES.map((s) => ({ id: s, n: visible.filter((r) => r.status === s).length }));
  const recent = visible.slice(0, 40);
  return (
    <FormShell
      commands={
        <>
          <Btn primary onClick={() => useWm.getState().open("frmLaboratoryRequests")}>Zahtjevi</Btn>
          <Btn onClick={() => useWm.getState().open("frmLaboratoryRequestDetails")}>Novi zahtjev</Btn>
          <Btn onClick={() => useWm.getState().open("frmReportLab")}>Izvješće</Btn>
          <Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>
        </>
      }
    >
      <GB title="Stanje">
        {counts.map((c) => (
          <div key={c.id}>{c.id}: {c.n}</div>
        ))}
      </GB>
      <div className="grow">
        <DataGrid
          columns={[
            { key: "i", title: "Broj", value: (r) => r.id },
            { key: "p", title: "Pacijent", value: (r) => patName(db, r.patientId) },
            { key: "d", title: "Datum", value: (r) => fmtDateTime(r.at) },
            { key: "s", title: "Status", value: (r) => r.status },
            { key: "n", title: "Parametri", value: (r) => r.paramIds.length },
          ]}
          rows={recent}
          onOpen={(r) => useWm.getState().open(r.status === "poslan" ? "frmLaboratoryResults" : "frmLaboratoryProcessing", { requestId: r.id })}
        />
      </div>
    </FormShell>
  );
}

export function FrmLaboratoryRequests({ windowId }: FormProps) {
  const db = useDb();
  const [status, setStatus] = useState("");
  const [sel, setSel] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const rows = db.labRequests.filter((r) => labStillListed(r.releasedAt) && (!status || r.status === status));
  return (
    <FormShell
      commands={
        <>
          <Btn onClick={() => useWm.getState().open("frmLaboratoryRequestDetails")}>Novi</Btn>
          <Btn
            disabled={!sel}
            onClick={() =>
              void run(setErrors, async () => {
                if (!sel) return;
                useBis.getState().acceptLabRequest(sel);
                await saved("Zahtjev je prihvaćen.");
              })
            }
          >
            Prihvati
          </Btn>
          <Btn disabled={!sel} onClick={() => sel && useWm.getState().open("frmLaboratoryProcessing", { requestId: sel })}>Obradi</Btn>
          <Btn disabled={!sel} onClick={() => sel && useWm.getState().open("frmLaboratoryResults", { requestId: sel })}>Rezultati</Btn>
          <Btn disabled={!sel} onClick={() => sel && useWm.getState().open("frmLaboratoryPrint", { requestId: sel })}>Ispis</Btn>
          <Btn
            disabled={!sel || !db.labRequests.some((r) => r.id === sel && (r.status === "poslan" || r.status === "završen"))}
            onClick={() =>
              void run(setErrors, async () => {
                if (!sel) return;
                useBis.getState().releaseLab(sel);
                setSel(null);
                await saved("Pacijent je otpušten s liste tekućih zahtjeva.");
              })
            }
          >
            Otpusti
          </Btn>
          <Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>
        </>
      }
    >
      <ErrBox errors={errors} />
      <Field label="Status">
        <Cmb value={status} onChange={setStatus} options={[{ value: "", label: "Svi" }, ...STATUSES.map((s) => ({ value: s, label: s }))]} />
      </Field>
      <div className="grow">
        <DataGrid
          columns={[
            { key: "i", title: "Broj", value: (r) => r.id },
            { key: "p", title: "Pacijent", value: (r) => patName(db, r.patientId) },
            { key: "l", title: "Liječnik", value: (r) => empName(db, r.doctorId) },
            { key: "d", title: "Datum", value: (r) => fmtDateTime(r.at) },
            { key: "s", title: "Status", value: (r) => r.status },
            { key: "n", title: "Parametri", value: (r) => r.paramIds.length },
            { key: "o", title: "Napomena", value: (r) => r.note },
          ]}
          rows={rows}
          selected={sel}
          onSelect={(r) => setSel(r.id)}
          onOpen={(r) => useWm.getState().open("frmLaboratoryRequestDetails", { requestId: r.id })}
        />
      </div>
    </FormShell>
  );
}

export function FrmLaboratoryRequestDetails({ windowId, params }: FormProps) {
  const db = useDb();
  const session = useSession();
  const existing = db.labRequests.find((r) => r.id === params.requestId);
  const [patientId, setPatientId] = useState(params.patientId ?? "");
  const [doctorId, setDoctorId] = useState(params.doctorId || (session?.role === "lijecnik" ? session.employeeId : ""));
  const [note, setNote] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const patient = db.patients.find((p) => p.id === (existing?.patientId ?? patientId));
  const doctors = db.employees.filter((e) => e.active && e.profession === "liječnik");
  if (existing) {
    const paramsOf = existing.paramIds.map((id) => db.labParams.find((p) => p.id === id)).filter((p) => !!p);
    return (
      <FormShell
        commands={
          <>
            <Btn
              disabled={existing.status !== "novi" && existing.status !== "prihvaćen"}
              onClick={() =>
                void run(setErrors, async () => {
                  useBis.getState().acceptLabRequest(existing.id);
                  await saved("Zahtjev je prihvaćen.");
                })
              }
            >
              Prihvati
            </Btn>
            <Btn onClick={() => useWm.getState().open("frmLaboratoryProcessing", { requestId: existing.id })}>Obradi</Btn>
            <Btn onClick={() => useWm.getState().open("frmLaboratoryResults", { requestId: existing.id })}>Rezultati</Btn>
            <Btn onClick={() => useWm.getState().open("frmLaboratoryPrint", { requestId: existing.id })}>Ispis</Btn>
            <Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>
          </>
        }
      >
        <ErrBox errors={errors} />
        <div className="idbar">
          <div>
            <b>{existing.id}</b>
            <div>{patName(db, existing.patientId)} · {existing.status}</div>
          </div>
        </div>
        <div>Liječnik: {empName(db, existing.doctorId)}</div>
        <div>Vrijeme: {fmtDateTime(existing.at)}</div>
        <div>Napomena: {existing.note || "—"}</div>
        <GB title="Traženi parametri">
          {paramsOf.map((p) => (
            <div key={p.id}>{p.name} · {p.unit || p.resultType} · ref. {p.refRange || "—"}</div>
          ))}
        </GB>
      </FormShell>
    );
  }
  return (
    <FormShell
      commands={
        <>
          <Btn
            primary
            onClick={() =>
              void run(setErrors, async () => {
                const id = useBis.getState().createLabRequest({ patientId, doctorId, note, paramIds: picked });
                await saved("Laboratorijski zahtjev je kreiran.");
                dismiss(windowId);
                useWm.getState().open("frmLaboratoryRequestDetails", { requestId: id });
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
        <span className="num" style={{ width: "100%" }}>
          <Txt value={patient ? `${patient.lastName} ${patient.firstName}` : ""} readOnly />
          <Btn
            onClick={() =>
              void run(setErrors, async () => {
                const id = await useWm.getState().openModal("frmSelectPatient");
                if (id) setPatientId(id);
              })
            }
          >
            Odaberi
          </Btn>
        </span>
      </Field>
      <Field label="Liječnik">
        <Cmb value={doctorId} onChange={setDoctorId} options={[{ value: "", label: "— odaberite —" }, ...doctors.map((e) => ({ value: e.id, label: `${e.title} ${e.lastName} ${e.firstName}`.trim() }))]} />
      </Field>
      <Field label="Napomena"><Area value={note} onChange={setNote} rows={2} /></Field>
      {db.labGroups.map((g) => {
        const list = db.labParams.filter((p) => p.groupId === g.id && p.active);
        if (!list.length) return null;
        const all = list.every((p) => picked.includes(p.id));
        return (
          <GB key={g.id} title={`${g.code} ${g.name}`}>
            <Check
              checked={all}
              label="Cijela grupa"
              onChange={(on) => {
                setPicked((cur) => {
                  const ids = list.map((p) => p.id);
                  return on ? [...new Set([...cur, ...ids])] : cur.filter((id) => !ids.includes(id));
                });
              }}
            />
            {list.map((p) => (
              <Check
                key={p.id}
                checked={picked.includes(p.id)}
                label={`${p.name}${p.unit ? ` (${p.unit})` : ""}`}
                onChange={(on) => setPicked((cur) => (on ? [...cur, p.id] : cur.filter((id) => id !== p.id)))}
              />
            ))}
          </GB>
        );
      })}
    </FormShell>
  );
}

export function FrmLaboratoryProcessing({ windowId, params }: FormProps) {
  const db = useDb();
  const req = db.labRequests.find((r) => r.id === params.requestId);
  const initial = useMemo(() => {
    if (!req) return [];
    return req.paramIds.map((paramId) => {
      const hit = db.labResults.find((r) => r.requestId === req.id && r.paramId === paramId);
      return { paramId, value: hit?.value ?? "", note: hit?.note ?? "" };
    });
    // Seed the editor once per request window.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [req?.id]);
  const [rows, setRows] = useState(initial);
  const [errors, setErrors] = useState<string[]>([]);
  if (!req) {
    return (
      <FormShell commands={<Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>}>
        <p>Zahtjev nije odabran.</p>
        <Btn onClick={() => useWm.getState().open("frmLaboratoryRequests")}>Popis zahtjeva</Btn>
      </FormShell>
    );
  }
  const locked = req.status === "poslan";
  return (
    <FormShell
      commands={
        <>
          <Btn
            primary
            disabled={locked}
            onClick={() =>
              void run(setErrors, async () => {
                useBis.getState().saveLabResults(req.id, rows);
                await saved("Rezultati su spremljeni.");
              })
            }
          >
            Spremi
          </Btn>
          <Btn
            disabled={locked || req.status === "završen"}
            onClick={() =>
              void run(setErrors, async () => {
                useBis.getState().saveLabResults(req.id, rows);
                useBis.getState().setLabStatus(req.id, "završen");
                await saved("Nalaz je označen završenim.");
              })
            }
          >
            Završi
          </Btn>
          <Btn
            disabled={locked}
            onClick={() =>
              void run(setErrors, async () => {
                useBis.getState().saveLabResults(req.id, rows);
                useBis.getState().sendLabToDoctor(req.id);
                await saved("Nalaz je poslan liječniku.");
              })
            }
          >
            Pošalji liječniku
          </Btn>
          <Btn
            disabled={req.status !== "poslan" && req.status !== "završen"}
            onClick={() =>
              void run(setErrors, async () => {
                useBis.getState().releaseLab(req.id);
                await saved("Pacijent je otpušten s liste tekućih zahtjeva.");
                dismiss(windowId);
              })
            }
          >
            Otpusti
          </Btn>
          <Btn onClick={() => useWm.getState().open("frmLaboratoryPrint", { requestId: req.id })}>Ispis</Btn>
          <Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>
        </>
      }
    >
      <ErrBox errors={errors} />
      <div className="idbar">
        <div>
          <b>{req.id}</b>
          <div>{patName(db, req.patientId)} · {req.status} · {empName(db, req.doctorId)}</div>
        </div>
      </div>
      {locked ? <p>Nalaz je poslan i zaključan.</p> : null}
      {rows.map((row, i) => {
        const param = db.labParams.find((p) => p.id === row.paramId);
        const flag = param ? rangeFlag(param.refRange, row.value) : "";
        return (
          <GB key={row.paramId} title={param?.name ?? row.paramId}>
            <div className="hint">Ref. {param?.refRange || "—"} {param?.unit ? `· ${param.unit}` : ""} {flag ? `· ${flag}` : ""}</div>
            <Field label="Rezultat">
              <Txt
                value={row.value}
                disabled={locked}
                onChange={(v) => setRows((list) => list.map((x, n) => (n === i ? { ...x, value: v } : x)))}
              />
            </Field>
            <Field label="Napomena">
              <Txt
                value={row.note}
                disabled={locked}
                onChange={(v) => setRows((list) => list.map((x, n) => (n === i ? { ...x, note: v } : x)))}
              />
            </Field>
          </GB>
        );
      })}
    </FormShell>
  );
}

export function FrmLaboratoryResults({ windowId, params }: FormProps) {
  const db = useDb();
  const req = db.labRequests.find((r) => r.id === params.requestId);
  if (!req) return <FormShell><p>Nalaz nije pronađen.</p></FormShell>;
  const rows = req.paramIds.map((paramId) => {
    const param = db.labParams.find((p) => p.id === paramId);
    const hit = db.labResults.find((r) => r.requestId === req.id && r.paramId === paramId);
    return {
      id: paramId,
      name: param?.name ?? paramId,
      value: hit?.value ?? "",
      unit: param?.unit ?? "",
      ref: param?.refRange ?? "",
      flag: rangeFlag(param?.refRange ?? "", hit?.value ?? ""),
      note: hit?.note ?? "",
    };
  });
  return (
    <FormShell
      commands={
        <>
          <Btn onClick={() => useWm.getState().open("frmLaboratoryPrint", { requestId: req.id })}>Ispis</Btn>
          <Btn onClick={() => useWm.getState().open("frmPatientCard", { patientId: req.patientId })}>Karton</Btn>
          <Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>
        </>
      }
    >
      <div className="idbar">
        <div>
          <b>{patName(db, req.patientId)}</b>
          <div>{req.id} · {req.status} · {fmtDateTime(req.at)}</div>
        </div>
      </div>
      <div className="grow">
        <DataGrid
          columns={[
            { key: "n", title: "Parametar", value: (r) => r.name },
            { key: "v", title: "Rezultat", value: (r) => r.value || "—" },
            { key: "u", title: "Jedinica", value: (r) => r.unit },
            { key: "r", title: "Raspon", value: (r) => r.ref },
            { key: "f", title: "Oznaka", value: (r) => r.flag },
            { key: "o", title: "Napomena", value: (r) => r.note },
          ]}
          rows={rows}
        />
      </div>
    </FormShell>
  );
}

export function FrmLaboratoryHistory({ windowId, params }: FormProps) {
  const db = useDb();
  const [patientId, setPatientId] = useState(params.patientId ?? "");
  const [errors, setErrors] = useState<string[]>([]);
  const rows = db.labRequests.filter((r) => !patientId || r.patientId === patientId);
  const patient = db.patients.find((p) => p.id === patientId);
  return (
    <FormShell commands={<Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>}>
      <ErrBox errors={errors} />
      <Field label="Pacijent">
        <span className="num" style={{ width: "100%" }}>
          <Txt value={patient ? `${patient.lastName} ${patient.firstName}` : "Svi pacijenti"} readOnly />
          <Btn
            onClick={() =>
              void run(setErrors, async () => {
                const id = await useWm.getState().openModal("frmSelectPatient");
                if (id) setPatientId(id);
              })
            }
          >
            Odaberi
          </Btn>
          <Btn onClick={() => setPatientId("")}>Svi</Btn>
        </span>
      </Field>
      <div className="grow">
        <DataGrid
          columns={[
            { key: "i", title: "Broj", value: (r) => r.id },
            { key: "p", title: "Pacijent", value: (r) => patName(db, r.patientId) },
            { key: "d", title: "Datum", value: (r) => fmtDateTime(r.at) },
            { key: "s", title: "Status", value: (r) => r.status },
            { key: "n", title: "Uneseno", value: (r) => db.labResults.filter((x) => x.requestId === r.id && x.value).length + "/" + r.paramIds.length },
          ]}
          rows={rows}
          onOpen={(r) => useWm.getState().open("frmLaboratoryResults", { requestId: r.id })}
        />
      </div>
    </FormShell>
  );
}

export function FrmLaboratoryPrint({ params }: FormProps) {
  const db = useDb();
  const doc = buildPrint(db, "lab", params.requestId ?? "");
  return (
    <FormShell
      commands={
        <>
          <Btn primary onClick={() => printCurrentPaper()}>Ispiši</Btn>
          <Btn onClick={() => useWm.getState().open("frmPrintPreview", { kind: "lab", id: params.requestId ?? "" })}>Pregled</Btn>
        </>
      }
    >
      <Paper doc={doc} />
    </FormShell>
  );
}
