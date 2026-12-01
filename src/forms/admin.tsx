import { useState } from "react";
import { can } from "@/bis/perms";
import { ROLE_LABEL, ROLES } from "@/bis/perms";
import { useBis, useDb, useSession } from "@/bis/store";
import type { BedStatus, FormProps, Role } from "@/bis/types";
import { dismiss } from "@/bis/wm";
import { Area, Btn, Check, Cmb, CrudBar, DataGrid, ErrBox, Field, FormShell, GB, ListBox, Num, PickList, Split, TreeView, Txt, type TNode } from "@/ui/controls";
import { confirm, run, saved, useDirtyFlag } from "@/ui/run";
import { useWm } from "@/bis/wm";
import { fmtDateTime } from "@/bis/helpers";
import { importAtcFile, importLabCatalogFile, importMkbFile } from "@/bis/excel";

function useFlags() {
  const role = useSession()?.role;
  return {
    org: !!role && can(role, "admin.org"),
    users: !!role && can(role, "admin.users"),
    codes: !!role && can(role, "codes.write"),
    settings: !!role && can(role, "admin.settings"),
  };
}

export function FrmAdminMain({ windowId }: FormProps) {
  const db = useDb();
  const tree: TNode[] = [
    {
      id: "root",
      label: "Administracija",
      children: [
        {
          id: "ust",
          label: "Ustanova",
          children: [
            { id: "klin", label: "Klinike" },
            { id: "odj", label: "Odjeli", children: db.departments.map((d) => ({ id: "dept:" + d.id, label: d.name })) },
            { id: "amb", label: "Ambulante" },
            { id: "zap", label: "Zaposlenici" },
            { id: "kor", label: "Korisnički računi" },
          ],
        },
        {
          id: "sif",
          label: "Šifrarnici",
          children: [
            { id: "mkb", label: "MKB-10" },
            { id: "atc", label: "ATC" },
            { id: "lg", label: "Laboratorijske grupe" },
          ],
        },
        {
          id: "hos",
          label: "Hospitalizacija",
          children: [
            { id: "sob", label: "Sobe" },
            { id: "kre", label: "Kreveti" },
          ],
        },
      ],
    },
  ];
  function go(id: string) {
    const open = useWm.getState().open;
    if (id === "klin") open("frmKlinikaManagement");
    else if (id === "odj" || id.startsWith("dept:")) open("frmDepartmentManagement");
    else if (id === "amb") open("frmClinicManagement");
    else if (id === "zap") open("frmEmployeeManagement");
    else if (id === "kor") open("frmUserManagement");
    else if (id === "mkb") open("frmMKBManagement");
    else if (id === "atc") open("frmATCManagement");
    else if (id === "lg") open("frmLaboratoryGroupManagement");
    else if (id === "sob") open("frmRoomManagement");
    else if (id === "kre") open("frmBedManagement");
  }
  return (
    <FormShell commands={<Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>}>
      <Split
        side
        left={<TreeView nodes={tree} onSelect={go} />}
        right={
          <GB title="Ustanova">
            <div>{db.settings.hospitalName}</div>
            <div>{db.settings.hospitalAddress}, {db.settings.hospitalCity}</div>
            <div>Odjela: {db.departments.length} · Ambulanti: {db.clinics.length} · Zaposlenika: {db.employees.length}</div>
            <div>Kreveta: {db.beds.length} · Šifri MKB: {db.mkb.length}</div>
            <p>Klik na stavku stabla otvara obrazac.</p>
          </GB>
        }
      />
    </FormShell>
  );
}

export function FrmKlinikaManagement({ windowId }: FormProps) {
  const db = useDb();
  const write = useFlags().org;
  const blank = { name: "", code: "", description: "", active: true };
  const [sel, setSel] = useState<string | null>(null);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  useDirtyFlag(windowId, editing);
  function load(id: string) {
    const k = db.klinike.find((x) => x.id === id);
    if (!k) return;
    setSel(id);
    setForm({ name: k.name, code: k.code, description: k.description, active: k.active });
    setEditing(false);
  }
  return (
    <FormShell
      commands={
        <CrudBar
          canMutate={write}
          canSave={editing}
          onNew={() => {
            setSel(null);
            setForm(blank);
            setEditing(true);
          }}
          onEdit={() => sel && setEditing(true)}
          onUndo={() => (sel ? load(sel) : setEditing(false))}
          onRefresh={() => undefined}
          onClose={() => dismiss(windowId)}
          onSave={() =>
            void run(setErrors, async () => {
              const id = useBis.getState().saveKlinika({ id: sel ?? undefined, ...form });
              setSel(id);
              setEditing(false);
              await saved();
            })
          }
          onDelete={() =>
            void run(setErrors, async () => {
              if (!sel || !(await confirm("Obrisati kliniku?"))) return;
              useBis.getState().deleteKlinika(sel);
              setSel(null);
              setEditing(false);
            })
          }
        />
      }
    >
      <ErrBox errors={errors} />
      <Field label="Naziv klinike"><Txt value={form.name} disabled={!editing} onChange={(v) => setForm({ ...form, name: v })} /></Field>
      <Field label="Oznaka"><Txt value={form.code} disabled={!editing} onChange={(v) => setForm({ ...form, code: v })} /></Field>
      <Field label="Opis"><Area value={form.description} disabled={!editing} onChange={(v) => setForm({ ...form, description: v })} /></Field>
      <Check label="Aktivna" checked={form.active} disabled={!editing} onChange={(v) => setForm({ ...form, active: v })} />
      <DataGrid
        columns={[
          { key: "c", title: "Oznaka", value: (r) => r.code },
          { key: "n", title: "Naziv", value: (r) => r.name },
          { key: "o", title: "Opis", value: (r) => r.description },
        ]}
        rows={db.klinike}
        selected={sel}
        onSelect={(r) => load(r.id)}
      />
    </FormShell>
  );
}

