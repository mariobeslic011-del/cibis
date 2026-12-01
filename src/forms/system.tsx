import { useEffect, useMemo, useRef, useState } from "react";
import { doctorsInClinic, doctorsInDept, filled, todayISO } from "@/bis/helpers";
import { buildPrint, type PrintDoc } from "@/bis/print";
import { printCurrentPaper } from "@/bis/print-page";
import { useBis, useDb, useSession } from "@/bis/store";
import type { FormProps } from "@/bis/types";
import { dismiss, useWm } from "@/bis/wm";
import { Area, Btn, Check, DataGrid, ErrBox, Field, FormShell, GB, Meter, Txt } from "@/ui/controls";
import { run, saved, useDirtyFlag } from "@/ui/run";

export function FrmConfirmation({ windowId, params }: FormProps) {
  const yesno = params.mode === "yesno";
  const okRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    okRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter") return;
      e.preventDefault();
      dismiss(windowId, yesno ? "yes" : "ok");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [windowId, yesno]);
  return (
    <FormShell
      commands={
        yesno ? (
          <>
            <button ref={okRef} type="button" className="btn primary" onClick={() => dismiss(windowId, "yes")}>Da</button>
            <Btn onClick={() => dismiss(windowId, "no")}>Ne</Btn>
          </>
        ) : (
          <button ref={okRef} type="button" className="btn primary" onClick={() => dismiss(windowId, "ok")}>U redu</button>
        )
      }
    >
      <p>{params.message}</p>
    </FormShell>
  );
}

export function FrmError({ windowId, params }: FormProps) {
  const okRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    okRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter") return;
      e.preventDefault();
      dismiss(windowId, "ok");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [windowId]);
  return (
    <FormShell commands={<button ref={okRef} type="button" className="btn primary" onClick={() => dismiss(windowId, "ok")}>U redu</button>}>
      <p>{params.message || "Dogodila se pogreška."}</p>
    </FormShell>
  );
}

export function FrmChangePassword({ windowId }: FormProps) {
  const [oldP, setOld] = useState("");
  const [neu, setNeu] = useState("");
  const [again, setAgain] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  return (
    <FormShell
      commands={
        <>
          <Btn
            primary
            onClick={() =>
              void run(setErrors, async () => {
                if (neu !== again) throw new Error("Ponovljena lozinka nije ista.");
                await useBis.getState().changePassword(oldP, neu);
                await saved("Lozinka je promijenjena.");
                dismiss(windowId, "ok");
              })
            }
          >
            Spremi
          </Btn>
          <Btn onClick={() => dismiss(windowId, null)}>Odustani</Btn>
        </>
      }
    >
      <ErrBox errors={errors} />
      <Field label="Stara lozinka"><Txt type="password" value={oldP} onChange={setOld} /></Field>
      <Field label="Nova lozinka"><Txt type="password" value={neu} onChange={setNeu} /></Field>
      <Field label="Ponovi lozinku"><Txt type="password" value={again} onChange={setAgain} /></Field>
    </FormShell>
  );
}

export function FrmAbout({ windowId }: FormProps) {
  const db = useDb();
  return (
    <FormShell commands={<Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>}>
      <h2 style={{ margin: "4px 0" }}>BIS 98</h2>
      <p>{db.settings.hospitalName}</p>
      <p>{db.settings.hospitalAddress}, {db.settings.hospitalCity}</p>
      <p>Tel. {db.settings.hospitalPhone}</p>
      <p>Inačica {db.settings.version}. Podaci ostaju u ovom pregledniku.</p>
    </FormShell>
  );
}

export function FrmHelp({ windowId }: FormProps) {
  return (
    <FormShell commands={<Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>}>
      <GB title="Rad u sustavu">
        <p>Pacijent se upisuje u ambulantu odabirom ambulante i liječnika koji u njoj radi. Na listi tog liječnika ostaje dok se nalaz ne završi ili dok se ne otpusti.</p>
        <p>Datumi se upisuju kao dd/mm/gggg. JMBG se sam računa iz datuma rođenja i spola, a može se i ručno ispraviti.</p>
        <p>Administrator arhivira pacijenta. Nakon dva mjeseca arhivirani zapis se briše. Do tada se može vratiti.</p>
        <p>Završen laboratorijski nalaz ostaje na radnom popisu tri minute, a u kartonu i povijesti ostaje.</p>
      </GB>
    </FormShell>
  );
}

