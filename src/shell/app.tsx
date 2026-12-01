import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { importPatientsFile } from "@/bis/excel";
import { can, ROLE_LABEL, type Perm } from "@/bis/perms";
import { installEmbeddedMkb, useBis, useDb, useSession } from "@/bis/store";
import type { FormId } from "@/bis/types";
import { useWm, type Win } from "@/bis/wm";
import { FORMS } from "@/forms/registry";
import { Btn, ErrBox } from "@/ui/controls";
import { confirm } from "@/ui/run";

const DEMOS = [
  { username: "admin", password: "Admin98", role: "Administrator" },
  { username: "mkovac", password: "Lijecnik98", role: "Liječnica pedijatrije" },
  { username: "ababic", password: "Sestra98", role: "Medicinska sestra" },
  { username: "ihorvat", password: "Laborant98", role: "Laboratorij" },
  { username: "jtomic", password: "Prijem98", role: "Prijemni ured" },
];

type Entry = { sep?: boolean; label?: string; form?: FormId; run?: () => void; perm?: Perm };

const MENUS: { label: string; entries: Entry[] }[] = [
  {
    label: "Datoteka",
    entries: [
      { label: "Promjena lozinke", form: "frmChangePassword" },
      { sep: true },
      { label: "Sigurnosna kopija", form: "frmBackup", perm: "admin.backup" },
      { label: "Vraćanje kopije", form: "frmRestore", perm: "admin.backup" },
      {
        label: "Uvoz pacijenata (Excel)",
        perm: "admin.org",
        run: () => {
          void importPatientsFile()
            .then((msg) => {
              if (msg) void useWm.getState().openModal("frmConfirmation", { title: "Uvoz", message: msg, mode: "ok" });
            })
            .catch((e: unknown) => {
              void useWm.getState().openModal("frmError", { title: "Uvoz", message: e instanceof Error ? e.message : "Uvoz nije uspio." });
            });
        },
      },
      { sep: true },
      { label: "Odjava", run: () => void signOut() },
    ],
  },
  {
    label: "Pacijenti",
    entries: [
      { label: "Pretraživanje", form: "frmPatientSearch", perm: "patient.read" },
      { label: "Novi pacijent", form: "frmPatientRegistration", perm: "patient.write" },
    ],
  },
  {
    label: "Ambulante",
    entries: [
      { label: "Pregled ambulanti", form: "frmClinicMain", perm: "clinic.work" },
      { label: "Čekaonica", form: "frmWaitingRoom", perm: "clinic.work" },
      { label: "Prijem u ambulantu", form: "frmPatientAdmission", perm: "clinic.work" },
      { label: "Dnevni raspored", form: "frmAppointmentList", perm: "clinic.work" },
      { label: "Radno mjesto liječnika", form: "frmDoctorWorkspace", perm: "clinic.work" },
    ],
  },
  {
    label: "Dokumentacija",
    entries: [
      { label: "Uputnice", form: "frmReferralManagement", perm: "patient.read" },
      { label: "Popis uputnica", form: "frmReferralList", perm: "patient.read" },
      { label: "Nova uputnica", form: "frmReferralCreate", perm: "clinic.exam" },
      { label: "Predlošci nalaza", form: "frmReportTemplates", perm: "templates" },
    ],
  },
  {
    label: "Hospitalizacija",
    entries: [
      { label: "Hospitalizacija", form: "frmHospitalizationMain", perm: "hosp.read" },
      { label: "Prijem na odjel", form: "frmHospitalAdmission", perm: "hosp.admit" },
      { label: "Trenutačno hospitalizirani", form: "frmHospitalizedPatients", perm: "hosp.read" },
      { label: "Raspored kreveta", form: "frmWardOverview", perm: "hosp.read" },
      { label: "Pregled soba", form: "frmRoomOverview", perm: "hosp.read" },
      { label: "Premještaj kreveta", form: "frmBedAssignment", perm: "hosp.read" },
      { label: "Terapije", form: "frmTherapyManagement", perm: "hosp.read" },
      { label: "Primjena terapije", form: "frmTherapyAdministration", perm: "hosp.read" },
    ],
  },
  {
    label: "Laboratorij",
    entries: [
      { label: "Laboratorij", form: "frmLaboratoryMain", perm: "lab.view" },
      { label: "Zahtjevi", form: "frmLaboratoryRequests", perm: "lab.view" },
      { label: "Novi zahtjev", form: "frmLaboratoryRequestDetails", perm: "lab.order" },
      { label: "Povijest nalaza", form: "frmLaboratoryHistory", perm: "lab.view" },
    ],
  },
  {
    label: "Šifrarnici",
    entries: [
      { label: "MKB-10", form: "frmMKBManagement", perm: "codes.read" },
      { label: "ATC", form: "frmATCManagement", perm: "codes.read" },
      { label: "Laboratorijske grupe", form: "frmLaboratoryGroupManagement", perm: "codes.read" },
      { label: "Laboratorijski parametri", form: "frmLaboratoryParameterManagement", perm: "codes.read" },
    ],
  },
  {
    label: "Administracija",
    entries: [
      { label: "Administracija", form: "frmAdminMain", perm: "admin.org" },
      { label: "Korisnički računi", form: "frmUserManagement", perm: "admin.users" },
      { label: "Klinike", form: "frmKlinikaManagement", perm: "admin.org" },
      { label: "Odjeli", form: "frmDepartmentManagement", perm: "admin.org" },
      { label: "Ambulante", form: "frmClinicManagement", perm: "admin.org" },
      { label: "Zaposlenici", form: "frmEmployeeManagement", perm: "admin.org" },
      { label: "Sobe", form: "frmRoomManagement", perm: "admin.org" },
      { label: "Kreveti", form: "frmBedManagement", perm: "admin.org" },
      { label: "Postavke", form: "frmSystemSettings", perm: "admin.settings" },
      { label: "Evidencija aktivnosti", form: "frmAuditLog", perm: "admin.audit" },
    ],
  },
  {
    label: "Izvješća",
    entries: [
      { label: "Ambulante", form: "frmReportAmbulatory", perm: "reports" },
      { label: "Hospitalizacije", form: "frmReportHospital", perm: "reports" },
      { label: "Laboratorij", form: "frmReportLab", perm: "reports" },
      { label: "Zaposlenici", form: "frmReportEmployees", perm: "reports" },
      { label: "Pacijenti", form: "frmReportPatients", perm: "reports" },
    ],
  },
  {
    label: "Prozor",
    entries: [
      { label: "Kaskadno", run: () => useWm.getState().cascade() },
      { label: "Poploči vodoravno", run: () => useWm.getState().tile("h") },
      { label: "Poploči okomito", run: () => useWm.getState().tile("v") },
      { sep: true },
      { label: "Zatvori sve", run: () => void useWm.getState().closeAll() },
    ],
  },
  {
    label: "Pomoć",
    entries: [
      { label: "Korisničke upute", form: "frmHelp" },
      { label: "O aplikaciji", form: "frmAbout" },
    ],
  },
];