export function FrmDepartmentManagement({ windowId }: FormProps) {
  const db = useDb();
  const write = useFlags().org;
  const blank = { klinikaId: db.klinike[0]?.id ?? "", name: "", code: "", description: "", active: true };
  const [sel, setSel] = useState<string | null>(null);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(false);
  const [q, setQ] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  useDirtyFlag(windowId, editing);
  const rows = db.departments.filter((d) => (d.name + d.code + d.description).toLowerCase().includes(q.toLowerCase()));
  function load(id: string) {
    const d = db.departments.find((x) => x.id === id);
    if (!d) return;
    setSel(id);
    setForm({ klinikaId: d.klinikaId || "", name: d.name, code: d.code, description: d.description, active: d.active });
    setEditing(false);
  }
  return (
    <FormShell
      commands={
        <CrudBar
          canMutate={write}
          canSave={editing}
          onNew={() => {
            setSel(null);
            setForm(blank);
            setEditing(true);
          }}
          onEdit={() => sel && setEditing(true)}
          onUndo={() => (sel ? load(sel) : (setForm(blank), setEditing(false)))}
          onRefresh={() => setQ("")}
          onClose={() => dismiss(windowId)}
          onSave={() =>
            void run(setErrors, async () => {
              const id = useBis.getState().saveDepartment({ id: sel ?? undefined, ...form });
              setSel(id);
              setEditing(false);
              await saved();
            })
          }
          onDelete={() =>
            void run(setErrors, async () => {
              if (!sel || !(await confirm("Obrisati odabrani odjel?"))) return;
              useBis.getState().deleteDepartment(sel);
              setSel(null);
              setForm(blank);
              setEditing(false);
            })
          }
        />
      }
    >
      <ErrBox errors={errors} />
      <Field label="Pretraživanje">
        <Txt value={q} onChange={setQ} />
      </Field>
      <div className="split">
        <div className="pane">
          <DataGrid
            columns={[
            { key: "k", title: "Klinika", value: (r) => db.klinike.find((k) => k.id === r.klinikaId)?.name ?? "" },
            { key: "c", title: "Oznaka", value: (r) => r.code },
              { key: "n", title: "Naziv", value: (r) => r.name },
              { key: "a", title: "Status", value: (r) => (r.active ? "Aktivan" : "Neaktivan") },
            ]}
            rows={rows}
            selected={sel}
            onSelect={(r) => load(r.id)}
          />
        </div>
        <div className="pane">
          <GB title="Odjel">
            <Field label="Klinika">
              <span className="num">
                <Txt readOnly value={db.klinike.find((k) => k.id === form.klinikaId)?.name ?? ""} />
                <Btn disabled={!editing} onClick={() => void useWm.getState().openModal("frmSelectKlinika").then((id) => id && setForm({ ...form, klinikaId: id }))}>Odaberi</Btn>
              </span>
            </Field>
            <Field label="Naziv odjela">
              <Txt value={form.name} disabled={!editing} onChange={(v) => setForm({ ...form, name: v })} />
            </Field>
            <Field label="Oznaka odjela">
              <Txt value={form.code} disabled={!editing} onChange={(v) => setForm({ ...form, code: v })} />
            </Field>
            <Field label="Opis">
              <Area value={form.description} disabled={!editing} onChange={(v) => setForm({ ...form, description: v })} />
            </Field>
            <Check label="Aktivan" checked={form.active} disabled={!editing} onChange={(v) => setForm({ ...form, active: v })} />
          </GB>
        </div>
      </div>
    </FormShell>
  );
}

export function FrmClinicManagement({ windowId }: FormProps) {
  const db = useDb();
  const write = useFlags().org;
  const blank = { name: "", code: "", departmentId: db.departments[0]?.id ?? "", location: "", active: true };
  const [sel, setSel] = useState<string | null>(null);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(false);
  const [q, setQ] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  useDirtyFlag(windowId, editing);
  const rows = db.clinics.filter((c) => (c.name + c.code + c.location).toLowerCase().includes(q.toLowerCase()));
  function load(id: string) {
    const c = db.clinics.find((x) => x.id === id);
    if (!c) return;
    setSel(id);
    setForm({ name: c.name, code: c.code, departmentId: c.departmentId, location: c.location, active: c.active });
    setEditing(false);
  }
  const depts = db.departments.map((d) => ({ value: d.id, label: d.name }));
  return (
    <FormShell
      commands={
        <CrudBar
          canMutate={write}
          canSave={editing}
          onNew={() => {
            setSel(null);
            setForm(blank);
            setEditing(true);
          }}
          onEdit={() => sel && setEditing(true)}
          onUndo={() => (sel ? load(sel) : setEditing(false))}
          onRefresh={() => setQ("")}
          onClose={() => dismiss(windowId)}
          onSave={() =>
            void run(setErrors, async () => {
              const id = useBis.getState().saveClinic({ id: sel ?? undefined, ...form });
              setSel(id);
              setEditing(false);
              await saved();
            })
          }
          onDelete={() =>
            void run(setErrors, async () => {
              if (!sel || !(await confirm("Obrisati ambulantu?"))) return;
              useBis.getState().deleteClinic(sel);
              setSel(null);
              setEditing(false);
            })
          }
        />
      }
    >
      <ErrBox errors={errors} />
      <Field label="Pretraživanje">
        <Txt value={q} onChange={setQ} />
      </Field>
      <GB title="Ambulanta">
        <Field label="Naziv ambulante">
          <Txt value={form.name} disabled={!editing} onChange={(v) => setForm({ ...form, name: v })} />
        </Field>
        <Field label="Pripadajući odjel">
          <Cmb value={form.departmentId} disabled={!editing} options={depts} onChange={(v) => setForm({ ...form, departmentId: v })} />
        </Field>
        <Field label="Oznaka ambulante">
          <Txt value={form.code} disabled={!editing} onChange={(v) => setForm({ ...form, code: v })} />
        </Field>
        <Field label="Lokacija">
          <Txt value={form.location} disabled={!editing} onChange={(v) => setForm({ ...form, location: v })} />
        </Field>
        <Check label="Aktivna" checked={form.active} disabled={!editing} onChange={(v) => setForm({ ...form, active: v })} />
      </GB>
      <div className="grow">
        <DataGrid
          columns={[
            { key: "c", title: "Oznaka", value: (r) => r.code },
            { key: "n", title: "Naziv", value: (r) => r.name },
            { key: "d", title: "Odjel", value: (r) => db.departments.find((d) => d.id === r.departmentId)?.name ?? "" },
            { key: "l", title: "Lokacija", value: (r) => r.location },
            { key: "a", title: "Status", value: (r) => (r.active ? "Aktivna" : "Neaktivna") },
          ]}
          rows={rows}
          selected={sel}
          onSelect={(r) => load(r.id)}
        />
      </div>
    </FormShell>
  );
}