export function FrmBackup({ windowId }: FormProps) {
  const [errors, setErrors] = useState<string[]>([]);
  return (
    <FormShell
      commands={
        <>
          <Btn
            primary
            onClick={() =>
              void run(setErrors, async () => {
                const json = useBis.getState().exportBackup();
                const blob = new Blob([json], { type: "application/json" });
                const a = document.createElement("a");
                a.href = URL.createObjectURL(blob);
                a.download = `bis98-${todayISO()}.json`;
                a.click();
                URL.revokeObjectURL(a.href);
                await saved("Sigurnosna kopija je preuzeta.");
                dismiss(windowId, "ok");
              })
            }
          >
            Preuzmi
          </Btn>
          <Btn onClick={() => dismiss(windowId, null)}>Zatvori</Btn>
        </>
      }
    >
      <ErrBox errors={errors} />
      <p>Kopija sadrži šifrarnike, pacijente, nalaze, hospitalizacije i korisničke račune.</p>
      <Meter value={100} />
    </FormShell>
  );
}

export function FrmRestore({ windowId }: FormProps) {
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  useDirtyFlag(windowId, !!text);
  return (
    <FormShell
      commands={
        <>
          <Btn
            primary
            disabled={!text}
            onClick={() =>
              void run(setErrors, async () => {
                useBis.getState().restoreBackup(text);
                await saved("Sigurnosna kopija je vraćena.");
                dismiss(windowId, "ok");
              })
            }
          >
            Vrati
          </Btn>
          <Btn onClick={() => dismiss(windowId, null)}>Odustani</Btn>
        </>
      }
    >
      <ErrBox errors={errors} />
      <Field label="Datoteka">
        <input
          className="inp"
          type="file"
          accept="application/json"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            setName(file.name);
            setText(await file.text());
          }}
        />
      </Field>
      <p>{name ? `Učitano: ${name}` : "Odaberite JSON kopiju BIS 98."}</p>
      <Meter value={text ? 100 : 0} />
    </FormShell>
  );
}

