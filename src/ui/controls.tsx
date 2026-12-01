import { useEffect, useMemo, useState, type ReactNode } from "react";

export function Btn({
  children,
  onClick,
  disabled,
  type = "button",
  primary,
  title,
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit";
  primary?: boolean;
  title?: string;
}) {
  return (
    <button type={type} className={primary ? "btn primary" : "btn"} disabled={disabled} onClick={onClick} title={title}>
      {children}
    </button>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="frow">
      <span className="flbl">{label}</span>
      <span className="fctl">{children}</span>
    </label>
  );
}

function isoToDmy(iso: string) {
  if (!iso) return "";
  const [y, m, d] = iso.slice(0, 10).split("-");
  if (!y || !m || !d || y.length < 4) return iso;
  return `${d}/${m}/${y}`;
}

function maskDate(raw: string, prev: string) {
  if (raw.length < prev.length) return raw.replace(/[^\d/]/g, "").slice(0, 10);
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  const day = digits.slice(0, 2);
  let out = day;
  if (day.length < 2) return out;
  out += "/";
  const rest = digits.slice(2);
  if (!rest) return out;
  const first = Number(rest[0]);
  if (first >= 2) {
    out += rest[0] + "/";
    out += rest.slice(1, 5);
    return out;
  }
  if (rest.length === 1) return out + rest;
  out += rest.slice(0, 2) + "/";
  out += rest.slice(2, 6);
  return out;
}

function dmyToIso(text: string) {
  const m = text.trim().match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/);
  if (!m) return "";
  const d = m[1]!.padStart(2, "0");
  const mo = m[2]!.padStart(2, "0");
  const iso = `${m[3]}-${mo}-${d}`;
  const dt = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(dt.getTime())) return "";
  return iso;
}

function DateTxt({
  value,
  onChange,
  disabled,
  readOnly,
}: {
  value: string;
  onChange?: (v: string) => void;
  disabled?: boolean;
  readOnly?: boolean;
}) {
  const [text, setText] = useState(isoToDmy(value));
  useEffect(() => setText(isoToDmy(value)), [value]);
  return (
    <input
      className="inp"
      inputMode="numeric"
      placeholder="dd/mm/gggg"
      value={text}
      disabled={disabled}
      readOnly={readOnly}
      onChange={(e) => {
        const t = maskDate(e.target.value, text);
        setText(t);
        if (!t.trim()) onChange?.("");
        const iso = dmyToIso(t);
        if (iso) onChange?.(iso);
      }}
    />
  );
}

export function Txt({
  value,
  onChange,
  disabled,
  type = "text",
  maxLength,
  placeholder,
  readOnly,
}: {
  value: string;
  onChange?: (v: string) => void;
  disabled?: boolean;
  type?: string;
  maxLength?: number;
  placeholder?: string;
  readOnly?: boolean;
}) {
  if (type === "date") return <DateTxt value={value} onChange={onChange} disabled={disabled} readOnly={readOnly} />;
  return (
    <input
      className="inp"
      type={type}
      value={value}
      disabled={disabled}
      readOnly={readOnly}
      maxLength={maxLength}
      placeholder={placeholder}
      onChange={(e) => onChange?.(e.target.value)}
    />
  );
}

export function Area({
  value,
  onChange,
  disabled,
  rows = 4,
}: {
  value: string;
  onChange?: (v: string) => void;
  disabled?: boolean;
  rows?: number;
}) {
  return (
    <textarea className="area" rows={rows} value={value} disabled={disabled} onChange={(e) => onChange?.(e.target.value)} />
  );
}