export function FrmEmployeeManagement({ windowId }: FormProps) {
  const db = useDb();
  const write = useFlags().org;
  const blank = { firstName: "", lastName: "", title: "", profession: "liječnik", departmentId: db.departments[0]?.id ?? "", departmentIds: db.departments[0] ? [db.departments[0].id] : [], klinikaIds: [] as string[], clinicIds: [] as string[], phone: "", active: true };
  const [sel, setSel] = useState<string | null>(null);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(false);
  const [q, setQ] = useState("");
  const [pick, setPick] = useState<"dept" | "clinic" | "klinika" | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  useDirtyFlag(windowId, editing);
  const rows = db.employees.filter((e) => (e.firstName + e.lastName + e.profession).toLowerCase().includes(q.toLowerCase()));
  function load(id: string) {
    const e = db.employees.find((x) => x.id === id);
    if (!e) return;
    const u = db.users.find((x) => x.employeeId === id);
    setSel(id);
    setForm({
      firstName: e.firstName,
      lastName: e.lastName,
      title: e.title,
      profession: e.profession,
      departmentId: e.departmentId,
      departmentIds: u?.departmentIds?.length ? u.departmentIds : [e.departmentId],
      klinikaIds: e.klinikaIds?.length ? e.klinikaIds : [],
      clinicIds: u?.clinicIds?.length ? u.clinicIds : e.clinicIds ?? [],
      phone: e.phone,
      active: e.active,
    });
    setEditing(false);
  }
  return (
    <FormShell
      commands={
        <CrudBar
          canMutate={write}
          canSave={editing}
          onNew={() => {
            setSel(null);
            setForm(blank);
            setEditing(true);
          }}
          onEdit={() => sel && setEditing(true)}
          onUndo={() => (sel ? load(sel) : setEditing(false))}
          onRefresh={() => setQ("")}
          onClose={() => dismiss(windowId)}
          onSave={() =>
            void run(setErrors, async () => {
              const id = useBis.getState().saveEmployee({ id: sel ?? undefined, ...form });
              setSel(id);
              setEditing(false);
              await saved();
            })
          }
          onDelete={() =>
            void run(setErrors, async () => {
              if (!sel || !(await confirm("Obrisati zaposlenika?"))) return;
              useBis.getState().deleteEmployee(sel);
              setSel(null);
              setEditing(false);
            })
          }
        />
      }
    >
      <ErrBox errors={errors} />
      <Field label="Pretraživanje">
        <Txt value={q} onChange={setQ} />
      </Field>
      <div className="cols">
        <Field label="Ime">
          <Txt value={form.firstName} disabled={!editing} onChange={(v) => setForm({ ...form, firstName: v })} />
        </Field>
        <Field label="Prezime">
          <Txt value={form.lastName} disabled={!editing} onChange={(v) => setForm({ ...form, lastName: v })} />
        </Field>
        <Field label="Titula">
          <Txt value={form.title} disabled={!editing} onChange={(v) => setForm({ ...form, title: v })} />
        </Field>
        <Field label="Zanimanje">
          <Cmb
            value={form.profession}
            disabled={!editing}
            onChange={(v) => setForm({ ...form, profession: v })}
            options={["liječnik", "sestra", "laborant", "prijem", "administrator"].map((v) => ({ value: v, label: v }))}
          />
        </Field>
        <Field label="Odjel">
          <Cmb value={form.departmentId} disabled={!editing} onChange={(v) => setForm({ ...form, departmentId: v })} options={db.departments.map((d) => ({ value: d.id, label: d.name }))} />
        </Field>
        <Field label="Telefon">
          <Txt value={form.phone} disabled={!editing} onChange={(v) => setForm({ ...form, phone: v })} />
        </Field>
      </div>
      <div className="cols">
        <Field label="Klinike">
          <span className="num">
            <Txt readOnly value={form.klinikaIds.map((id) => db.klinike.find((k) => k.id === id)?.name ?? id).join(", ")} />
            <Btn disabled={!editing} onClick={() => setPick("klinika")}>Odaberi</Btn>
          </span>
        </Field>
        <Field label="Odjeli rada">
          <span className="num">
            <Txt readOnly value={form.departmentIds.map((id) => db.departments.find((d) => d.id === id)?.name ?? id).join(", ")} />
            <Btn disabled={!editing} onClick={() => setPick("dept")}>Odaberi</Btn>
          </span>
        </Field>
        <Field label="Ambulante">
          <span className="num">
            <Txt readOnly value={form.clinicIds.map((id) => db.clinics.find((c) => c.id === id)?.name ?? id).join(", ")} />
            <Btn disabled={!editing} onClick={() => setPick("clinic")}>Odaberi</Btn>
          </span>
        </Field>
      </div>
      {pick === "klinika" ? (
        <PickList
          title="Klinike"
          options={db.klinike.map((k) => ({ value: k.id, label: k.name }))}
          selected={form.klinikaIds}
          onClose={() => setPick(null)}
          onOk={(ids) => {
            setForm({ ...form, klinikaIds: ids });
            setPick(null);
          }}
        />
      ) : null}
      {pick === "dept" ? (
        <PickList
          title="Odjeli"
          options={db.departments.map((d) => ({ value: d.id, label: d.name }))}
          selected={form.departmentIds}
          onClose={() => setPick(null)}
          onOk={(ids) => {
            setForm({ ...form, departmentIds: ids, departmentId: ids[0] || form.departmentId });
            setPick(null);
          }}
        />
      ) : null}
      {pick === "clinic" ? (
        <PickList
          title="Ambulante"
          options={db.clinics.map((c) => ({ value: c.id, label: c.name }))}
          selected={form.clinicIds}
          onClose={() => setPick(null)}
          onOk={(ids) => {
            setForm({ ...form, clinicIds: ids });
            setPick(null);
          }}
        />
      ) : null}
      <Check label="Aktivan" checked={form.active} disabled={!editing} onChange={(v) => setForm({ ...form, active: v })} />
      <div className="grow">
        <DataGrid
          columns={[
            { key: "p", title: "Prezime", value: (r) => r.lastName },
            { key: "i", title: "Ime", value: (r) => r.firstName },
            { key: "z", title: "Zanimanje", value: (r) => r.profession },
            { key: "o", title: "Odjel", value: (r) => db.departments.find((d) => d.id === r.departmentId)?.name ?? "" },
            { key: "t", title: "Telefon", value: (r) => r.phone },
            { key: "a", title: "Status", value: (r) => (r.active ? "Aktivan" : "Neaktivan") },
          ]}
          rows={rows}
          selected={sel}
          onSelect={(r) => load(r.id)}
        />
      </div>
    </FormShell>
  );
}

