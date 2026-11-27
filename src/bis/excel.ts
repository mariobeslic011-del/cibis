import { jmbgOk, makeJmbg, sexFromJmbg } from "./helpers";
import { useBis } from "./store";
import type { Sex } from "./types";

function cell(row: Record<string, unknown>, keys: string[]) {
  for (const key of Object.keys(row)) {
    const norm = key.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/[^a-z0-9]/g, "");
    if (keys.includes(norm)) return String(row[key] ?? "").trim();
  }
  return "";
}

function asDate(value: string) {
  const text = value.trim();
  if (!text) return "";
  if (/^\d{4}-\d{2}-\d{2}/.test(text)) return text.slice(0, 10);
  const m = text.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})/);
  if (m) return `${m[3]}-${m[2]!.padStart(2, "0")}-${m[1]!.padStart(2, "0")}`;
  const n = Number(text);
  if (Number.isFinite(n) && n > 20000 && n < 80000) {
    const utc = new Date(Date.UTC(1899, 11, 30) + n * 86400000);
    const p = (x: number) => String(x).padStart(2, "0");
    return `${utc.getUTCFullYear()}-${p(utc.getUTCMonth() + 1)}-${p(utc.getUTCDate())}`;
  }
  return "";
}

function asSex(value: string, jmbg: string): Sex {
  const v = value.toLowerCase();
  if (v.startsWith("ž") || v.startsWith("z") || v === "f") return "Ž";
  if (v.startsWith("m")) return "M";
  return sexFromJmbg(jmbg) || "N";
}

export async function importPatientsFile() {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".xlsx,.xls";
  const file = await new Promise<File | null>((resolve) => {
    input.onchange = () => resolve(input.files?.[0] ?? null);
    input.click();
  });
  if (!file) return;
  const XLSX = await import("xlsx");
  const book = XLSX.read(await file.arrayBuffer(), { type: "array" });
  const sheet = book.Sheets[book.SheetNames[0] ?? ""];
  if (!sheet) throw new Error("Datoteka nema list.");
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
  const parsed = rows.map((row) => {
    const firstName = cell(row, ["ime", "firstname"]);
    const lastName = cell(row, ["prezime", "lastname"]);
    const birthDate = asDate(cell(row, ["datumrodjenja", "rodenje", "birthdate", "datum"]));
    let jmbg = cell(row, ["jmbg"]).replace(/\D/g, "");
    const sex = asSex(cell(row, ["spol", "sex"]), jmbg);
    if (!jmbg && birthDate && sex !== "N") {
      try {
        jmbg = makeJmbg(birthDate, sex === "Ž", "41", 30);
      } catch {
        jmbg = "";
      }
    }
    if (jmbg && !jmbgOk(jmbg)) jmbg = "";
    return {
      firstName,
      lastName,
      jmbg,
      birthDate,
      sex,
      birthPlace: cell(row, ["mjestorodenja", "rodjen"]),
      street: cell(row, ["ulica", "adresa", "street"]),
      houseNo: cell(row, ["kucnibroj", "broj"]),
      city: cell(row, ["grad", "mjesto", "city"]),
      postal: cell(row, ["posta", "postanskibroj", "postal"]),
      phone: cell(row, ["telefon", "mobitel", "phone"]),
      email: cell(row, ["email", "eposta"]),
      guardianFirst: "",
      guardianLast: "",
      guardianPhone: "",
      guardianRelation: "",
      insurance: cell(row, ["osiguranje", "zzo"]),
      insuranceNo: cell(row, ["brojosiguranika", "brojosiguranja"]),
      notes: cell(row, ["napomena", "napomene"]),
    };
  });
  const result = useBis.getState().importPatients(parsed);
  const tail = result.skipped.slice(0, 8).join("\n");
  return `Uvezeno ${result.added}. Preskočeno ${result.skipped.length}.${tail ? "\n" + tail : ""}`;
}