export function Cmb({
  value,
  onChange,
  options,
  disabled,
  allowCustom,
}: {
  value: string;
  onChange?: (v: string) => void;
  options: { value: string; label: string }[];
  disabled?: boolean;
  allowCustom?: boolean;
}) {
  const listId = useMemo(() => "dl" + Math.random().toString(36).slice(2), []);
  if (allowCustom) {
    const known = options.some((o) => o.value === value);
    const all = known || !value ? options : [{ value, label: value }, ...options];
    return (
      <>
        <input className="inp" list={listId} value={value} disabled={disabled} onChange={(e) => onChange?.(e.target.value)} />
        <datalist id={listId}>
          {all.map((o) => (
            <option key={o.value || "empty"} value={o.value}>
              {o.label}
            </option>
          ))}
        </datalist>
      </>
    );
  }
  return (
    <select className="inp" value={value} disabled={disabled} onChange={(e) => onChange?.(e.target.value)}>
      {options.map((o) => (
        <option key={o.value || "empty"} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function Check({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange?: (v: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <label className="check">
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange?.(e.target.checked)} />
      {label}
    </label>
  );
}

export function Radios({
  value,
  onChange,
  options,
  disabled,
  name,
}: {
  value: string;
  onChange?: (v: string) => void;
  options: { value: string; label: string }[];
  disabled?: boolean;
  name: string;
}) {
  return (
    <span className="check" style={{ flexWrap: "wrap" }}>
      {options.map((o) => (
        <label key={o.value} className="radio check">
          <input type="radio" name={name} checked={value === o.value} disabled={disabled} onChange={() => onChange?.(o.value)} />
          {o.label}
        </label>
      ))}
    </span>
  );
}

export function Num({
  value,
  onChange,
  min = 0,
  max = 99,
  disabled,
}: {
  value: number;
  onChange?: (v: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
}) {
  const set = (n: number) => onChange?.(Math.min(max, Math.max(min, n)));
  return (
    <span className="num">
      <input
        className="inp"
        type="number"
        value={Number.isFinite(value) ? value : 0}
        min={min}
        max={max}
        disabled={disabled}
        onChange={(e) => set(Number(e.target.value))}
      />
      <button type="button" className="btn spin" disabled={disabled} onClick={() => set(value + 1)}>
        +
      </button>
      <button type="button" className="btn spin" disabled={disabled} onClick={() => set(value - 1)}>
        −
      </button>
    </span>
  );
}

export function ListBox({
  options,
  selected,
  onChange,
  multiple = true,
}: {
  options: { value: string; label: string }[];
  selected: string[];
  onChange: (v: string[]) => void;
  multiple?: boolean;
}) {
  return (
    <select
      multiple={multiple}
      className="listbox"
      value={multiple ? selected : selected[0] ?? ""}
      onChange={(e) => onChange([...e.target.selectedOptions].map((o) => o.value))}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function CityBox({
  city,
  places,
  onPick,
  onChange,
}: {
  city: string;
  places: { city: string; postal: string }[];
  onChange: (city: string) => void;
  onPick: (city: string, postal: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const q = city.trim().toLowerCase();
  const hits = q.length < 2 ? [] : places.filter((p) => p.city.toLowerCase().includes(q)).slice(0, 8);
  return (
    <span className="suggest">
      <input
        className="inp"
        value={city}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 150)}
      />
      {open && hits.length ? (
        <div className="suggest-pop">
          {hits.map((h) => (
            <button
              type="button"
              key={h.city + h.postal}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                onPick(h.city, h.postal);
                setOpen(false);
              }}
            >
              {h.city} · {h.postal}
            </button>
          ))}
        </div>
      ) : null}
    </span>
  );
}

export function PickList({
  title,
  options,
  selected,
  onClose,
  onOk,
}: {
  title: string;
  options: { value: string; label: string }[];
  selected: string[];
  onClose: () => void;
  onOk: (ids: string[]) => void;
}) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(selected);
  const view = options.filter((o) => o.label.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className="modal-back" style={{ position: "fixed", zIndex: 1000000 }} onPointerDown={onClose}>
      <div className="modal" role="dialog" style={{ width: "min(440px, 100%)" }} onPointerDown={(e) => e.stopPropagation()}>
        <div className="titlebar">
          <span className="caption">{title}</span>
          <span className="winbtns">
            <button type="button" className="wbtn" aria-label="Zatvori" onClick={onClose}>
              ×
            </button>
          </span>
        </div>
        <div className="body" style={{ padding: 8, display: "flex", flexDirection: "column", gap: 6, minHeight: 280 }}>
          <Field label="Pretraga">
            <Txt value={q} onChange={setQ} placeholder="Upišite dio naziva" />
          </Field>
          <ListBox
            options={view}
            selected={sel}
            onChange={(v) => {
              const visible = new Set(view.map((o) => o.value));
              setSel([...sel.filter((id) => !visible.has(id)), ...v]);
            }}
          />
          <div className="cmdbar">
            <Btn primary onClick={() => onOk(sel)}>
              U redu
            </Btn>
            <Btn onClick={onClose}>Odustani</Btn>
          </div>
        </div>
      </div>
    </div>
  );
}

export type Col<T> = { key: string; title: string; width?: string; value: (row: T) => string | number };

function cellPx(text: string, bold: boolean) {
  if (typeof document === "undefined") return text.length * 8;
  const canvas = cellPx.canvas || (cellPx.canvas = document.createElement("canvas"));
  const ctx = canvas.getContext("2d");
  if (!ctx) return text.length * 8;
  ctx.font = `${bold ? "700 " : ""}13px Tahoma, "Microsoft Sans Serif", "Liberation Sans", sans-serif`;
  return ctx.measureText(text).width;
}
cellPx.canvas = null as HTMLCanvasElement | null;

export function DataGrid<T extends { id: string }>({
  columns,
  rows,
  selected,
  onSelect,
  onOpen,
  height,
}: {
  columns: Col<T>[];
  rows: T[];
  selected?: string | null;
  onSelect?: (row: T) => void;
  onOpen?: (row: T) => void;
  height?: number | string;
}) {
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);
  const [q, setQ] = useState("");
  const view = useMemo(() => {
    let list = rows;
    if (q.trim()) {
      const s = q.trim().toLowerCase();
      list = list.filter((r) => columns.some((c) => String(c.value(r)).toLowerCase().includes(s)));
    }
    if (sort) {
      const col = columns.find((c) => c.key === sort.key);
      if (col) {
        list = [...list].sort((a, b) => String(col.value(a)).localeCompare(String(col.value(b)), "hr", { numeric: true }) * sort.dir);
      }
    }
    return list;
  }, [rows, q, sort, columns]);

  const shown = view.length > 200 ? view.slice(0, 200) : view;
  const recAt = selected ? shown.findIndex((r) => r.id === selected) : -1;
  const filler = Math.max(0, 8 - shown.length);
  const widths = columns.map((c) => {
    let w = cellPx(`${c.title} ▼`, true);
    const sample = shown.length > 40 ? shown.slice(0, 40) : shown;
    for (const row of sample) w = Math.max(w, cellPx(String(c.value(row)), false));
    return Math.ceil(w) + 14;
  });
  const template = widths.map((w) => `${w}px`).join(" ");

  return (
    <div className="of-block">
      <div className="of-query">
        <span className="of-qlab">Upit</span>
        <input className="inp qinp" value={q} placeholder="uvjet…" onChange={(e) => setQ(e.target.value)} aria-label="Upit po bloku" />
        <span className="of-rec">
          {view.length === 0 ? "Nema zapisa" : `Zapis ${recAt >= 0 ? recAt + 1 : 1} / ${view.length}`}
          {view.length > shown.length ? ` · prikaz ${shown.length}` : ""}
        </span>
      </div>
      <div className="gridwrap ofgrid" style={{ height: height ?? "auto", flex: 1 }}>
        <div className="gridcss" style={{ gridTemplateColumns: template }} role="grid">
          {columns.map((c) => (
            <button
              type="button"
              key={c.key}
              className="gh"
              onClick={() => setSort((s) => ({ key: c.key, dir: s?.key === c.key && s.dir === 1 ? -1 : 1 }))}
            >
              {c.title}
              {sort?.key === c.key ? (sort.dir === 1 ? " ▲" : " ▼") : ""}
            </button>
          ))}
          {shown.map((r) =>
            columns.map((c, i) => (
              <div
                key={r.id + c.key}
                className={selected === r.id ? "gd sel" : "gd"}
                role="gridcell"
                onClick={() => onSelect?.(r)}
                onDoubleClick={() => onOpen?.(r)}
              >
                {i === 0 && selected === r.id ? "▸ " : ""}
                {c.value(r)}
              </div>
            )),
          )}
          {Array.from({ length: filler }, (_, n) =>
            columns.map((c) => <div key={`pad${n}${c.key}`} className="gd pad" />),
          )}
        </div>
      </div>
    </div>
  );
}

export type TNode = { id: string; label: string; children?: TNode[] };

function Node({
  node,
  depth,
  selected,
  onSelect,
}: {
  node: TNode;
  depth: number;
  selected?: string;
  onSelect: (id: string) => void;
}) {
  const [open, setOpen] = useState(true);
  const has = !!node.children?.length;
  return (
    <div>
      <button
        type="button"
        className={selected === node.id ? "tnode on" : "tnode"}
        style={{ paddingLeft: 4 + depth * 14 }}
        onClick={() => {
          if (has) setOpen((v) => !v);
          onSelect(node.id);
        }}
      >
        {has ? (open ? "− " : "+ ") : "  "}
        {node.label}
      </button>
      {has && open
        ? node.children!.map((c) => <Node key={c.id} node={c} depth={depth + 1} selected={selected} onSelect={onSelect} />)
        : null}
    </div>
  );
}

export function TreeView({ nodes, selected, onSelect }: { nodes: TNode[]; selected?: string; onSelect: (id: string) => void }) {
  return (
    <div className="tree" role="tree">
      {nodes.map((n) => (
        <Node key={n.id} node={n} depth={0} selected={selected} onSelect={onSelect} />
      ))}
    </div>
  );
}

export function Tabs({
  tabs,
  value,
  onChange,
}: {
  tabs: { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((t) => (
        <button type="button" key={t.id} role="tab" aria-selected={value === t.id} className={value === t.id ? "tab on" : "tab"} onClick={() => onChange(t.id)}>
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function GB({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="gb">
      <legend>{title}</legend>
      {children}
    </fieldset>
  );
}

export function FormShell({ children, commands }: { children: ReactNode; commands?: ReactNode }) {
  return (
    <div className="form of-canvas">
      <div className="form-scroll">{children}</div>
      {commands ? <div className="cmdbar of-cmds">{commands}</div> : null}
    </div>
  );
}

export function ErrBox({ errors }: { errors: string[] }) {
  if (!errors.length) return null;
  return (
    <div className="errbox" role="alert">
      {errors.map((e) => (
        <div key={e}>{e}</div>
      ))}
    </div>
  );
}

export function Split({ left, right, side }: { left: ReactNode; right: ReactNode; side?: boolean }) {
  return (
    <div className="split">
      <div className={side ? "pane side" : "pane"}>{left}</div>
      <div className="pane">{right}</div>
    </div>
  );
}

export function Meter({ value }: { value: number }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="meter" title={`${v}%`}>
      <div style={{ width: `${v}%` }} />
    </div>
  );
}

const MONTHS = ["siječanj", "veljača", "ožujak", "travanj", "svibanj", "lipanj", "srpanj", "kolovoz", "rujan", "listopad", "studeni", "prosinac"];

export function MonthCal({ value, onChange }: { value: string; onChange: (iso: string) => void }) {
  const base = value ? new Date(value + "T12:00:00") : new Date();
  const [cursor, setCursor] = useState(new Date(base.getFullYear(), base.getMonth(), 1));
  const y = cursor.getFullYear();
  const m = cursor.getMonth();
  const first = new Date(y, m, 1).getDay();
  const start = (first + 6) % 7;
  const days = new Date(y, m + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(start).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const iso = (d: number) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  return (
    <div className="cal">
      <div className="calhead">
        <button type="button" className="btn" onClick={() => setCursor(new Date(y, m - 1, 1))}>
          ◀
        </button>
        <b>
          {MONTHS[m]} {y}
        </b>
        <button type="button" className="btn" onClick={() => setCursor(new Date(y, m + 1, 1))}>
          ▶
        </button>
      </div>
      <table>
        <thead>
          <tr>
            {"PTCSRČN".length ? ["P", "U", "S", "Č", "P", "S", "N"].map((d, i) => <th key={d + i}>{d}</th>) : null}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: Math.ceil(cells.length / 7) }, (_, r) => (
            <tr key={r}>
              {cells.slice(r * 7, r * 7 + 7).map((d, i) => (
                <td key={i}>
                  {d ? (
                    <button type="button" className={value === iso(d) ? "day on" : "day"} onClick={() => onChange(iso(d))}>
                      {d}
                    </button>
                  ) : null}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function CrudBar({
  onNew,
  onSave,
  onEdit,
  onDelete,
  onUndo,
  onRefresh,
  onClose,
  canSave,
  canMutate,
  extra,
}: {
  onNew: () => void;
  onSave: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onUndo: () => void;
  onRefresh: () => void;
  onClose: () => void;
  canSave: boolean;
  canMutate: boolean;
  extra?: ReactNode;
}) {
  return (
    <>
      {canMutate ? (
        <>
          <Btn onClick={onNew}>Novi</Btn>
          <Btn primary onClick={onSave} disabled={!canSave}>
            Spremi
          </Btn>
          <Btn onClick={onEdit}>Uredi</Btn>
          <Btn onClick={onDelete}>Obriši</Btn>
        </>
      ) : null}
      <Btn onClick={onUndo}>Poništi</Btn>
      <Btn onClick={onRefresh}>Osvježi</Btn>
      {extra}
      <Btn onClick={onClose}>Zatvori</Btn>
    </>
  );
}