export function FrmUserManagement({ windowId }: FormProps) {
  const db = useDb();
  const write = useFlags().users;
  const [sel, setSel] = useState<string | null>(null);
  const [employeeId, setEmployeeId] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("prijem");
  const [departmentIds, setDepartmentIds] = useState<string[]>([]);
  const [clinicIds, setClinicIds] = useState<string[]>([]);
  const [pick, setPick] = useState<"dept" | "clinic" | null>(null);
  const [active, setActive] = useState(true);
  const [editing, setEditing] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  useDirtyFlag(windowId, editing);
  function loadUser(id: string) {
    const u = db.users.find((x) => x.id === id);
    if (!u) return;
    setSel(id);
    setEmployeeId(u.employeeId);
    setUsername(u.username);
    setPassword("");
    setRole(u.role);
    setDepartmentIds(u.departmentIds);
    setClinicIds(u.clinicIds);
    setActive(u.active);
    setEditing(false);
  }
  function fromEmployee(id: string) {
    const u = db.users.find((x) => x.employeeId === id);
    if (u) loadUser(u.id);
    else {
      const e = db.employees.find((x) => x.id === id);
      setSel(null);
      setEmployeeId(id);
      setUsername((e?.lastName ?? "").toLowerCase().slice(0, 1) + (e?.firstName ?? "").toLowerCase());
      setPassword("");
      setRole(e?.profession === "liječnik" ? "lijecnik" : e?.profession === "sestra" ? "sestra" : e?.profession === "laborant" ? "laborant" : "prijem");
      setDepartmentIds(e ? [e.departmentId] : []);
      setClinicIds(e?.clinicIds ?? []);
      setActive(true);
      setEditing(true);
    }
  }
  return (
    <FormShell
      commands={
        <>
          <Btn
            disabled={!write}
            onClick={() => {
              setSel(null);
              setEmployeeId("");
              setUsername("");
              setPassword("");
              setRole("prijem");
              setDepartmentIds([]);
              setClinicIds([]);
              setActive(true);
              setEditing(true);
            }}
          >
            Novi
          </Btn>
          <Btn
            primary
            disabled={!editing || !write}
            onClick={() =>
              void run(setErrors, async () => {
                const id = await useBis.getState().saveUser({ id: sel ?? undefined, employeeId, username, password, role, departmentIds, clinicIds, active });
                setSel(id);
                setPassword("");
                setEditing(false);
                await saved();
              })
            }
          >
            Spremi
          </Btn>
          <Btn disabled={!sel || !write} onClick={() => setEditing(true)}>
            Uredi
          </Btn>
          <Btn
            disabled={!sel || !write}
            onClick={() =>
              void run(setErrors, async () => {
                if (!sel || !(await confirm("Obrisati korisnički račun? Medicinska dokumentacija zaposlenika ostaje."))) return;
                useBis.getState().deleteUser(sel);
                setSel(null);
                setEditing(false);
              })
            }
          >
            Obriši
          </Btn>
          <Btn
            disabled={!sel || !write}
            onClick={() =>
              void run(setErrors, async () => {
                if (!sel) return;
                useBis.getState().setUserActive(sel, true);
                setActive(true);
                await saved("Račun je aktiviran.");
              })
            }
          >
            Aktiviraj
          </Btn>
          <Btn
            disabled={!sel || !write}
            onClick={() =>
              void run(setErrors, async () => {
                if (!sel) return;
                useBis.getState().setUserActive(sel, false);
                setActive(false);
                await saved("Račun je deaktiviran.");
              })
            }
          >
            Deaktiviraj
          </Btn>
          <Btn
            disabled={!sel || !write}
            onClick={() =>
              void run(setErrors, async () => {
                if (!sel || !(await confirm("Resetirati lozinku? Nova privremena lozinka bit će prikazana jednom."))) return;
                const temp = await useBis.getState().resetUserPassword(sel);
                await saved(`Nova privremena lozinka: ${temp}`);
              })
            }
          >
            Resetiraj lozinku
          </Btn>
          <Btn onClick={() => sel && loadUser(sel)}>Osvježi</Btn>
          <Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>
        </>
      }
    >
      <ErrBox errors={errors} />
      <div className="split">
        <div className="pane side">
          <GB title="Zaposlenici">
            <ListBox
              options={db.employees.map((e) => ({ value: e.id, label: `${e.lastName} ${e.firstName}` }))}
              selected={employeeId ? [employeeId] : []}
              multiple={false}
              onChange={(v) => v[0] && fromEmployee(v[0])}
            />
          </GB>
        </div>
        <div className="pane">
          <div className="cols">
            <Field label="Ime">
              <Txt value={db.employees.find((e) => e.id === employeeId)?.firstName ?? ""} readOnly />
            </Field>
            <Field label="Prezime">
              <Txt value={db.employees.find((e) => e.id === employeeId)?.lastName ?? ""} readOnly />
            </Field>
            <Field label="Korisničko ime">
              <Txt value={username} disabled={!editing} onChange={setUsername} />
            </Field>
            <Field label="Lozinka">
              <Txt type="password" value={password} disabled={!editing} placeholder={sel ? "prazno = bez promjene" : ""} onChange={setPassword} />
            </Field>
            <Field label="Uloga">
              <Cmb value={role} disabled={!editing} onChange={(v) => setRole(v as Role)} options={ROLES.map((r) => ({ value: r, label: ROLE_LABEL[r] }))} />
            </Field>
            <Field label="Status računa">
              <Txt value={active ? "Aktivan" : "Neaktivan"} readOnly />
            </Field>
          </div>
          <div className="cols">
            <Field label="Odjeli">
              <span className="num">
                <Txt readOnly value={departmentIds.map((id) => db.departments.find((d) => d.id === id)?.name ?? id).join(", ")} />
                <Btn disabled={!editing} onClick={() => setPick("dept")}>Odaberi</Btn>
              </span>
            </Field>
            <Field label="Ambulante">
              <span className="num">
                <Txt readOnly value={clinicIds.map((id) => db.clinics.find((c) => c.id === id)?.name ?? id).join(", ")} />
                <Btn disabled={!editing} onClick={() => setPick("clinic")}>Odaberi</Btn>
              </span>
            </Field>
          </div>
          {pick ? (
            <PickList
              title={pick === "dept" ? "Odjeli" : "Ambulante"}
              options={pick === "dept" ? db.departments.map((d) => ({ value: d.id, label: d.name })) : db.clinics.map((c) => ({ value: c.id, label: c.name }))}
              selected={pick === "dept" ? departmentIds : clinicIds}
              onClose={() => setPick(null)}
              onOk={(ids) => {
                if (pick === "dept") setDepartmentIds(ids);
                else setClinicIds(ids);
                setPick(null);
              }}
            />
          ) : null}
        </div>
      </div>
      <div className="grow">
        <DataGrid
          columns={[
            { key: "u", title: "Korisnik", value: (r) => r.username },
            { key: "z", title: "Zaposlenik", value: (r) => {
              const e = db.employees.find((x) => x.id === r.employeeId);
              return e ? `${e.lastName} ${e.firstName}` : "";
            } },
            { key: "r", title: "Uloga", value: (r) => ROLE_LABEL[r.role] },
            { key: "a", title: "Status", value: (r) => (r.active ? "Aktivan" : "Neaktivan") },
          ]}
          rows={db.users}
          selected={sel}
          onSelect={(r) => loadUser(r.id)}
        />
      </div>
    </FormShell>
  );
}