async function signOut() {
  if (!(await confirm("Odjaviti se iz CIBIS?"))) return;
  await useWm.getState().closeAll();
  if (useWm.getState().windows.length) return;
  useBis.getState().logout();
}

function SmartIcon({ kind }: { kind: string }) {
  const p = { width: 16, height: 16, viewBox: "0 0 16 16", "aria-hidden": true } as const;
  if (kind === "frmWaitingRoom") {
    return (
      <svg {...p}>
        <rect x="2" y="2" width="12" height="12" fill="#fff" stroke="#16324a" />
        <path d="M8 4.2 V8 l2.4 1.6" fill="none" stroke="#16324a" strokeWidth="1.3" />
      </svg>
    );
  }
  if (kind === "frmHospitalizedPatients") {
    return (
      <svg {...p}>
        <rect x="1" y="8" width="14" height="4" fill="#9fd0ea" stroke="#16324a" />
        <rect x="3" y="5" width="5" height="3" fill="#fff" stroke="#16324a" />
      </svg>
    );
  }
  if (kind === "frmLaboratoryMain") {
    return (
      <svg {...p}>
        <path d="M6 1.5 h4 V6 l3 7.5 H3 L6 6 Z" fill="#d6f5c8" stroke="#16324a" />
      </svg>
    );
  }
  if (kind === "frmHelp") {
    return (
      <svg {...p}>
        <circle cx="8" cy="8" r="6" fill="#fff6b0" stroke="#16324a" />
        <text x="8" y="12" textAnchor="middle" fontSize="10" fontFamily="Tahoma" fill="#16324a">?</text>
      </svg>
    );
  }
  if (kind === "exit") {
    return (
      <svg {...p}>
        <path d="M2 2 h7 v3 H8 V3.5 H4 v9 H8 V11 h1 v3 H2 Z" fill="#f3c2c2" stroke="#16324a" />
        <path d="M9 8 h5 M12 5.5 L14.5 8 12 10.5" fill="none" stroke="#16324a" />
      </svg>
    );
  }
  return (
    <svg {...p}>
      <circle cx="8" cy="5" r="2.5" fill="#24577a" />
      <path d="M3.2 13.5 c.6-3.4 8.8-3.4 9.6 0 Z" fill="#24577a" />
    </svg>
  );
}