export function Paper({ doc }: { doc: PrintDoc }) {
  const db = useDb();
  const meta = doc.meta.filter((m) => filled(m.value));
  const blocks = doc.blocks.filter((b) => filled(b.text));
  const tables = doc.tables.filter((t) => t.rows.some((r) => r.some((c) => filled(String(c)))));
  return (
    <article className="paper">
      <header className="hd">
        <b>{db.settings.hospitalName.toUpperCase()}</b>
        <div>{db.settings.hospitalAddress}, {db.settings.hospitalCity}</div>
        <div>Tel. {db.settings.hospitalPhone}</div>
      </header>
      <h2>{doc.title}</h2>
      {doc.subtitle ? <div style={{ textAlign: "center", marginBottom: 8 }}>{doc.subtitle}</div> : null}
      {meta.length ? (
        <div className="kv">
          {meta.map((m) => (
            <span key={m.label} style={{ display: "contents" }}>
              <b>{m.label}</b>
              <span>{m.value}</span>
            </span>
          ))}
        </div>
      ) : null}
      {blocks.map((b) => (
        <div key={b.title}>
          <h3>{b.title}</h3>
          <div style={{ whiteSpace: "pre-wrap" }}>{b.text}</div>
        </div>
      ))}
      {tables.map((t) => (
        <div key={t.title}>
          <h3>{t.title}</h3>
          <table>
            <thead>
              <tr>{t.headers.map((h) => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {t.rows.filter((r) => r.some((c) => filled(String(c)))).map((r, i) => (
                <tr key={i}>{r.map((c, j) => <td key={j}>{filled(String(c)) ? c : ""}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
      <div className="sign">{doc.signer ? <span>{doc.signer}</span> : null}</div>
    </article>
  );
}

export function FrmPrintPreview({ windowId, params }: FormProps) {
  const db = useDb();
  const doc = useMemo(() => {
    const slot = useWm.getState().printDoc;
    if (slot && params.slot === "1") return slot;
    return buildPrint(db, params.kind ?? "", params.id ?? "");
  }, [db, params.kind, params.id, params.slot]);
  return (
    <FormShell
      commands={
        <>
          <Btn primary onClick={() => printCurrentPaper()}>Ispis</Btn>
          <Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>
        </>
      }
    >
      <div className="form-scroll">
        <Paper doc={doc} />
      </div>
    </FormShell>
  );
}

function Choose({
  windowId,
  columns,
  rows,
  multi,
}: FormProps & { columns: { key: string; title: string }[]; rows: { id: string; cells: string[] }[]; multi?: boolean }) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string[]>([]);
  const view = rows.filter((r) => !q.trim() || r.cells.join(" ").toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <FormShell
      commands={
        <>
          <Btn primary disabled={!sel.length} onClick={() => dismiss(windowId, multi ? sel.join(",") : sel[0] ?? null)}>U redu</Btn>
          <Btn onClick={() => dismiss(windowId, null)}>Odustani</Btn>
        </>
      }
    >
      <Field label="Pretraga"><Txt value={q} onChange={setQ} placeholder="Upišite dio naziva" /></Field>
      <DataGrid
        columns={columns.map((c, i) => ({ key: c.key, title: c.title, value: (r: { id: string; cells: string[] }) => r.cells[i] ?? "" }))}
        rows={view}
        selected={sel[0] ?? null}
        onSelect={(r) => setSel(multi ? (sel.includes(r.id) ? sel.filter((x) => x !== r.id) : [...sel, r.id]) : [r.id])}
        onOpen={(r) => dismiss(windowId, multi ? r.id : r.id)}
      />
    </FormShell>
  );
}

export function FrmSearchDialog(props: FormProps) {
  const db = useDb();
  return (
    <Choose
      {...props}
      columns={[{ key: "p", title: "Prezime" }, { key: "i", title: "Ime" }, { key: "j", title: "JMBG" }]}
      rows={db.patients.filter((p) => !p.archived).map((p) => ({ id: p.id, cells: [p.lastName, p.firstName, p.jmbg] }))}
    />
  );
}

export function FrmSelectPatient(props: FormProps) {
  const db = useDb();
  return (
    <Choose
      {...props}
      columns={[{ key: "p", title: "Prezime" }, { key: "i", title: "Ime" }, { key: "j", title: "JMBG" }, { key: "g", title: "Grad" }]}
      rows={db.patients.filter((p) => !p.archived).map((p) => ({ id: p.id, cells: [p.lastName, p.firstName, p.jmbg, p.city] }))}
    />
  );
}

export function FrmSelectDoctor(props: FormProps) {
  const db = useDb();
  const byClinic = props.params.clinicId ? doctorsInClinic(db, props.params.clinicId) : null;
  const byDept = props.params.departmentId ? doctorsInDept(db, props.params.departmentId) : null;
  const list = byClinic ?? byDept ?? db.employees.filter((e) => e.active && e.profession === "liječnik");
  return (
    <Choose
      {...props}
      columns={[{ key: "p", title: "Prezime" }, { key: "i", title: "Ime" }, { key: "t", title: "Titula" }]}
      rows={list.map((e) => ({ id: e.id, cells: [e.lastName, e.firstName, e.title] }))}
    />
  );
}

export function FrmSelectKlinika(props: FormProps) {
  const db = useDb();
  return (
    <Choose
      {...props}
      columns={[{ key: "c", title: "Oznaka" }, { key: "n", title: "Naziv" }]}
      rows={db.klinike.filter((k) => k.active).map((k) => ({ id: k.id, cells: [k.code, k.name] }))}
    />
  );
}

export function FrmSelectDepartment(props: FormProps) {
  const db = useDb();
  const rows = db.departments.filter((d) => d.active && (!props.params.klinikaId || d.klinikaId === props.params.klinikaId));
  return (
    <Choose
      {...props}
      columns={[{ key: "c", title: "Oznaka" }, { key: "n", title: "Naziv" }, { key: "k", title: "Klinika" }]}
      rows={rows.map((d) => ({ id: d.id, cells: [d.code, d.name, db.klinike.find((k) => k.id === d.klinikaId)?.name ?? ""] }))}
    />
  );
}

export function FrmSelectClinic(props: FormProps) {
  const db = useDb();
  const allow = props.params.ids ? new Set(props.params.ids.split(",").filter(Boolean)) : null;
  return (
    <Choose
      {...props}
      columns={[{ key: "n", title: "Ambulanta" }, { key: "l", title: "Lokacija" }]}
      rows={db.clinics.filter((c) => c.active && (!allow || allow.has(c.id))).map((c) => ({ id: c.id, cells: [c.name, c.location] }))}
    />
  );
}

export function FrmSelectDiagnosis(props: FormProps) {
  const db = useDb();
  return (
    <Choose
      {...props}
      columns={[{ key: "c", title: "Šifra" }, { key: "n", title: "Naziv" }]}
      rows={db.mkb.map((m) => ({ id: m.code, cells: [m.code, m.name] }))}
    />
  );
}

export function FrmDiagnosisSelection(props: FormProps) {
  const db = useDb();
  return (
    <Choose
      {...props}
      multi
      columns={[{ key: "c", title: "Šifra" }, { key: "n", title: "Naziv" }]}
      rows={db.mkb.map((m) => ({ id: m.code, cells: [m.code, m.name] }))}
    />
  );
}

export function FrmSelectMedication(props: FormProps) {
  const db = useDb();
  return (
    <Choose
      {...props}
      columns={[{ key: "c", title: "ATC" }, { key: "n", title: "Naziv" }, { key: "f", title: "Oblik" }]}
      rows={db.atc.map((a) => ({ id: a.id || a.code, cells: [a.code, a.name, a.form] }))}
    />
  );
}

export function FrmSelectLaboratoryGroup(props: FormProps) {
  const db = useDb();
  return (
    <Choose
      {...props}
      columns={[{ key: "c", title: "Oznaka" }, { key: "n", title: "Naziv" }]}
      rows={db.labGroups.map((g) => ({ id: g.id, cells: [g.code, g.name] }))}
    />
  );
}

export function FrmSelectRoom(props: FormProps) {
  const db = useDb();
  const rows = db.rooms.filter((r) => !props.params.departmentId || r.departmentId === props.params.departmentId);
  return (
    <Choose
      {...props}
      columns={[{ key: "c", title: "Soba" }, { key: "o", title: "Opis" }]}
      rows={rows.map((r) => ({ id: r.id, cells: [r.code, r.description] }))}
    />
  );
}

export function FrmSelectBed(props: FormProps) {
  const db = useDb();
  const rows = db.beds.filter((b) => (!props.params.roomId || b.roomId === props.params.roomId) && b.status !== "izvan uporabe");
  return (
    <Choose
      {...props}
      columns={[{ key: "c", title: "Krevet" }, { key: "s", title: "Status" }]}
      rows={rows.map((b) => ({ id: b.id, cells: [b.code, b.status] }))}
    />
  );
}

export function FrmReportTemplates({ windowId }: FormProps) {
  const db = useDb();
  const session = useSession();
  const [sel, setSel] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Općenito");
  const [body, setBody] = useState("");
  const [shared, setShared] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);
  const mine = db.templates.filter((t) => t.shared || t.ownerId === session?.employeeId);
  return (
    <FormShell
      commands={
        <>
          <Btn
            primary
            onClick={() =>
              void run(setErrors, async () => {
                const id = useBis.getState().saveTemplate({ id: sel ?? undefined, name, category, body, shared });
                setSel(id);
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
                useBis.getState().deleteTemplate(sel);
                setSel(null);
                setName("");
                setBody("");
                await saved("Predložak je obrisan.");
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
      <div className="cols">
        <Field label="Naziv"><Txt value={name} onChange={setName} /></Field>
        <Field label="Kategorija"><Txt value={category} onChange={setCategory} /></Field>
      </div>
      <Check label="Zajednički predložak" checked={shared} onChange={setShared} />
      <Field label="Tekst"><Area value={body} onChange={setBody} rows={6} /></Field>
      <DataGrid
        columns={[
          { key: "n", title: "Naziv", value: (r) => r.name },
          { key: "k", title: "Kategorija", value: (r) => r.category },
        ]}
        rows={mine}
        selected={sel}
        onSelect={(r) => {
          setSel(r.id);
          setName(r.name);
          setCategory(r.category);
          setBody(r.body);
          setShared(r.shared);
        }}
      />
    </FormShell>
  );
}