export function FrmMKBManagement({ windowId }: FormProps) {
  const db = useDb();
  const write = useFlags().codes;
  const [code, setCode] = useState("");
  const [original, setOriginal] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Ostalo");
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  useDirtyFlag(windowId, editing);
  const needle = q.trim().toLowerCase();
  const matched = needle
    ? db.mkb.filter((m) => (m.code + " " + m.name + " " + m.category).toLowerCase().includes(needle))
    : db.mkb;
  const rows = matched.slice(0, 200).map((m) => ({ id: m.code, ...m }));
  const cats = [...new Set(db.mkb.map((m) => m.category))];
  function load(id: string) {
    const m = db.mkb.find((x) => x.code === id);
    if (!m) return;
    setCode(m.code);
    setOriginal(m.code);
    setName(m.name);
    setCategory(m.category);
    setEditing(false);
  }
  return (
    <FormShell
      commands={
        <>
          <CrudBar
            canMutate={write}
            canSave={editing}
            onNew={() => {
              setCode("");
              setOriginal("");
              setName("");
              setCategory("Ostalo");
              setEditing(true);
            }}
            onEdit={() => original && setEditing(true)}
            onUndo={() => (original ? load(original) : setEditing(false))}
            onRefresh={() => setQ("")}
            onClose={() => dismiss(windowId)}
            onSave={() =>
              void run(setErrors, async () => {
                useBis.getState().saveMkb({ code, name, category, originalCode: original || undefined });
                setOriginal(code.trim().toUpperCase());
                setEditing(false);
                await saved();
              })
            }
            onDelete={() =>
              void run(setErrors, async () => {
                if (!original || !(await confirm("Obrisati MKB šifru?"))) return;
                useBis.getState().deleteMkb(original);
                setOriginal("");
                setCode("");
                setName("");
                setEditing(false);
              })
            }
            extra={
              <>
                <Btn
                  disabled={!write}
                  onClick={() =>
                    void run(setErrors, async () => {
                      const n = await importMkbFile();
                      if (n) await saved(`Uvezeno zapisa: ${n}.`);
                    })
                  }
                >
                  Uvezi Excel
                </Btn>
                <Btn
                  onClick={() => {
                    const blob = new Blob([JSON.stringify(db.mkb, null, 2)], { type: "application/json" });
                    const a = document.createElement("a");
                    a.href = URL.createObjectURL(blob);
                    a.download = "mkb10.json";
                    a.click();
                  }}
                >
                  Izvezi
                </Btn>
                <Btn onClick={() => useWm.getState().open("frmPrintPreview", { kind: "mkb", id: "all" })}>Ispis</Btn>
              </>
            }
          />
        </>
      }
    >
      <ErrBox errors={errors} />
      <Field label="Pretraživanje">
        <Txt value={q} onChange={setQ} placeholder="Šifra ili dio naziva, npr. J45 ili astma" />
      </Field>
      <p className="hint">Ugrađen MKB-10: {db.mkb.length} šifri. {needle ? `Pronađeno ${matched.length}, prikazano ${rows.length}.` : "Upišite šifru ili dio naziva."}</p>
      <div className="cols">
        <Field label="MKB šifra">
          <Txt value={code} disabled={!editing} onChange={setCode} />
        </Field>
        <Field label="Naziv dijagnoze">
          <Txt value={name} disabled={!editing} onChange={setName} />
        </Field>
        <Field label="Kategorija">
          <Cmb value={category} disabled={!editing} onChange={setCategory} options={[...new Set(["Ostalo", ...cats, category])].map((c) => ({ value: c, label: c }))} />
        </Field>
      </div>
      <div className="grow">
        <DataGrid
          columns={[
            { key: "c", title: "Šifra", value: (r) => r.code },
            { key: "n", title: "Naziv", value: (r) => r.name },
            { key: "k", title: "Kategorija", value: (r) => r.category },
          ]}
          rows={rows}
          selected={original}
          onSelect={(r) => load(r.id)}
        />
      </div>
    </FormShell>
  );
}