async function pickBook() {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".xlsx,.xls";
  const file = await new Promise<File | null>((resolve) => {
    input.onchange = () => resolve(input.files?.[0] ?? null);
    input.click();
  });
  if (!file) return null;
  const XLSX = await import("xlsx");
  return XLSX.read(await file.arrayBuffer(), { type: "array" });
}

export async function importLabCatalogFile() {
  const book = await pickBook();
  if (!book) return "";
  const XLSX = await import("xlsx");
  const groups: { code: string; name: string; description: string }[] = [];
  const params: { groupCode: string; name: string; abbr: string; refRange: string; resultType: "brojčani" | "opisni"; unit: string }[] = [];
  for (const name of book.SheetNames) {
    const sheet = book.Sheets[name];
    if (!sheet) continue;
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
    const low = name.toLowerCase();
    for (const row of rows) {
      const code = cell(row, ["oznaka", "kod", "code", "sifra"]);
      const groupCode = cell(row, ["grupa", "oznakagrupe", "kodgrupe", "group"]);
      const title = cell(row, ["naziv", "parametar", "name"]);
      const abbr = cell(row, ["kratica", "skracenica", "abbr", "oznakaparametra"]);
      const refRange = cell(row, ["referentno", "referentniinterval", "raspon", "ref"]);
      const unit = cell(row, ["jedinica", "unit", "mjerna"]);
      const tip = cell(row, ["tip", "tiprezultata", "resulttype"]).toLowerCase();
      const description = cell(row, ["opis", "description"]);
      const looksParam = low.includes("param") || !!refRange || !!unit || !!abbr || !!groupCode;
      if (looksParam && (title || abbr)) {
        params.push({
          groupCode: groupCode || code,
          name: title || abbr,
          abbr: abbr,
          refRange,
          resultType: tip.startsWith("opis") ? "opisni" : "brojčani",
          unit,
        });
      } else if (code && title) {
        groups.push({ code, name: title, description });
      }
    }
  }
  if (!groups.length && !params.length) throw new Error("U datoteci nema grupa ni parametara. Stupci: oznaka, naziv, opis, grupa, kratica, referentno, jedinica, tip.");
  const result = useBis.getState().importLabCatalog(groups, params);
  return `Uvezeno grupa: ${result.groups}, parametara: ${result.params}.`;
}

export async function importMkbFile() {
  const book = await pickBook();
  if (!book) return 0;
  const XLSX = await import("xlsx");
  const rows: { code: string; name: string; category: string }[] = [];
  for (const name of book.SheetNames) {
    const sheet = book.Sheets[name];
    if (!sheet) continue;
    for (const row of XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" })) {
      const code = cell(row, ["sifra", "mkb", "kod", "code", "oznaka"]);
      const title = cell(row, ["naziv", "dijagnoza", "name"]);
      const category = cell(row, ["kategorija", "skupina", "category"]) || "Ostalo";
      if (code && title) rows.push({ code, name: title, category });
    }
  }
  if (!rows.length) throw new Error("U datoteci nema MKB šifri. Stupci: šifra, naziv, kategorija.");
  return useBis.getState().importMkb(rows);
}

export async function importAtcFile() {
  const book = await pickBook();
  if (!book) return 0;
  const XLSX = await import("xlsx");
  const rows: { code: string; name: string; group: string; form: string }[] = [];
  for (const name of book.SheetNames) {
    const sheet = book.Sheets[name];
    if (!sheet) continue;
    for (const row of XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" })) {
      const code = cell(row, ["atc", "sifra", "kod", "code", "oznaka"]);
      const title = cell(row, ["naziv", "lijek", "name"]);
      const group = cell(row, ["skupina", "grupa", "group"]) || "Ostalo";
      const form = cell(row, ["oblik", "form"]);
      if (code && title) rows.push({ code, name: title, group, form });
    }
  }
  if (!rows.length) throw new Error("U datoteci nema ATC šifri. Stupci: šifra, naziv, skupina, oblik.");
  return useBis.getState().importAtc(rows);
}