export function BisApp() {
  const session = useSession();
  useEffect(() => {
    installEmbeddedMkb();
  }, []);
  if (!session) return <Login />;
  return <Desktop />;
}

function Login() {
  const db = useDb();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  async function submit(user = username, pass = password) {
    setBusy(true);
    setErrors([]);
    try {
      const session = await useBis.getState().login(user.trim(), pass);
      const account = useBis.getState().db.users.find((u) => u.id === session.userId);
      if (account?.mustChangePassword) useWm.getState().open("frmChangePassword");
    } catch (e) {
      setErrors([e instanceof Error ? e.message : "Prijava nije uspjela."]);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="oas">
      <div className="oas-top">
        <b>CIBIS</b>
        <span>Datoteka</span>
        <span>Pomoć</span>
        <span className="oas-top-gap">{db.settings.hospitalName}</span>
      </div>
      <div className="oas-canvas">
        <div className="oas-watermark" aria-hidden="true">
          <div className="wm1">CIBIS</div>
          <div className="wm2">Forms</div>
        </div>
        <form
          className="oas-dlg"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <div className="oas-dlg-title">
            <span>Prijava korisnika</span>
            <span>□ ×</span>
          </div>
          <div className="oas-dlg-body">
            <ErrBox errors={errors} />
            <div className="frow">
              <span className="flbl">Korisničko ime</span>
              <span className="fctl"><input className="inp lite" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" /></span>
            </div>
            <div className="frow">
              <span className="flbl">Lozinka</span>
              <span className="fctl"><input className="inp lite" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" /></span>
            </div>
            <div className="frow">
              <span className="flbl">Baza</span>
              <span className="fctl"><input className="inp lite short" value="CIBIS" disabled /></span>
            </div>
            <div className="oas-btns">
              <Btn primary type="submit" disabled={busy}>Prijava</Btn>
              <Btn type="button" disabled={busy} onClick={() => { setUsername(""); setPassword(""); setErrors([]); }}>Odustani</Btn>
            </div>
          </div>
        </form>
        <div className="oas-demo">
          <div className="of-query"><span className="of-qlab">Probni računi</span><span className="of-rec">klik na redak upisuje prijavu</span></div>
          <div className="gridwrap ofgrid">
            <table className="grid">
              <thead>
                <tr>
                  <th>Korisnik</th>
                  <th>Uloga</th>
                  <th>Lozinka</th>
                </tr>
              </thead>
              <tbody>
                {DEMOS.map((d) => (
                  <tr key={d.username} onClick={() => { setUsername(d.username); setPassword(d.password); }}>
                    <td>{d.username}</td>
                    <td>{d.role}</td>
                    <td>{d.password}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function Desktop() {
  const db = useDb();
  const session = useSession();
  const wm = useWm();
  const desk = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState<string | null>(null);
  const [clock, setClock] = useState("");

  useEffect(() => {
    const el = desk.current;
    if (!el) return;
    const apply = () => useWm.getState().setDesk(el.clientWidth, el.clientHeight);
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const tick = () =>
      setClock(
        new Date().toLocaleString("hr-HR", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
      );
    tick();
    const id = window.setInterval(tick, 30000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu(null);
    };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  function allowed(perm?: Perm) {
    if (!perm || !session) return true;
    return can(session.role, perm);
  }

  function menuEntries(entries: Entry[]) {
    const kept = entries.filter((entry) => entry.sep || allowed(entry.perm));
    const trimmed: Entry[] = [];
    for (const entry of kept) {
      if (entry.sep) {
        if (trimmed.length && !trimmed[trimmed.length - 1]?.sep) trimmed.push(entry);
      } else trimmed.push(entry);
    }
    while (trimmed.at(-1)?.sep) trimmed.pop();
    return trimmed;
  }

  const menus = MENUS.map((m) => ({ ...m, entries: menuEntries(m.entries) })).filter((m) => m.entries.some((e) => !e.sep));
  const tools: { label: string; form: FormId; perm: Perm }[] = [
    { label: "Pacijenti", form: "frmPatientSearch", perm: "patient.read" },
    { label: "Čekaonica", form: "frmWaitingRoom", perm: "clinic.work" },
    { label: "Odjel", form: "frmHospitalizedPatients", perm: "hosp.read" },
    { label: "Laboratorij", form: "frmLaboratoryMain", perm: "lab.view" },
    { label: "Pomoć", form: "frmHelp", perm: "patient.read" },
  ];

  function activate(entry: Entry) {
    setMenu(null);
    if (entry.run) entry.run();
    else if (entry.form) useWm.getState().open(entry.form);
  }

  const role = session ? ROLE_LABEL[session.role] : "";

  return (
    <div className="app">
      <div className="titlebar apptitle">
        <span className="caption">CIBIS — {db.settings.hospitalName}</span>
      </div>
      <div className="menubar" onPointerDown={(e) => e.stopPropagation()}>
        {menus.map((m) => (
          <div className="menu" key={m.label}>
            <button type="button" className={menu === m.label ? "mi on" : "mi"} onClick={() => setMenu((cur) => (cur === m.label ? null : m.label))}>
              {m.label}
            </button>
            {menu === m.label ? (
              <div className="popup" onPointerDown={(e) => e.stopPropagation()}>
                {m.entries.map((entry, i) =>
                  entry.sep ? (
                    <div className="sep" key={`s${i}`} />
                  ) : (
                    <button type="button" className="item" key={entry.label} onClick={() => activate(entry)}>
                      {entry.label}
                    </button>
                  ),
                )}
              </div>
            ) : null}
          </div>
        ))}
      </div>
      <div className="toolbar smartbar">
        {tools
          .filter((t) => t.form === "frmHelp" || allowed(t.perm))
          .map((t) => (
            <button type="button" className="tb smart" key={t.form} title={t.label} onClick={() => useWm.getState().open(t.form)}>
              <SmartIcon kind={t.form} />
              <span>{t.label}</span>
            </button>
          ))}
        <span className="smart-sep" />
        <button type="button" className="tb smart" title="Odjava" onClick={() => void signOut()}>
          <SmartIcon kind="exit" />
          <span>Izlaz</span>
        </button>
      </div>
      <div className="desktop" ref={desk}>
        {wm.windows.length === 0 ? (
          <div className="oas-watermark" aria-hidden="true">
            <div className="wm1">CIBIS</div>
            <div className="wm2">Forms</div>
          </div>
        ) : null}
        {wm.windows.map((w) => (
          <WindowView key={w.id} win={w} active={wm.activeId === w.id} />
        ))}
        {wm.modals.map((m, i) => (
          <ModalView key={m.id} id={m.id} type={m.type} title={m.title} params={m.params} z={1000000 + i} />
        ))}
      </div>
      <div className="taskbar">
        {wm.windows.map((w) => (
          <button
            type="button"
            key={w.id}
            className={wm.activeId === w.id && !w.minimized ? "tb task on" : "tb task"}
            onClick={() => (w.minimized || wm.activeId !== w.id ? useWm.getState().restore(w.id) : useWm.getState().minimize(w.id))}
          >
            {w.title}
          </button>
        ))}
      </div>
      <div className="statusbar">
        <span className="stat msg">{wm.status || "Spremno"}</span>
        <span className="stat">Način: Normal</span>
        <span className="stat">Baza: lokalno</span>
        <span className="stat" title={session?.displayName}>{session?.displayName}</span>
        <span className="stat">{role}</span>
        <span className="stat">{clock || " "}</span>
      </div>
    </div>
  );
}

const GROW = new Set<FormId>(["frmPatientCard", "frmMedicalExamination", "frmDailyReport", "frmDischargeSummary"]);

function ModalView({ id, type, title, params, z }: { id: string; type: FormId; title: string; params: Record<string, string>; z: number }) {
  const Cmp = FORMS[type];
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  function drag(e: ReactPointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest("button")) return;
    const host = (e.currentTarget.parentElement as HTMLElement);
    const back = host.parentElement as HTMLElement;
    const rect = host.getBoundingClientRect();
    const base = back.getBoundingClientRect();
    const start = pos ?? { x: rect.left - base.left, y: rect.top - base.top };
    const sx = e.clientX;
    const sy = e.clientY;
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => {
      const nx = Math.max(0, Math.min(base.width - 80, start.x + ev.clientX - sx));
      const ny = Math.max(0, Math.min(base.height - 40, start.y + ev.clientY - sy));
      setPos({ x: nx, y: ny });
    };
    const up = () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
  }
  return (
    <div className="modal-back" style={{ zIndex: z }}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        style={pos ? { position: "absolute", left: pos.x, top: pos.y, margin: 0 } : undefined}
      >
        <div className="titlebar wintitle" onPointerDown={drag}>
          <span className="caption">{title}</span>
          <span className="winbtns">
            <button type="button" className="wbtn" aria-label="Zatvori" onClick={() => useWm.getState().closeModal(id, null)}>
              ×
            </button>
          </span>
        </div>
        <div className="body" style={{ minHeight: 220, maxHeight: "70dvh", overflow: "auto" }}>
          <Cmp windowId={id} params={params} />
        </div>
      </div>
    </div>
  );
}

function WindowView({ win, active }: { win: Win; active: boolean }) {
  const Cmp = FORMS[win.type];
  function drag(e: ReactPointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || win.maximized) return;
    useWm.getState().focus(win.id);
    const sx = e.clientX;
    const sy = e.clientY;
    const ox = win.x;
    const oy = win.y;
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => useWm.getState().move(win.id, ox + ev.clientX - sx, oy + ev.clientY - sy);
    const up = () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
  }
  function resize(e: ReactPointerEvent<HTMLDivElement>) {
    e.stopPropagation();
    if (e.button !== 0 || win.maximized) return;
    const sx = e.clientX;
    const sy = e.clientY;
    const ow = win.w;
    const oh = win.h;
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => useWm.getState().resize(win.id, ow + ev.clientX - sx, oh + ev.clientY - sy);
    const up = () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
  }
  return (
    <section
      className={win.maximized ? "win max" : "win"}
      style={
        win.minimized
          ? { display: "none" }
          : win.maximized
            ? { zIndex: win.z }
            : { left: win.x, top: win.y, width: win.w, height: win.h, zIndex: win.z }
      }
      onPointerDown={() => useWm.getState().focus(win.id)}
    >
      <div className={active ? "titlebar wintitle" : "titlebar wintitle off"} onPointerDown={drag} onDoubleClick={() => useWm.getState().toggleMax(win.id)}>
        <span className="caption">{win.title}</span>
        <span className="winbtns">
          <button type="button" className="wbtn" aria-label="Smanji" onPointerDown={(e) => e.stopPropagation()} onClick={() => useWm.getState().minimize(win.id)}>
            _
          </button>
          <button type="button" className="wbtn" aria-label="Povećaj" onPointerDown={(e) => e.stopPropagation()} onClick={() => useWm.getState().toggleMax(win.id)}>
            □
          </button>
          <button type="button" className="wbtn" aria-label="Zatvori" onPointerDown={(e) => e.stopPropagation()} onClick={() => void useWm.getState().close(win.id)}>
            ×
          </button>
        </span>
      </div>
      <div className={GROW.has(win.type) ? "body fill" : "body"}>
        <Cmp windowId={win.id} params={win.params} />
      </div>
      {win.maximized ? null : <div className="grip" onPointerDown={resize} />}
    </section>
  );
}