export function FrmATCManagement({ windowId }: FormProps) {
  const db = useDb();
  const write = useFlags().codes;
  const [rowId, setRowId] = useState("");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [group, setGroup] = useState("Ostalo");
  const [form, setForm] = useState("");
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  useDirtyFlag(windowId, editing);
  const needle = q.trim().toLowerCase();
  const matched = needle
    ? db.atc.filter((a) => (a.code + " " + a.name + " " + a.group + " " + a.form).toLowerCase().includes(needle))
    : db.atc;
  const rows = matched.slice(0, 200).map((a) => ({ id: a.id || a.code, ...a }));
  const groups = [...new Set(matched.slice(0, 400).map((a) => a.group))];
  function load(id: string) {
    const a = db.atc.find((x) => (x.id || x.code) === id);
    if (!a) return;
    setRowId(a.id || a.code);
    setCode(a.code);
    setName(a.name);
    setGroup(a.group);
    setForm(a.form);
    setEditing(false);
  }
  return (
    <FormShell
      commands={
        <CrudBar
          canMutate={write}
          canSave={editing}
          onNew={() => {
            setRowId("");
            setCode("");
            setName("");
            setGroup("Ostalo");
            setForm("");
            setEditing(true);
          }}
          onEdit={() => rowId && setEditing(true)}
          onUndo={() => (rowId ? load(rowId) : setEditing(false))}
          onRefresh={() => setQ("")}
          onClose={() => dismiss(windowId)}
          onSave={() =>
            void run(setErrors, async () => {
              const id = rowId || `U${Date.now()}`;
              useBis.getState().saveAtc({ id, code, name, group, form });
              setRowId(id);
              setEditing(false);
              await saved();
            })
          }
          onDelete={() =>
            void run(setErrors, async () => {
              if (!rowId || !(await confirm("Obrisati lijek iz šifrarnika?"))) return;
              useBis.getState().deleteAtc(rowId);
              setRowId("");
              setEditing(false);
            })
          }
          extra={
            <Btn
              disabled={!write}
              onClick={() =>
                void run(setErrors, async () => {
                  const n = await importAtcFile();
                  if (n) await saved(`Uvezeno zapisa: ${n}.`);
                })
              }
            >
              Uvezi Excel
            </Btn>
          }
        />
      }
    >
      <ErrBox errors={errors} />
      <Field label="Pretraživanje">
        <Txt value={q} onChange={setQ} placeholder="ATC, naziv ili INN, npr. A02BC ili omeprazol" />
      </Field>
      <p className="hint">Ugrađen ATC: {db.atc.length} lijekova. {needle ? `Pronađeno ${matched.length}, prikazano ${rows.length}.` : "Upišite šifru, zaštićeni naziv ili INN."}</p>
      <div className="cols">
        <Field label="ATC šifra">
          <Txt value={code} disabled={!editing} onChange={setCode} />
        </Field>
        <Field label="Naziv lijeka">
          <Txt value={name} disabled={!editing} onChange={setName} />
        </Field>
        <Field label="ATC skupina">
          <Cmb value={group} disabled={!editing} onChange={setGroup} options={[...new Set(["Ostalo", group, ...groups])].map((g) => ({ value: g, label: g }))} />
        </Field>
        <Field label="Oblik">
          <Txt value={form} disabled={!editing} onChange={setForm} />
        </Field>
      </div>
      <div className="grow">
        <DataGrid
          columns={[
            { key: "c", title: "ATC", value: (r) => r.code },
            { key: "n", title: "Naziv", value: (r) => r.name },
            { key: "g", title: "Skupina", value: (r) => r.group },
            { key: "f", title: "Oblik", value: (r) => r.form },
          ]}
          rows={rows}
          selected={rowId}
          onSelect={(r) => load(r.id)}
        />
      </div>
    </FormShell>
  );
}

export function FrmLaboratoryGroupManagement({ windowId }: FormProps) {
  const db = useDb();
  const write = useFlags().codes;
  const blank = { name: "", code: "", description: "" };
  const [sel, setSel] = useState<string | null>(null);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  useDirtyFlag(windowId, editing);
  function load(id: string) {
    const g = db.labGroups.find((x) => x.id === id);
    if (!g) return;
    setSel(id);
    setForm({ name: g.name, code: g.code, description: g.description });
    setEditing(false);
  }
  return (
    <FormShell
      commands={
        <CrudBar
          canMutate={write}
          canSave={editing}
          onNew={() => {
            setSel(null);
            setForm(blank);
            setEditing(true);
          }}
          onEdit={() => sel && setEditing(true)}
          onUndo={() => (sel ? load(sel) : setEditing(false))}
          onRefresh={() => setSel(sel)}
          onClose={() => dismiss(windowId)}
          onSave={() =>
            void run(setErrors, async () => {
              const id = useBis.getState().saveLabGroup({ id: sel ?? undefined, ...form });
              setSel(id);
              setEditing(false);
              await saved();
            })
          }
          onDelete={() =>
            void run(setErrors, async () => {
              if (!sel || !(await confirm("Obrisati laboratorijsku grupu?"))) return;
              useBis.getState().deleteLabGroup(sel);
              setSel(null);
              setEditing(false);
            })
          }
        />
      }
    >
      <ErrBox errors={errors} />
      <Field label="Naziv grupe">
        <Txt value={form.name} disabled={!editing} onChange={(v) => setForm({ ...form, name: v })} />
      </Field>
      <Field label="Oznaka">
        <Txt value={form.code} disabled={!editing} onChange={(v) => setForm({ ...form, code: v })} />
      </Field>
      <Field label="Opis">
        <Area value={form.description} disabled={!editing} onChange={(v) => setForm({ ...form, description: v })} />
      </Field>
      <Btn
        onClick={() =>
          void run(setErrors, async () => {
            const msg = await importLabCatalogFile();
            if (msg) await saved(msg);
          })
        }
      >
        Uvoz grupa i parametara (.xlsx)
      </Btn>
      <DataGrid
        columns={[
          { key: "c", title: "Oznaka", value: (r) => r.code },
          { key: "n", title: "Naziv", value: (r) => r.name },
          { key: "o", title: "Opis", value: (r) => r.description },
        ]}
        rows={db.labGroups}
        selected={sel}
        onSelect={(r) => load(r.id)}
      />
    </FormShell>
  );
}

export function FrmLaboratoryParameterManagement({ windowId }: FormProps) {
  const db = useDb();
  const write = useFlags().codes;
  const blank = { groupId: db.labGroups[0]?.id ?? "", name: "", abbr: "", refRange: "", resultType: "brojčani" as "brojčani" | "opisni", unit: "", active: true };
  const [sel, setSel] = useState<string | null>(null);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  useDirtyFlag(windowId, editing);
  function load(id: string) {
    const p = db.labParams.find((x) => x.id === id);
    if (!p) return;
    setSel(id);
    setForm({ groupId: p.groupId, name: p.name, abbr: p.abbr || "", refRange: p.refRange, resultType: p.resultType, unit: p.unit, active: p.active });
    setEditing(false);
  }
  return (
    <FormShell
      commands={
        <CrudBar
          canMutate={write}
          canSave={editing}
          onNew={() => {
            setSel(null);
            setForm((f) => ({ ...blank, groupId: f.groupId || blank.groupId }));
            setEditing(true);
          }}
          onEdit={() => sel && setEditing(true)}
          onUndo={() => (sel ? load(sel) : setEditing(false))}
          onRefresh={() => undefined}
          onClose={() => dismiss(windowId)}
          onSave={() =>
            void run(setErrors, async () => {
              const id = useBis.getState().saveLabParam({ id: sel ?? undefined, ...form });
              setSel(id);
              setEditing(false);
              await saved();
            })
          }
          onDelete={() =>
            void run(setErrors, async () => {
              if (!sel || !(await confirm("Obrisati parametar?"))) return;
              useBis.getState().deleteLabParam(sel);
              setSel(null);
              setEditing(false);
            })
          }
        />
      }
    >
      <ErrBox errors={errors} />
      <Field label="Laboratorijska grupa">
        <Cmb value={form.groupId} disabled={!editing} onChange={(v) => setForm({ ...form, groupId: v })} options={db.labGroups.map((g) => ({ value: g.id, label: g.name }))} />
      </Field>
      <Field label="Naziv parametra">
        <Txt value={form.name} disabled={!editing} onChange={(v) => setForm({ ...form, name: v })} />
      </Field>
      <Field label="Oznaka">
        <Txt value={form.abbr} disabled={!editing} onChange={(v) => setForm({ ...form, abbr: v })} />
      </Field>
      <Field label="Referentni interval">
        <Txt value={form.refRange} disabled={!editing} onChange={(v) => setForm({ ...form, refRange: v })} />
      </Field>
      <Field label="Tip rezultata">
        <Cmb value={form.resultType} disabled={!editing} onChange={(v) => setForm({ ...form, resultType: v as "brojčani" | "opisni" })} options={[{ value: "brojčani", label: "Brojčani" }, { value: "opisni", label: "Opisni" }]} />
      </Field>
      <Field label="Mjerna jedinica">
        <Txt value={form.unit} disabled={!editing} onChange={(v) => setForm({ ...form, unit: v })} />
      </Field>
      <Check label="Aktivan" checked={form.active} disabled={!editing} onChange={(v) => setForm({ ...form, active: v })} />
      <Btn
        onClick={() =>
          void run(setErrors, async () => {
            const msg = await importLabCatalogFile();
            if (msg) await saved(msg);
          })
        }
      >
        Uvoz grupa i parametara (.xlsx)
      </Btn>
      <DataGrid
        columns={[
          { key: "g", title: "Grupa", value: (r) => db.labGroups.find((g) => g.id === r.groupId)?.name ?? "" },
          { key: "n", title: "Parametar", value: (r) => r.name },
          { key: "o", title: "Oznaka", value: (r) => r.abbr || "" },
          { key: "r", title: "Referentno", value: (r) => r.refRange },
          { key: "t", title: "Tip", value: (r) => r.resultType },
          { key: "u", title: "Jedinica", value: (r) => r.unit },
          { key: "a", title: "Status", value: (r) => (r.active ? "Aktivan" : "Neaktivan") },
        ]}
        rows={db.labParams}
        selected={sel}
        onSelect={(r) => load(r.id)}
      />
    </FormShell>
  );
}

export function FrmRoomManagement({ windowId }: FormProps) {
  const db = useDb();
  const write = useFlags().org;
  const blank = { departmentId: db.departments[0]?.id ?? "", code: "", capacity: 2, description: "" };
  const [sel, setSel] = useState<string | null>(null);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  useDirtyFlag(windowId, editing);
  function load(id: string) {
    const r = db.rooms.find((x) => x.id === id);
    if (!r) return;
    setSel(id);
    setForm({ departmentId: r.departmentId, code: r.code, capacity: r.capacity, description: r.description });
    setEditing(false);
  }
  return (
    <FormShell
      commands={
        <CrudBar
          canMutate={write}
          canSave={editing}
          onNew={() => {
            setSel(null);
            setForm(blank);
            setEditing(true);
          }}
          onEdit={() => sel && setEditing(true)}
          onUndo={() => (sel ? load(sel) : setEditing(false))}
          onRefresh={() => undefined}
          onClose={() => dismiss(windowId)}
          onSave={() =>
            void run(setErrors, async () => {
              const id = useBis.getState().saveRoom({ id: sel ?? undefined, ...form });
              setSel(id);
              setEditing(false);
              await saved();
            })
          }
          onDelete={() =>
            void run(setErrors, async () => {
              if (!sel || !(await confirm("Obrisati sobu?"))) return;
              useBis.getState().deleteRoom(sel);
              setSel(null);
              setEditing(false);
            })
          }
        />
      }
    >
      <ErrBox errors={errors} />
      <Field label="Odjel">
        <Cmb value={form.departmentId} disabled={!editing} onChange={(v) => setForm({ ...form, departmentId: v })} options={db.departments.map((d) => ({ value: d.id, label: d.name }))} />
      </Field>
      <Field label="Oznaka sobe">
        <Txt value={form.code} disabled={!editing} onChange={(v) => setForm({ ...form, code: v })} />
      </Field>
      <Field label="Kapacitet">
        <Num value={form.capacity} disabled={!editing} min={1} max={12} onChange={(v) => setForm({ ...form, capacity: v })} />
      </Field>
      <Field label="Opis">
        <Txt value={form.description} disabled={!editing} onChange={(v) => setForm({ ...form, description: v })} />
      </Field>
      <DataGrid
        columns={[
          { key: "o", title: "Odjel", value: (r) => db.departments.find((d) => d.id === r.departmentId)?.name ?? "" },
          { key: "c", title: "Soba", value: (r) => r.code },
          { key: "k", title: "Kapacitet", value: (r) => r.capacity },
          { key: "b", title: "Kreveta", value: (r) => db.beds.filter((b) => b.roomId === r.id).length },
          { key: "d", title: "Opis", value: (r) => r.description },
        ]}
        rows={db.rooms}
        selected={sel}
        onSelect={(r) => load(r.id)}
      />
    </FormShell>
  );
}

export function FrmBedManagement({ windowId }: FormProps) {
  const db = useDb();
  const write = useFlags().org;
  const [dept, setDept] = useState(db.departments[0]?.id ?? "");
  const rooms = db.rooms.filter((r) => r.departmentId === dept);
  const blank = { roomId: rooms[0]?.id ?? "", code: "", status: "slobodan" as BedStatus };
  const [sel, setSel] = useState<string | null>(null);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  useDirtyFlag(windowId, editing);
  const rows = db.beds.filter((b) => db.rooms.find((r) => r.id === b.roomId)?.departmentId === dept || !dept);
  function load(id: string) {
    const b = db.beds.find((x) => x.id === id);
    if (!b) return;
    const room = db.rooms.find((r) => r.id === b.roomId);
    setSel(id);
    if (room) setDept(room.departmentId);
    setForm({ roomId: b.roomId, code: b.code, status: b.status });
    setEditing(false);
  }
  return (
    <FormShell
      commands={
        <CrudBar
          canMutate={write}
          canSave={editing}
          onNew={() => {
            setSel(null);
            setForm({ roomId: rooms[0]?.id ?? "", code: "", status: "slobodan" });
            setEditing(true);
          }}
          onEdit={() => sel && setEditing(true)}
          onUndo={() => (sel ? load(sel) : setEditing(false))}
          onRefresh={() => undefined}
          onClose={() => dismiss(windowId)}
          onSave={() =>
            void run(setErrors, async () => {
              const id = useBis.getState().saveBed({ id: sel ?? undefined, ...form });
              setSel(id);
              setEditing(false);
              await saved();
            })
          }
          onDelete={() =>
            void run(setErrors, async () => {
              if (!sel || !(await confirm("Obrisati krevet?"))) return;
              useBis.getState().deleteBed(sel);
              setSel(null);
              setEditing(false);
            })
          }
        />
      }
    >
      <ErrBox errors={errors} />
      <Field label="Odjel">
        <Cmb
          value={dept}
          onChange={(v) => {
            setDept(v);
            const first = db.rooms.find((r) => r.departmentId === v);
            if (editing) setForm({ ...form, roomId: first?.id ?? "" });
          }}
          options={db.departments.map((d) => ({ value: d.id, label: d.name }))}
        />
      </Field>
      <Field label="Soba">
        <Cmb value={form.roomId} disabled={!editing} onChange={(v) => setForm({ ...form, roomId: v })} options={rooms.map((r) => ({ value: r.id, label: r.code }))} />
      </Field>
      <Field label="Oznaka kreveta">
        <Txt value={form.code} disabled={!editing} onChange={(v) => setForm({ ...form, code: v })} />
      </Field>
      <Field label="Status">
        <Cmb
          value={form.status}
          disabled={!editing}
          onChange={(v) => setForm({ ...form, status: v as BedStatus })}
          options={["slobodan", "zauzet", "rezerviran", "izvan uporabe"].map((s) => ({ value: s, label: s }))}
        />
      </Field>
      <DataGrid
        columns={[
          { key: "s", title: "Soba", value: (r) => db.rooms.find((x) => x.id === r.roomId)?.code ?? "" },
          { key: "k", title: "Krevet", value: (r) => r.code },
          { key: "t", title: "Status", value: (r) => r.status },
        ]}
        rows={rows}
        selected={sel}
        onSelect={(r) => load(r.id)}
      />
    </FormShell>
  );
}

export function FrmSystemSettings({ windowId }: FormProps) {
  const db = useDb();
  const write = useFlags().settings;
  const [form, setForm] = useState(db.settings);
  const [editing, setEditing] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  useDirtyFlag(windowId, editing);
  return (
    <FormShell
      commands={
        <>
          <Btn disabled={!write} onClick={() => setEditing(true)}>
            Uredi
          </Btn>
          <Btn
            primary
            disabled={!editing || !write}
            onClick={() =>
              void run(setErrors, async () => {
                useBis.getState().saveSettings(form);
                setEditing(false);
                await saved();
              })
            }
          >
            Spremi
          </Btn>
          <Btn
            onClick={() => {
              setForm(useBis.getState().db.settings);
              setEditing(false);
            }}
          >
            Poništi
          </Btn>
          <Btn
            disabled={!write}
            onClick={() =>
              void run(setErrors, async () => {
                if (!(await confirm("Vratiti početne probne podatke? Trenutačna evidencija bit će zamijenjena."))) return;
                useBis.getState().resetDemo();
                await saved("Početni podaci su vraćeni.");
              })
            }
          >
            Vrati početne podatke
          </Btn>
          <Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>
        </>
      }
    >
      <ErrBox errors={errors} />
      <Field label="Naziv bolnice">
        <Txt value={form.hospitalName} disabled={!editing} onChange={(v) => setForm({ ...form, hospitalName: v })} />
      </Field>
      <Field label="Adresa">
        <Txt value={form.hospitalAddress} disabled={!editing} onChange={(v) => setForm({ ...form, hospitalAddress: v })} />
      </Field>
      <Field label="Grad">
        <Txt value={form.hospitalCity} disabled={!editing} onChange={(v) => setForm({ ...form, hospitalCity: v })} />
      </Field>
      <Field label="Telefon">
        <Txt value={form.hospitalPhone} disabled={!editing} onChange={(v) => setForm({ ...form, hospitalPhone: v })} />
      </Field>
      <Field label="Naziv sustava">
        <Txt value={form.systemName} disabled={!editing} onChange={(v) => setForm({ ...form, systemName: v })} />
      </Field>
      <Field label="Inačica">
        <Txt value={form.version} disabled={!editing} onChange={(v) => setForm({ ...form, version: v })} />
      </Field>
    </FormShell>
  );
}

export function FrmAuditLog({ windowId }: FormProps) {
  const db = useDb();
  const [q, setQ] = useState("");
  const [user, setUser] = useState("");
  const rows = db.audit
    .filter((a) => (!user || a.username === user) && (a.action + a.entity + a.detail + a.username).toLowerCase().includes(q.toLowerCase()))
    .map((a) => ({ ...a }));
  const users = [...new Set(db.audit.map((a) => a.username))];
  return (
    <FormShell
      commands={
        <>
          <Btn onClick={() => { setQ(""); setUser(""); }}>Osvježi</Btn>
          <Btn onClick={() => dismiss(windowId)}>Zatvori</Btn>
        </>
      }
    >
      <div className="cols">
        <Field label="Pretraživanje">
          <Txt value={q} onChange={setQ} />
        </Field>
        <Field label="Korisnik">
          <Cmb value={user} onChange={setUser} options={[{ value: "", label: "Svi" }, ...users.map((u) => ({ value: u, label: u }))]} />
        </Field>
      </div>
      <div className="grow">
        <DataGrid
          columns={[
            { key: "t", title: "Vrijeme", value: (r) => fmtDateTime(r.at) },
            { key: "u", title: "Korisnik", value: (r) => r.username },
            { key: "a", title: "Radnja", value: (r) => r.action },
            { key: "e", title: "Entitet", value: (r) => r.entity },
            { key: "i", title: "ID", value: (r) => r.entityId },
            { key: "d", title: "Opis", value: (r) => r.detail },
          ]}
          rows={rows}
        />
      </div>
    </FormShell>
  );
}
