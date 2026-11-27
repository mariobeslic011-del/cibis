import { i as __toESM } from "../_runtime.mjs";
import { K as require_react, b as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as create, t as persist } from "../_libs/zustand.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-u-tiQomB.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ValError = class extends Error {
	messages;
	constructor(messages) {
		super(messages[0] ?? "Podaci nisu ispravni.");
		this.name = "ValError";
		this.messages = messages;
	}
};
function pad(n) {
	return String(n).padStart(2, "0");
}
function todayISO(d = /* @__PURE__ */ new Date()) {
	return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function isoAt(dayOffset, hh, mm) {
	const d = /* @__PURE__ */ new Date();
	d.setDate(d.getDate() + dayOffset);
	d.setHours(hh, mm, 0, 0);
	return d.toISOString();
}
function fmtDate(iso) {
	if (!iso) return "";
	const [y, m, d] = iso.slice(0, 10).split("-");
	if (!y || !m || !d) return iso;
	return `${d}/${m}/${y}`;
}
function fmtDateTime(iso) {
	if (!iso) return "";
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return fmtDate(iso);
	return `${fmtDate(iso)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function ageOf(birth) {
	if (!birth) return "";
	const b = /* @__PURE__ */ new Date(birth + "T12:00:00");
	if (Number.isNaN(b.getTime())) return "";
	const n = /* @__PURE__ */ new Date();
	let a = n.getFullYear() - b.getFullYear();
	const m = n.getMonth() - b.getMonth();
	if (m < 0 || m === 0 && n.getDate() < b.getDate()) a--;
	return String(Math.max(0, a));
}
function jmbgOk(jmbg) {
	if (!/^\d{13}$/.test(jmbg)) return false;
	const a = jmbg.split("").map(Number);
	let k = 11 - (7 * (a[0] + a[6]) + 6 * (a[1] + a[7]) + 5 * (a[2] + a[8]) + 4 * (a[3] + a[9]) + 3 * (a[4] + a[10]) + 2 * (a[5] + a[11])) % 11;
	if (k === 11) k = 0;
	if (k === 10) return false;
	return k === a[12];
}
function makeJmbg(date, female, region = "410", serialBase = 100) {
	const [y, m, d] = date.split("-");
	if (!y || !m || !d) throw new Error("datum");
	const yyy = y.slice(1);
	for (let i = 0; i < 400; i++) {
		const serial = serialBase + i + (female ? 500 : 0);
		const base = `${d}${m}${yyy}${region}${String(serial).padStart(3, "0")}`;
		const a = base.split("").map(Number);
		let k = 11 - (7 * (a[0] + a[6]) + 6 * (a[1] + a[7]) + 5 * (a[2] + a[8]) + 4 * (a[3] + a[9]) + 3 * (a[4] + a[10]) + 2 * (a[5] + a[11])) % 11;
		if (k === 11) k = 0;
		if (k === 10) continue;
		return base + String(k);
	}
	throw new Error("JMBG");
}
function sexFromJmbg(jmbg) {
	if (!jmbgOk(jmbg)) return "";
	return Number(jmbg.slice(9, 12)) >= 500 ? "Ž" : "M";
}
function empName(db, id) {
	const e = db.employees.find((x) => x.id === id);
	if (!e) return "—";
	return `${e.title ? e.title + " " : ""}${e.lastName} ${e.firstName}`.replace(/\s+/g, " ").trim();
}
function patName(db, id) {
	const p = db.patients.find((x) => x.id === id);
	if (!p) return "—";
	return `${p.lastName} ${p.firstName}`;
}
function patById(db, id) {
	return db.patients.find((x) => x.id === id);
}
function deptName(db, id) {
	return db.departments.find((d) => d.id === id)?.name ?? "—";
}
function clinicName(db, id) {
	return db.clinics.find((d) => d.id === id)?.name ?? "—";
}
function roomName(db, id) {
	return db.rooms.find((d) => d.id === id)?.code ?? "—";
}
function bedName(db, id) {
	return db.beds.find((d) => d.id === id)?.code ?? "—";
}
function activeHosp(db, patientId) {
	return db.hospitalizations.find((h) => h.patientId === patientId && h.status === "aktivna");
}
function rangeFlag(ref, value) {
	const n = Number(value.replace(",", "."));
	if (!Number.isFinite(n)) return "";
	const m = ref.replace(/,/g, ".").match(/(-?\d+(?:\.\d+)?)\s*[-–]\s*(-?\d+(?:\.\d+)?)/);
	if (!m) return "";
	const a = Number(m[1]);
	const b = Number(m[2]);
	if (n < a || n > b) return "izvan raspona";
	return "u rasponu";
}
function requireText(messages, value, label) {
	if (!value.trim()) messages.push(`${label} je obavezno.`);
}
function nextId(db, prefix) {
	const n = db.seq[prefix] ?? 1;
	db.seq[prefix] = n + 1;
	return `${prefix}${String(n).padStart(4, "0")}`;
}
var INSURERS = [
	"ZZO Kantona 10",
	"ZZO Zapadnohercegovačkog kantona",
	"ZZO Hercegovačko-neretvanskog kantona",
	"ZZO HNŽ",
	"ZZO Kantona Sarajevo",
	"ZZO Tuzlanskog kantona",
	"ZZO Zeničko-dobojskog kantona",
	"ZZO Unsko-sanskog kantona",
	"ZZO Srednjobosanskog kantona",
	"ZZO Bosansko-podrinjskog kantona",
	"ZZO Posavskog kantona",
	"ZZO FBiH",
	"Fond zdravstvenog osiguranja Republike Srpske",
	"ZZO Brčko distrikta BiH",
	"Neosigurano",
	"Privatno osiguranje",
	"Inozemno osiguranje"
];
var PLACES = [
	{
		city: "Livno",
		postal: "80101"
	},
	{
		city: "Posušje",
		postal: "88240"
	},
	{
		city: "Tomislavgrad",
		postal: "80240"
	},
	{
		city: "Kupres",
		postal: "80320"
	},
	{
		city: "Glamoč",
		postal: "80230"
	},
	{
		city: "Drvar",
		postal: "80260"
	},
	{
		city: "Bosansko Grahovo",
		postal: "80270"
	},
	{
		city: "Široki Brijeg",
		postal: "88220"
	},
	{
		city: "Ljubuški",
		postal: "88320"
	},
	{
		city: "Grude",
		postal: "88340"
	},
	{
		city: "Čitluk",
		postal: "88260"
	},
	{
		city: "Mostar",
		postal: "88000"
	},
	{
		city: "Čapljina",
		postal: "88300"
	},
	{
		city: "Stolac",
		postal: "88360"
	},
	{
		city: "Neum",
		postal: "88390"
	},
	{
		city: "Jablanica",
		postal: "88420"
	},
	{
		city: "Konjic",
		postal: "88400"
	},
	{
		city: "Bugojno",
		postal: "70230"
	},
	{
		city: "Travnik",
		postal: "72270"
	},
	{
		city: "Sarajevo",
		postal: "71000"
	},
	{
		city: "Banja Luka",
		postal: "78000"
	},
	{
		city: "Tuzla",
		postal: "75000"
	},
	{
		city: "Zenica",
		postal: "72000"
	},
	{
		city: "Bihać",
		postal: "77000"
	}
];
function allPlaces(db) {
	const map = /* @__PURE__ */ new Map();
	const add = (city, postal) => {
		const c = city.trim();
		const p = postal.trim();
		if (!c || !p) return;
		map.set(c.toLowerCase(), {
			city: c,
			postal: p
		});
	};
	for (const p of PLACES) add(p.city, p.postal);
	for (const p of db.settings.places ?? []) add(p.city, p.postal);
	for (const p of db.patients) add(p.city, p.postal);
	return [...map.values()].sort((a, b) => a.city.localeCompare(b.city, "hr"));
}
function assignedClinics(db, who) {
	if (!who || who.role === "administrator") return null;
	return db.users.find((u) => u.id === who.userId)?.clinicIds ?? [];
}
function assignedDepts(db, who) {
	if (!who || who.role === "administrator") return null;
	return db.users.find((u) => u.id === who.userId)?.departmentIds ?? [];
}
function inScope(ids, id) {
	return ids === null || ids.includes(id);
}
function doctorsInClinic(db, clinicId) {
	const ids = new Set(db.users.filter((u) => u.active && u.role === "lijecnik" && u.clinicIds.includes(clinicId)).map((u) => u.employeeId));
	for (const e of db.employees) if (e.active && e.profession === "liječnik" && e.clinicIds?.includes(clinicId)) ids.add(e.id);
	return db.employees.filter((e) => ids.has(e.id));
}
function doctorsInDept(db, deptId) {
	const ids = new Set(db.users.filter((u) => u.active && u.role === "lijecnik" && (u.departmentIds ?? []).includes(deptId)).map((u) => u.employeeId));
	for (const e of db.employees) {
		const depts = e.departmentIds?.length ? e.departmentIds : [e.departmentId];
		if (e.active && e.profession === "liječnik" && depts.includes(deptId)) ids.add(e.id);
	}
	return db.employees.filter((e) => ids.has(e.id));
}
function specialtyGenitive(clinicName) {
	const low = clinicName.toLowerCase();
	const hit = low.match(/([a-zčćžšđ]+ologija)/);
	let stem = hit ? hit[1].replace(/ologija$/, "olog") : "";
	if (!stem) stem = low.replace(/ambulanta|odjel|pedijatrijsk[ae]|dječj[ae]|djecj[ae]/g, "").trim().split(/\s+/).filter(Boolean).pop() || "specijalist";
	if (stem.endsWith("log")) return `${stem}a`;
	if (stem.endsWith("a")) return stem;
	return `${stem}a`;
}
function freshInsuranceNo(used) {
	for (let i = 0; i < 300; i++) {
		const n = `038-5${String(Math.floor(Math.random() * 100)).padStart(2, "0")}-${String(Math.floor(Math.random() * 1e3)).padStart(3, "0")}`;
		if (!used.has(n)) return n;
	}
	const n = `038-5${String(Date.now() % 100).padStart(2, "0")}-${String(Date.now() / 1e3 % 1e3).padStart(3, "0")}`;
	return used.has(n) ? `${n.slice(0, -1)}${Date.now() % 9}` : n;
}
function freshProtocol(used, year = (/* @__PURE__ */ new Date()).getFullYear()) {
	const yy = String(year).slice(-2);
	for (let i = 0; i < 400; i++) {
		const n = `${String(Math.floor(Math.random() * 1e4)).padStart(4, "0")}/${yy}`;
		if (!used.has(n)) return n;
	}
	let seq = used.size + 1;
	while (used.has(`${String(seq).padStart(4, "0")}/${yy}`)) seq++;
	return `${String(seq).padStart(4, "0")}/${yy}`;
}
function labStillListed(releasedAt) {
	return !releasedAt;
}
function findReferral(db, refNo) {
	const q = refNo.trim().toLowerCase();
	if (!q) return void 0;
	return db.referrals.find((r) => r.id.toLowerCase() === q || (r.refNo || r.id).toLowerCase() === q);
}
function labFindingLine(db, requestId) {
	const req = db.labRequests.find((r) => r.id === requestId);
	if (!req) return "";
	const bits = req.paramIds.map((pid) => {
		const param = db.labParams.find((p) => p.id === pid);
		const res = db.labResults.find((r) => r.requestId === req.id && r.paramId === pid);
		if (!res?.value.trim()) return "";
		return `${(param?.abbr || param?.name || pid).trim()} (${res.value.trim().replace(".", ",")})`;
	}).filter(Boolean);
	if (!bits.length) return "";
	return `Lab. nalaz (${fmtDate(req.at).replaceAll("/", ".")}) u prilogu: ${bits.join(", ")}`;
}
function filled(value) {
	const v = (value ?? "").trim();
	return v !== "" && v !== "—" && v !== "-" && v !== "–";
}
async function hashPassword(password, salt) {
	const data = new TextEncoder().encode(`${salt}|${password}`);
	const buf = await crypto.subtle.digest("SHA-256", data);
	return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
function randomSalt() {
	const a = /* @__PURE__ */ new Uint8Array(8);
	crypto.getRandomValues(a);
	return Array.from(a).map((b) => b.toString(16).padStart(2, "0")).join("");
}
var GRANTS = {
	lijecnik: [
		"patient.read",
		"patient.write",
		"clinic.work",
		"clinic.exam",
		"lab.view",
		"lab.order",
		"hosp.read",
		"hosp.admit",
		"hosp.doctor",
		"codes.read",
		"reports",
		"templates"
	],
	sestra: [
		"patient.read",
		"patient.write",
		"clinic.work",
		"clinic.exam",
		"lab.view",
		"hosp.read",
		"hosp.admit",
		"hosp.nurse",
		"codes.read",
		"reports"
	],
	laborant: [
		"patient.read",
		"lab.view",
		"lab.process",
		"codes.read",
		"reports"
	],
	prijem: [
		"patient.read",
		"patient.write",
		"clinic.work",
		"codes.read",
		"reports"
	]
};
function can(role, perm) {
	if (role === "administrator") return true;
	return GRANTS[role].includes(perm);
}
function canAny(role, perms) {
	return perms.some((p) => can(role, p));
}
var ROLE_LABEL = {
	administrator: "Administrator",
	lijecnik: "Liječnik",
	sestra: "Medicinska sestra",
	laborant: "Laborant",
	prijem: "Prijemni ured"
};
var ROLES = [
	"administrator",
	"lijecnik",
	"sestra",
	"laborant",
	"prijem"
];
var SALT = "BIS98";
var HASH = {
	admin: "dd042c15353845e02be745fcfa5ae2ce31fe5fe33aa715668d158a31838b1a01",
	lijecnik: "c2f7b5227f8b8edf581484fa77c65664f290c6a0eb88e80137cb30bb48287ba5",
	sestra: "cbfbe62c02b9e16bd68f388ea903ac8a298c676c57f26362c8c6465dc9e454d7",
	laborant: "15755a24ea373539e02364cf80c86fe6846a6949ee6bb14b19ab3784798a8daa",
	prijem: "bc70dc7d2a3aa553e2c84b8467a10e693fe8927c9e0b4c7fe0dd1ff7c393af61"
};
function buildSeed() {
	const today = todayISO();
	const yest = todayISO(/* @__PURE__ */ new Date(Date.now() - 864e5));
	const j = {
		luka: makeJmbg("2016-04-12", false, "410", 11),
		ema: makeJmbg("2018-11-03", true, "410", 12),
		marko: makeJmbg("1978-02-19", false, "410", 21),
		ivana: makeJmbg("1992-07-30", true, "410", 22),
		petar: makeJmbg("1955-01-08", false, "410", 31),
		sara: makeJmbg("2014-09-21", true, "410", 14),
		nikola: makeJmbg("1988-12-15", false, "410", 41),
		maja: makeJmbg("2001-05-05", true, "410", 42),
		ante: makeJmbg("1964-03-22", false, "410", 51),
		lea: makeJmbg("2019-06-17", true, "410", 16)
	};
	return {
		schema: 1,
		settings: {
			hospitalName: "Opća bolnica Livno",
			hospitalAddress: "Ulica kralja Tomislava 1",
			hospitalCity: "80101 Livno",
			hospitalPhone: "034 200 423",
			systemName: "CIBIS — Centralni integrirani bolnički informacijski sustav",
			version: "4.98",
			places: []
		},
		seq: {
			US: 10,
			D: 8,
			C: 7,
			E: 11,
			P: 11,
			V: 6,
			EX: 3,
			DG: 8,
			LG: 5,
			LP: 23,
			LR: 4,
			RS: 10,
			RF: 2,
			RM: 5,
			BD: 9,
			H: 3,
			VS: 7,
			TH: 4,
			TA: 3,
			DR: 2,
			DC: 1,
			TP: 4,
			DOC: 2,
			AU: 4
		},
		klinike: [
			{
				id: "K0001",
				code: "PED",
				name: "Klinika za pedijatriju",
				description: "Dječja klinika.",
				active: true
			},
			{
				id: "K0002",
				code: "INT",
				name: "Klinika za internu medicinu",
				description: "Interna klinika.",
				active: true
			},
			{
				id: "K0003",
				code: "KIR",
				name: "Kirurška klinika",
				description: "Kirurška klinika.",
				active: true
			}
		],
		departments: [
			{
				id: "D0001",
				klinikaId: "K0001",
				code: "PED",
				name: "Pedijatrija",
				description: "Odjel za bolesti dječje dobi.",
				active: true
			},
			{
				id: "D0002",
				klinikaId: "K0002",
				code: "PUL",
				name: "Pulmologija",
				description: "Odjel za bolesti dišnog sustava.",
				active: true
			},
			{
				id: "D0003",
				klinikaId: "K0001",
				code: "ALG",
				name: "Alergologija",
				description: "Odjel za alergijske i imunološke bolesti.",
				active: true
			},
			{
				id: "D0004",
				klinikaId: "K0002",
				code: "INT",
				name: "Interna medicina",
				description: "Interni odjel.",
				active: true
			},
			{
				id: "D0005",
				klinikaId: "K0003",
				code: "KIR",
				name: "Kirurgija",
				description: "Kirurški odjel.",
				active: true
			},
			{
				id: "D0006",
				klinikaId: "K0002",
				code: "LAB",
				name: "Laboratorij",
				description: "Klinički laboratorij.",
				active: true
			}
		],
		clinics: [
			{
				id: "C0001",
				departmentId: "D0001",
				code: "PED-A",
				name: "Pedijatrijska ambulanta",
				location: "Zgrada A, kat 1, soba 12",
				active: true
			},
			{
				id: "C0002",
				departmentId: "D0003",
				code: "PED-ALG",
				name: "Pedijatrijska alergologija",
				location: "Zgrada A, kat 1, soba 14",
				active: true
			},
			{
				id: "C0003",
				departmentId: "D0002",
				code: "PUL-A",
				name: "Pulmološka ambulanta",
				location: "Zgrada B, kat 2, soba 21",
				active: true
			},
			{
				id: "C0004",
				departmentId: "D0003",
				code: "ALG-A",
				name: "Alergološka ambulanta",
				location: "Zgrada A, kat 1, soba 15",
				active: true
			},
			{
				id: "C0005",
				departmentId: "D0004",
				code: "INT-A",
				name: "Interna ambulanta",
				location: "Zgrada B, kat 1, soba 6",
				active: true
			}
		],
		employees: [
			{
				id: "E0001",
				firstName: "Marija",
				lastName: "Kovač",
				title: "dr.",
				profession: "liječnik",
				departmentId: "D0001",
				clinicIds: ["C0001", "C0002"],
				phone: "063 111 201",
				active: true
			},
			{
				id: "E0002",
				firstName: "Stjepan",
				lastName: "Marić",
				title: "dr.",
				profession: "liječnik",
				departmentId: "D0002",
				clinicIds: ["C0003"],
				phone: "063 111 202",
				active: true
			},
			{
				id: "E0003",
				firstName: "Ana",
				lastName: "Jurić",
				title: "dr.",
				profession: "liječnik",
				departmentId: "D0003",
				clinicIds: ["C0002", "C0004"],
				phone: "063 111 203",
				active: true
			},
			{
				id: "E0004",
				firstName: "Petra",
				lastName: "Novak",
				title: "dr.",
				profession: "liječnik",
				departmentId: "D0004",
				clinicIds: ["C0005"],
				phone: "063 111 204",
				active: true
			},
			{
				id: "E0005",
				firstName: "Ana",
				lastName: "Babić",
				title: "",
				profession: "sestra",
				departmentId: "D0001",
				clinicIds: ["C0001"],
				phone: "063 222 301",
				active: true
			},
			{
				id: "E0006",
				firstName: "Ivana",
				lastName: "Lukić",
				title: "",
				profession: "sestra",
				departmentId: "D0004",
				clinicIds: [],
				phone: "063 222 302",
				active: true
			},
			{
				id: "E0007",
				firstName: "Ivan",
				lastName: "Horvat",
				title: "",
				profession: "laborant",
				departmentId: "D0006",
				clinicIds: [],
				phone: "063 333 401",
				active: true
			},
			{
				id: "E0008",
				firstName: "Marko",
				lastName: "Blažević",
				title: "",
				profession: "administrator",
				departmentId: "D0006",
				clinicIds: [],
				phone: "063 444 501",
				active: true
			},
			{
				id: "E0009",
				firstName: "Jelena",
				lastName: "Tomić",
				title: "",
				profession: "prijem",
				departmentId: "D0001",
				clinicIds: ["C0001", "C0002"],
				phone: "063 555 601",
				active: true
			}
		],
		users: [
			{
				id: "US0001",
				employeeId: "E0008",
				username: "admin",
				passwordHash: HASH.admin,
				salt: SALT,
				role: "administrator",
				departmentIds: [
					"D0001",
					"D0002",
					"D0003",
					"D0004",
					"D0005",
					"D0006"
				],
				clinicIds: [],
				active: true,
				mustChangePassword: false
			},
			{
				id: "US0002",
				employeeId: "E0001",
				username: "mkovac",
				passwordHash: HASH.lijecnik,
				salt: SALT,
				role: "lijecnik",
				departmentIds: ["D0001"],
				clinicIds: ["C0001", "C0002"],
				active: true,
				mustChangePassword: false
			},
			{
				id: "US0003",
				employeeId: "E0002",
				username: "smaric",
				passwordHash: HASH.lijecnik,
				salt: SALT,
				role: "lijecnik",
				departmentIds: ["D0002"],
				clinicIds: ["C0003"],
				active: true,
				mustChangePassword: false
			},
			{
				id: "US0004",
				employeeId: "E0003",
				username: "ajuric",
				passwordHash: HASH.lijecnik,
				salt: SALT,
				role: "lijecnik",
				departmentIds: ["D0003"],
				clinicIds: ["C0002", "C0004"],
				active: true,
				mustChangePassword: false
			},
			{
				id: "US0005",
				employeeId: "E0005",
				username: "ababic",
				passwordHash: HASH.sestra,
				salt: SALT,
				role: "sestra",
				departmentIds: ["D0001"],
				clinicIds: ["C0001"],
				active: true,
				mustChangePassword: false
			},
			{
				id: "US0006",
				employeeId: "E0006",
				username: "ilukic",
				passwordHash: HASH.sestra,
				salt: SALT,
				role: "sestra",
				departmentIds: ["D0004", "D0002"],
				clinicIds: [],
				active: true,
				mustChangePassword: false
			},
			{
				id: "US0007",
				employeeId: "E0007",
				username: "ihorvat",
				passwordHash: HASH.laborant,
				salt: SALT,
				role: "laborant",
				departmentIds: ["D0006"],
				clinicIds: [],
				active: true,
				mustChangePassword: false
			},
			{
				id: "US0008",
				employeeId: "E0009",
				username: "jtomic",
				passwordHash: HASH.prijem,
				salt: SALT,
				role: "prijem",
				departmentIds: ["D0001"],
				clinicIds: ["C0001", "C0002"],
				active: true,
				mustChangePassword: false
			},
			{
				id: "US0009",
				employeeId: "E0004",
				username: "pnovak",
				passwordHash: HASH.lijecnik,
				salt: SALT,
				role: "lijecnik",
				departmentIds: ["D0004"],
				clinicIds: ["C0005"],
				active: true,
				mustChangePassword: false
			}
		],
		patients: [
			p("P0001", "Luka", "Marić", j.luka, "2016-04-12", "M", "Livno", "Splitska", "12", "Livno", "80101", "063 700 111", "", "Marija", "Marić", "063 700 110", "majka", "ZZO HNŽ", "410-2016-001", "Poznata alergija na penicilin.", "E0009"),
			p("P0002", "Ema", "Božić", j.ema, "2018-11-03", "Ž", "Livno", "Kralja Zvonimira", "8", "Livno", "80101", "063 700 222", "", "Iva", "Božić", "063 700 220", "majka", "ZZO HNŽ", "410-2018-014", "Astma, na redovnoj kontroli.", "E0009"),
			p("P0003", "Marko", "Šimić", j.marko, "1978-02-19", "M", "Tomislavgrad", "Hrvatskih branitelja", "4", "Tomislavgrad", "80240", "063 700 333", "marko.simic@example.com", "", "", "", "", "ZZO FBiH", "978-441-220", "Esencijalna hipertenzija.", "E0009"),
			p("P0004", "Ivana", "Kovačević", j.ivana, "1992-07-30", "Ž", "Kupres", "Mate Bobana", "2", "Kupres", "80320", "063 700 444", "", "", "", "", "", "ZZO HNŽ", "992-118-004", "", "E0009"),
			p("P0005", "Petar", "Tomić", j.petar, "1955-01-08", "M", "Livno", "Fra Luje Čubelića", "19", "Livno", "80101", "063 700 555", "", "", "", "", "", "ZZO HNŽ", "555-010-808", "Hospitaliziran zbog upale pluća.", "E0006"),
			p("P0006", "Sara", "Jurić", j.sara, "2014-09-21", "Ž", "Livno", "Gospodska", "3", "Livno", "80101", "063 700 666", "", "Maja", "Jurić", "063 700 660", "majka", "ZZO HNŽ", "414-2014-221", "Osip nakon orašastih plodova.", "E0009"),
			p("P0007", "Nikola", "Babić", j.nikola, "1988-12-15", "M", "Bugojno", "Sultana Ahmeda", "11", "Bugojno", "70230", "063 700 777", "", "", "", "", "", "ZZO FBiH", "988-300-015", "", "E0009"),
			p("P0008", "Maja", "Perić", j.maja, "2001-05-05", "Ž", "Livno", "Zagrebačka", "6", "Livno", "80101", "063 700 888", "maja.peric@example.com", "", "", "", "", "ZZO HNŽ", "001-505-200", "", "E0009"),
			p("P0009", "Ante", "Lovrić", j.ante, "1964-03-22", "M", "Livno", "Trg kralja Tomislava", "1", "Livno", "80101", "063 700 999", "", "", "", "", "", "ZZO HNŽ", "964-322-100", "Hipertenzija, hospitaliziran na interni.", "E0006"),
			p("P0010", "Lea", "Mandić", j.lea, "2019-06-17", "Ž", "Livno", "Ivana Gorana Kovačića", "9", "Livno", "80101", "063 701 010", "", "Petra", "Mandić", "063 701 011", "majka", "ZZO HNŽ", "419-2019-017", "", "E0009")
		],
		mkb: MKB,
		atc: ATC,
		labGroups: [
			{
				id: "LG0001",
				code: "HEM",
				name: "Hematologija",
				description: "Krvna slika i diferencijalna krvna slika."
			},
			{
				id: "LG0002",
				code: "BIO",
				name: "Biokemija",
				description: "Biokemijski parametri seruma."
			},
			{
				id: "LG0003",
				code: "URI",
				name: "Urin",
				description: "Pretraga urina."
			},
			{
				id: "LG0004",
				code: "IMU",
				name: "Imunologija",
				description: "Imunološke pretrage."
			}
		],
		labParams: [
			lp("LP0001", "LG0001", "Leukociti", "4.0-10.0", "brojčani", "10^9/L"),
			lp("LP0002", "LG0001", "Eritrociti", "4.0-5.5", "brojčani", "10^12/L"),
			lp("LP0003", "LG0001", "Hemoglobin", "120-160", "brojčani", "g/L"),
			lp("LP0004", "LG0001", "Hematokrit", "0.36-0.46", "brojčani", "L/L"),
			lp("LP0005", "LG0001", "Trombociti", "150-400", "brojčani", "10^9/L"),
			lp("LP0006", "LG0001", "Eozinofili", "0.0-0.5", "brojčani", "10^9/L"),
			lp("LP0007", "LG0002", "Glukoza", "3.9-6.1", "brojčani", "mmol/L"),
			lp("LP0008", "LG0002", "Urea", "2.8-8.3", "brojčani", "mmol/L"),
			lp("LP0009", "LG0002", "Kreatinin", "44-106", "brojčani", "µmol/L"),
			lp("LP0010", "LG0002", "AST", "8-33", "brojčani", "U/L"),
			lp("LP0011", "LG0002", "ALT", "7-40", "brojčani", "U/L"),
			lp("LP0012", "LG0002", "CRP", "0.0-5.0", "brojčani", "mg/L"),
			lp("LP0013", "LG0002", "Kalij", "3.5-5.1", "brojčani", "mmol/L"),
			lp("LP0014", "LG0002", "Natrij", "136-145", "brojčani", "mmol/L"),
			lp("LP0015", "LG0003", "pH urina", "5.0-8.0", "brojčani", ""),
			lp("LP0016", "LG0003", "Proteini", "negativno", "opisni", ""),
			lp("LP0017", "LG0003", "Glukoza u urinu", "negativno", "opisni", ""),
			lp("LP0018", "LG0003", "Leukociti u urinu", "negativno", "opisni", ""),
			lp("LP0019", "LG0003", "Eritrociti u urinu", "negativno", "opisni", ""),
			lp("LP0020", "LG0003", "Nitriti", "negativno", "opisni", ""),
			lp("LP0021", "LG0004", "Ukupni IgE", "0-100", "brojčani", "kIU/L"),
			lp("LP0022", "LG0004", "Specifični IgE", "", "opisni", "klasa")
		],
		rooms: [
			{
				id: "RM0001",
				departmentId: "D0001",
				code: "101",
				capacity: 2,
				description: "Pedijatrijska soba"
			},
			{
				id: "RM0002",
				departmentId: "D0001",
				code: "102",
				capacity: 2,
				description: "Pedijatrijska soba"
			},
			{
				id: "RM0003",
				departmentId: "D0002",
				code: "201",
				capacity: 2,
				description: "Pulmološka soba"
			},
			{
				id: "RM0004",
				departmentId: "D0004",
				code: "301",
				capacity: 3,
				description: "Interna soba"
			}
		],
		beds: [
			{
				id: "BD0001",
				roomId: "RM0001",
				code: "K1",
				status: "slobodan"
			},
			{
				id: "BD0002",
				roomId: "RM0001",
				code: "K2",
				status: "slobodan"
			},
			{
				id: "BD0003",
				roomId: "RM0002",
				code: "K1",
				status: "slobodan"
			},
			{
				id: "BD0004",
				roomId: "RM0002",
				code: "K2",
				status: "rezerviran"
			},
			{
				id: "BD0005",
				roomId: "RM0003",
				code: "K1",
				status: "zauzet"
			},
			{
				id: "BD0006",
				roomId: "RM0003",
				code: "K2",
				status: "slobodan"
			},
			{
				id: "BD0007",
				roomId: "RM0004",
				code: "K1",
				status: "zauzet"
			},
			{
				id: "BD0008",
				roomId: "RM0004",
				code: "K2",
				status: "slobodan"
			}
		],
		visits: [
			{
				id: "V0001",
				patientId: "P0006",
				clinicId: "C0002",
				doctorId: "E0003",
				date: today,
				time: "08:30",
				reason: "Osip i sumnja na alergiju",
				status: "čeka",
				examinationId: ""
			},
			{
				id: "V0002",
				patientId: "P0001",
				clinicId: "C0001",
				doctorId: "E0001",
				date: today,
				time: "08:45",
				reason: "Kašalj i vrućica",
				status: "u tijeku",
				examinationId: ""
			},
			{
				id: "V0003",
				patientId: "P0002",
				clinicId: "C0001",
				doctorId: "E0001",
				date: today,
				time: "07:50",
				reason: "Kontrola astme",
				status: "završeno",
				examinationId: "EX0001"
			},
			{
				id: "V0004",
				patientId: "P0007",
				clinicId: "C0005",
				doctorId: "E0004",
				date: today,
				time: "09:10",
				reason: "Povišen krvni tlak",
				status: "čeka",
				examinationId: ""
			},
			{
				id: "V0005",
				patientId: "P0003",
				clinicId: "C0005",
				doctorId: "E0004",
				date: yest,
				time: "11:20",
				reason: "Kontrola hipertenzije",
				status: "završeno",
				examinationId: "EX0002"
			}
		],
		examinations: [{
			id: "EX0001",
			visitId: "V0003",
			patientId: "P0002",
			doctorId: "E0001",
			clinicId: "C0001",
			at: isoAt(0, 8, 5),
			number: "AMB-0001",
			presentIllness: "Dijete dolazi na kontrolu astme. Kašalj noću 2–3 puta tjedno. Nema vrućice.",
			pastIllness: "Alergijska astma od 2023. Nije hospitalizirano.",
			allergies: "Grinje. Lijekovi: nema.",
			familyHistory: "Majka ima alergijski rinitis.",
			clinicalFinding: "Auskultatorno produljen ekspirij, rijetki wheezing. Ždrijelo uredno. Srce ritmično.",
			clinicalNotes: "SpO2 98% na sobnom zraku. Tjelesna masa u granicama.",
			therapyText: "Salbutamol po potrebi. Budesonid 100 µg 2×1 nastaviti.",
			recommendation: "Izbjegavati grinje. Kontrola za 6 tjedana. Uputa alergologu.",
			status: "završen"
		}, {
			id: "EX0002",
			visitId: "V0005",
			patientId: "P0003",
			doctorId: "E0004",
			clinicId: "C0005",
			at: isoAt(-1, 11, 40),
			number: "AMB-0002",
			presentIllness: "Kontrolni pregled. Povremena glavobolja. Mjeri tlak kod kuće 145/90.",
			pastIllness: "Esencijalna hipertenzija od 2019.",
			allergies: "Nema poznatih alergija.",
			familyHistory: "Otac prebolio infarkt miokarda.",
			clinicalFinding: "Tlaka 148/92 mmHg. Srčana akcija ritmična, bez šumova. Pluća čista.",
			clinicalNotes: "EKG bez akutnih promjena (usmeno).",
			therapyText: "Enalapril 10 mg 1×1 ujutro. Kontrola soli.",
			recommendation: "Dnevnik tlaka. Kontrola za 4 tjedna. Laboratorij: urea, kreatinin, elektroliti.",
			status: "završen"
		}],
		diagnoses: [
			{
				id: "DG0001",
				patientId: "P0002",
				examinationId: "EX0001",
				hospitalizationId: "",
				mkbCode: "J45.0",
				name: "Alergijska astma",
				type: "glavna",
				at: isoAt(0, 8, 10),
				doctorId: "E0001"
			},
			{
				id: "DG0002",
				patientId: "P0002",
				examinationId: "EX0001",
				hospitalizationId: "",
				mkbCode: "J30.1",
				name: "Alergijski rinitis uzrokovan peludom",
				type: "sporedna",
				at: isoAt(0, 8, 10),
				doctorId: "E0001"
			},
			{
				id: "DG0003",
				patientId: "P0003",
				examinationId: "EX0002",
				hospitalizationId: "",
				mkbCode: "I10",
				name: "Esencijalna (primarna) hipertenzija",
				type: "glavna",
				at: isoAt(-1, 11, 45),
				doctorId: "E0004"
			},
			{
				id: "DG0004",
				patientId: "P0005",
				examinationId: "",
				hospitalizationId: "H0001",
				mkbCode: "J18.9",
				name: "Upala pluća, nespecificirana",
				type: "prijemna",
				at: isoAt(-3, 14, 5),
				doctorId: "E0002"
			},
			{
				id: "DG0005",
				patientId: "P0009",
				examinationId: "",
				hospitalizationId: "H0002",
				mkbCode: "I10",
				name: "Esencijalna (primarna) hipertenzija",
				type: "prijemna",
				at: isoAt(-1, 9, 20),
				doctorId: "E0004"
			}
		],
		labRequests: [
			{
				id: "LR0001",
				patientId: "P0006",
				doctorId: "E0003",
				at: isoAt(0, 8, 20),
				note: "Osip, sumnja na alergiju. Hitno IgE.",
				status: "novi",
				groupIds: ["LG0004", "LG0002"],
				paramIds: [
					"LP0021",
					"LP0012",
					"LP0001"
				],
				acceptedBy: "",
				acceptedAt: "",
				finishedAt: ""
			},
			{
				id: "LR0002",
				patientId: "P0001",
				doctorId: "E0001",
				at: isoAt(0, 8, 50),
				note: "Vrućica i kašalj. KKS i CRP.",
				status: "u obradi",
				groupIds: ["LG0001", "LG0002"],
				paramIds: [
					"LP0001",
					"LP0003",
					"LP0012"
				],
				acceptedBy: "E0007",
				acceptedAt: isoAt(0, 9, 5),
				finishedAt: ""
			},
			{
				id: "LR0003",
				patientId: "P0002",
				doctorId: "E0001",
				at: isoAt(0, 7, 55),
				note: "Kontrola astme.",
				status: "poslan",
				groupIds: ["LG0004", "LG0001"],
				paramIds: [
					"LP0021",
					"LP0006",
					"LP0001"
				],
				acceptedBy: "E0007",
				acceptedAt: isoAt(0, 8, 0),
				finishedAt: isoAt(0, 8, 40)
			}
		],
		labResults: [
			{
				id: "RS0001",
				requestId: "LR0002",
				paramId: "LP0001",
				value: "11.2",
				note: "",
				enteredBy: "E0007",
				enteredAt: isoAt(0, 9, 20)
			},
			{
				id: "RS0002",
				requestId: "LR0002",
				paramId: "LP0003",
				value: "128",
				note: "",
				enteredBy: "E0007",
				enteredAt: isoAt(0, 9, 20)
			},
			{
				id: "RS0003",
				requestId: "LR0003",
				paramId: "LP0021",
				value: "240",
				note: "povišen",
				enteredBy: "E0007",
				enteredAt: isoAt(0, 8, 30)
			},
			{
				id: "RS0004",
				requestId: "LR0003",
				paramId: "LP0006",
				value: "0.8",
				note: "",
				enteredBy: "E0007",
				enteredAt: isoAt(0, 8, 30)
			},
			{
				id: "RS0005",
				requestId: "LR0003",
				paramId: "LP0001",
				value: "7.1",
				note: "",
				enteredBy: "E0007",
				enteredAt: isoAt(0, 8, 32)
			}
		],
		referrals: [{
			id: "RF0001",
			patientId: "P0002",
			fromDoctorId: "E0001",
			fromClinicId: "C0001",
			toDepartmentId: "D0003",
			toDoctorId: "E0003",
			reason: "Loša kontrola alergijske astme, povišen IgE. Molim alergološku obradu.",
			diagnosisCode: "J45.0",
			diagnosisName: "Alergijska astma",
			note: "Donošenje inhalatora na pregled.",
			issuedAt: isoAt(0, 8, 15),
			status: "izdana"
		}],
		hospitalizations: [{
			id: "H0001",
			patientId: "P0005",
			departmentId: "D0002",
			doctorId: "E0002",
			roomId: "RM0003",
			bedId: "BD0005",
			admittedAt: isoAt(-3, 14, 0),
			reason: "Febrilitet, kašalj i dispneja tri dana. RTG upućuje na pneumoniju.",
			diagnosisCode: "J18.9",
			diagnosisName: "Upala pluća, nespecificirana",
			note: "Prijem s interne ambulante.",
			status: "aktivna",
			dischargedAt: "",
			dischargeId: ""
		}, {
			id: "H0002",
			patientId: "P0009",
			departmentId: "D0004",
			doctorId: "E0004",
			roomId: "RM0004",
			bedId: "BD0007",
			admittedAt: isoAt(-1, 9, 15),
			reason: "Hipertenzivna kriza, glavobolja, tlak 190/110.",
			diagnosisCode: "I10",
			diagnosisName: "Esencijalna (primarna) hipertenzija",
			note: "",
			status: "aktivna",
			dischargedAt: "",
			dischargeId: ""
		}],
		vitals: [
			v("VS0001", "H0001", "P0005", isoAt(-3, 14, 20), "38.4", "130", "80", "102", "22", "94", "Pri prijemu.", "E0006"),
			v("VS0002", "H0001", "P0005", isoAt(-2, 6, 0), "37.8", "126", "78", "96", "20", "95", "Jutarnji obilazak.", "E0006"),
			v("VS0003", "H0001", "P0005", isoAt(-1, 6, 10), "37.1", "122", "76", "88", "18", "96", "", "E0006"),
			v("VS0004", "H0001", "P0005", isoAt(0, 6, 5), "36.8", "120", "74", "82", "16", "97", "Afebrilan.", "E0006"),
			v("VS0005", "H0002", "P0009", isoAt(-1, 9, 30), "36.6", "188", "108", "92", "18", "97", "Pri prijemu.", "E0006"),
			v("VS0006", "H0002", "P0009", isoAt(0, 6, 15), "36.5", "154", "92", "78", "16", "98", "Nakon terapije.", "E0006")
		],
		therapies: [
			{
				id: "TH0001",
				patientId: "P0005",
				hospitalizationId: "H0001",
				examinationId: "",
				atcCode: "J01CA04",
				drugName: "amoksicilin",
				dose: "1 g",
				route: "per os",
				frequency: "3× dnevno",
				times: "08:00, 16:00, 00:00",
				startDate: todayISO(/* @__PURE__ */ new Date(Date.now() - 2592e5)),
				endDate: todayISO(new Date(Date.now() + 3456e5)),
				doctorId: "E0002",
				status: "aktivna",
				note: "Uz obrok."
			},
			{
				id: "TH0002",
				patientId: "P0005",
				hospitalizationId: "H0001",
				examinationId: "",
				atcCode: "N02BE01",
				drugName: "paracetamol",
				dose: "500 mg",
				route: "per os",
				frequency: "po potrebi",
				times: "kod temperature",
				startDate: todayISO(/* @__PURE__ */ new Date(Date.now() - 2592e5)),
				endDate: "",
				doctorId: "E0002",
				status: "aktivna",
				note: "Ako je temperatura iznad 38,0 °C."
			},
			{
				id: "TH0003",
				patientId: "P0009",
				hospitalizationId: "H0002",
				examinationId: "",
				atcCode: "C09AA02",
				drugName: "enalapril",
				dose: "10 mg",
				route: "per os",
				frequency: "2× dnevno",
				times: "08:00, 20:00",
				startDate: yest,
				endDate: "",
				doctorId: "E0004",
				status: "aktivna",
				note: ""
			}
		],
		therapyAdmins: [{
			id: "TA0001",
			therapyId: "TH0001",
			patientId: "P0005",
			at: isoAt(0, 8, 5),
			employeeId: "E0006",
			note: "Uzeto uz doručak.",
			given: true
		}, {
			id: "TA0002",
			therapyId: "TH0003",
			patientId: "P0009",
			at: isoAt(0, 8, 10),
			employeeId: "E0006",
			note: "",
			given: true
		}],
		dailyReports: [{
			id: "DR0001",
			hospitalizationId: "H0001",
			patientId: "P0005",
			date: yest,
			subjective: "Bolesnik se osjeća bolje. Kašalj rjeđi, nema dispneje u mirovanju.",
			objective: "Afebrilan od jutros. Auskultatorno još diskretni inspirijski pukoti bazalno desno. SpO2 96%.",
			course: "Na antibiotiku drugi dan. Temperatura u padu.",
			plan: "Nastaviti amoksicilin. Kontrola CRP sutra. Respiratorna fizikalna terapija.",
			note: "",
			doctorId: "E0002"
		}],
		discharges: [],
		consults: [],
		templates: [
			{
				id: "TP0001",
				name: "Kontrolni pedijatrijski pregled",
				category: "Pedijatrija",
				body: "Dijete dolazi na redovnu kontrolu.\nAnamneza:\nKlinički nalaz: opće stanje dobro, afebrilno, ždrijelo mirno, pluća čista, srce ritmično, trbuh mekan.\nDijagnoza:\nTerapija:\nPreporuka: kontrola po dogovoru.",
				ownerId: "E0001",
				shared: true
			},
			{
				id: "TP0002",
				name: "Astma — kontrola",
				category: "Pulmologija",
				body: "Kontrola astme.\nNoćni simptomi:\nDnevni simptomi:\nUpotreba olakšivača:\nPeak flow:\nNalaz: wheezing da/ne.\nTerapija inhalacijska:\nPreporuka:",
				ownerId: "E0001",
				shared: true
			},
			{
				id: "TP0003",
				name: "Dnevno izvješće odjela",
				category: "Hospitalizacija",
				body: "Subjektivno:\nObjektivno:\nTijek:\nPlan:",
				ownerId: "E0002",
				shared: true
			}
		],
		documents: [{
			id: "DOC0001",
			patientId: "P0005",
			title: "Pristanak na hospitalizaciju",
			kind: "privola",
			body: "Bolesnik je upoznat s razlogom prijema i pristaje na predloženu dijagnostiku i liječenje.",
			at: isoAt(-3, 14, 10),
			authorId: "E0006"
		}],
		audit: [
			{
				id: "AU0001",
				at: isoAt(-3, 14, 2),
				userId: "US0006",
				username: "ilukic",
				action: "Prijem",
				entity: "hospitalizacija",
				entityId: "H0001",
				detail: "Prijem Tomić Petar na pulmologiju."
			},
			{
				id: "AU0002",
				at: isoAt(-1, 9, 16),
				userId: "US0009",
				username: "pnovak",
				action: "Prijem",
				entity: "hospitalizacija",
				entityId: "H0002",
				detail: "Prijem Lovrić Ante na internu."
			},
			{
				id: "AU0003",
				at: isoAt(0, 8, 16),
				userId: "US0002",
				username: "mkovac",
				action: "Nalaz",
				entity: "pregled",
				entityId: "EX0001",
				detail: "Završen pregled Božić Ema."
			}
		]
	};
}
function p(id, firstName, lastName, jmbg, birthDate, sex, birthPlace, street, houseNo, city, postal, phone, email, guardianFirst, guardianLast, guardianPhone, guardianRelation, insurance, insuranceNo, notes, createdBy) {
	return {
		id,
		firstName,
		lastName,
		jmbg,
		birthDate,
		sex,
		birthPlace,
		street,
		houseNo,
		city,
		postal,
		phone,
		email,
		guardianFirst,
		guardianLast,
		guardianPhone,
		guardianRelation,
		insurance,
		insuranceNo,
		notes,
		archived: false,
		archivedAt: "",
		createdAt: isoAt(-10, 9, 0),
		createdBy
	};
}
function lp(id, groupId, name, refRange, resultType, unit) {
	return {
		id,
		groupId,
		name,
		refRange,
		resultType,
		unit,
		active: true
	};
}
function v(id, hospitalizationId, patientId, at, temperature, systolic, diastolic, pulse, respiration, spo2, note, employeeId) {
	return {
		id,
		hospitalizationId,
		patientId,
		at,
		temperature,
		systolic,
		diastolic,
		pulse,
		respiration,
		spo2,
		note,
		employeeId
	};
}
var MKB = [
	{
		code: "J45.0",
		name: "Alergijska astma",
		category: "Dišni sustav"
	},
	{
		code: "J45.9",
		name: "Astma, nespecificirana",
		category: "Dišni sustav"
	},
	{
		code: "J30.1",
		name: "Alergijski rinitis uzrokovan peludom",
		category: "Dišni sustav"
	},
	{
		code: "J30.4",
		name: "Alergijski rinitis, nespecificiran",
		category: "Dišni sustav"
	},
	{
		code: "J06.9",
		name: "Akutna infekcija gornjih dišnih putova",
		category: "Dišni sustav"
	},
	{
		code: "J18.9",
		name: "Upala pluća, nespecificirana",
		category: "Dišni sustav"
	},
	{
		code: "J20.9",
		name: "Akutni bronhitis, nespecificiran",
		category: "Dišni sustav"
	},
	{
		code: "J21.9",
		name: "Akutni bronhiolitis, nespecificiran",
		category: "Dišni sustav"
	},
	{
		code: "J44.9",
		name: "Kronična opstruktivna plućna bolest",
		category: "Dišni sustav"
	},
	{
		code: "J03.9",
		name: "Akutni tonzilitis, nespecificiran",
		category: "Dišni sustav"
	},
	{
		code: "J32.9",
		name: "Kronični sinusitis, nespecificiran",
		category: "Dišni sustav"
	},
	{
		code: "J02.9",
		name: "Akutni faringitis",
		category: "Dišni sustav"
	},
	{
		code: "I10",
		name: "Esencijalna (primarna) hipertenzija",
		category: "Cirkulacija"
	},
	{
		code: "I25.9",
		name: "Kronična ishemijska bolest srca",
		category: "Cirkulacija"
	},
	{
		code: "I50.9",
		name: "Zatajenje srca, nespecificirano",
		category: "Cirkulacija"
	},
	{
		code: "E11.9",
		name: "Šećerna bolest tipa 2 bez komplikacija",
		category: "Endokrine"
	},
	{
		code: "E78.5",
		name: "Hiperlipidemija, nespecificirana",
		category: "Endokrine"
	},
	{
		code: "E03.9",
		name: "Hipotireoza, nespecificirana",
		category: "Endokrine"
	},
	{
		code: "K29.7",
		name: "Gastritis, nespecificiran",
		category: "Probava"
	},
	{
		code: "K21.0",
		name: "Gastroezofagealna refluksna bolest",
		category: "Probava"
	},
	{
		code: "A09",
		name: "Infektivni gastroenteritis",
		category: "Infekcije"
	},
	{
		code: "B34.9",
		name: "Virusna infekcija, nespecificirana",
		category: "Infekcije"
	},
	{
		code: "N39.0",
		name: "Infekcija mokraćnog sustava",
		category: "Urogenitalni"
	},
	{
		code: "N20.0",
		name: "Kamenac bubrega",
		category: "Urogenitalni"
	},
	{
		code: "L20.9",
		name: "Atopijski dermatitis",
		category: "Koža"
	},
	{
		code: "L50.9",
		name: "Urtikarija, nespecificirana",
		category: "Koža"
	},
	{
		code: "T78.4",
		name: "Alergija, nespecificirana",
		category: "Koža"
	},
	{
		code: "H66.9",
		name: "Upala srednjeg uha, nespecificirana",
		category: "Uho"
	},
	{
		code: "M54.5",
		name: "Križobolja",
		category: "Mišićno-koštani"
	},
	{
		code: "D64.9",
		name: "Anemija, nespecificirana",
		category: "Krv"
	},
	{
		code: "R50.9",
		name: "Vrućica, nespecificirana",
		category: "Simptomi"
	},
	{
		code: "R05",
		name: "Kašalj",
		category: "Simptomi"
	},
	{
		code: "R10.4",
		name: "Bol u trbuhu",
		category: "Simptomi"
	},
	{
		code: "Z00.0",
		name: "Opći zdravstveni pregled",
		category: "Čimbenici"
	},
	{
		code: "Z76.2",
		name: "Nadzor zdrava djeteta",
		category: "Čimbenici"
	}
];
var ATC = [
	{
		code: "R03AC02",
		name: "salbutamol",
		group: "R03 Respiratorni",
		form: "inhalacija"
	},
	{
		code: "R03BA02",
		name: "budesonid",
		group: "R03 Respiratorni",
		form: "inhalacija"
	},
	{
		code: "R03AK06",
		name: "salmeterol + flutikazon",
		group: "R03 Respiratorni",
		form: "inhalacija"
	},
	{
		code: "R06AE07",
		name: "cetirizin",
		group: "R06 Antihistaminici",
		form: "tableta"
	},
	{
		code: "R05CB01",
		name: "acetilcistein",
		group: "R05 Kašalj",
		form: "prašak"
	},
	{
		code: "R01AD09",
		name: "mometazon",
		group: "R01 Nazalni",
		form: "sprej"
	},
	{
		code: "N02BE01",
		name: "paracetamol",
		group: "N02 Analgetici",
		form: "tableta"
	},
	{
		code: "N02BB02",
		name: "metamizol",
		group: "N02 Analgetici",
		form: "tableta"
	},
	{
		code: "N05BA01",
		name: "diazepam",
		group: "N05 Psiholeptici",
		form: "tableta"
	},
	{
		code: "J01CA04",
		name: "amoksicilin",
		group: "J01 Antibiotici",
		form: "kapsula"
	},
	{
		code: "J01CR02",
		name: "amoksicilin + klavulanska kiselina",
		group: "J01 Antibiotici",
		form: "tableta"
	},
	{
		code: "J01FA10",
		name: "azitromicin",
		group: "J01 Antibiotici",
		form: "tableta"
	},
	{
		code: "J01EE01",
		name: "sulfametoksazol + trimetoprim",
		group: "J01 Antibiotici",
		form: "tableta"
	},
	{
		code: "A02BC01",
		name: "omeprazol",
		group: "A02 Želudac",
		form: "kapsula"
	},
	{
		code: "A10BA02",
		name: "metformin",
		group: "A10 Dijabetes",
		form: "tableta"
	},
	{
		code: "A07DA03",
		name: "loperamid",
		group: "A07 Antidijaroici",
		form: "tableta"
	},
	{
		code: "A11GA01",
		name: "askorbinska kiselina",
		group: "A11 Vitamini",
		form: "tableta"
	},
	{
		code: "C09AA02",
		name: "enalapril",
		group: "C09 ACE inhibitori",
		form: "tableta"
	},
	{
		code: "C03CA01",
		name: "furosemid",
		group: "C03 Diuretici",
		form: "tableta"
	},
	{
		code: "C07AB02",
		name: "metoprolol",
		group: "C07 Beta-blokatori",
		form: "tableta"
	},
	{
		code: "C08CA01",
		name: "amlodipin",
		group: "C08 Blokatori kalcija",
		form: "tableta"
	},
	{
		code: "B01AC06",
		name: "acetilsalicilna kiselina",
		group: "B01 Antitrombotici",
		form: "tableta"
	},
	{
		code: "H02AB06",
		name: "prednizolon",
		group: "H02 Kortikosteroidi",
		form: "tableta"
	},
	{
		code: "D07AC13",
		name: "mometazon",
		group: "D07 Dermatološki",
		form: "krema"
	},
	{
		code: "B05BB01",
		name: "elektroliti",
		group: "B05 Infuzije",
		form: "infuzija"
	}
];
function purgeArchived(db) {
	const cut = Date.now() - 5184e6;
	const ids = new Set(db.patients.filter((p) => p.archived && p.archivedAt && new Date(p.archivedAt).getTime() < cut).map((p) => p.id));
	if (!ids.size) return;
	const keep = (patientId) => !ids.has(patientId);
	db.patients = db.patients.filter((p) => keep(p.id));
	db.visits = db.visits.filter((v) => keep(v.patientId));
	db.examinations = db.examinations.filter((e) => keep(e.patientId));
	db.diagnoses = db.diagnoses.filter((d) => keep(d.patientId));
	db.labRequests = db.labRequests.filter((r) => keep(r.patientId));
	const reqIds = new Set(db.labRequests.map((r) => r.id));
	db.labResults = db.labResults.filter((r) => reqIds.has(r.requestId));
	db.referrals = db.referrals.filter((r) => keep(r.patientId));
	db.hospitalizations = db.hospitalizations.filter((h) => keep(h.patientId));
	db.vitals = db.vitals.filter((v) => keep(v.patientId));
	db.therapies = db.therapies.filter((t) => keep(t.patientId));
	db.therapyAdmins = db.therapyAdmins.filter((t) => keep(t.patientId));
	db.dailyReports = db.dailyReports.filter((d) => keep(d.patientId));
	db.discharges = db.discharges.filter((d) => keep(d.patientId));
	db.consults = (db.consults ?? []).filter((d) => keep(d.patientId));
	db.documents = db.documents.filter((d) => keep(d.patientId));
}
function normalizeDb(db) {
	db.settings.places = db.settings.places ?? [];
	if (!db.settings.systemName || db.settings.systemName.includes("BIS")) db.settings.systemName = "CIBIS — Centralni integrirani bolnički informacijski sustav";
	db.klinike = db.klinike ?? [];
	if (!db.klinike.length) db.klinike = [
		{
			id: "K0001",
			code: "PED",
			name: "Klinika za pedijatriju",
			description: "Dječja klinika.",
			active: true
		},
		{
			id: "K0002",
			code: "INT",
			name: "Klinika za internu medicinu",
			description: "Interna klinika.",
			active: true
		},
		{
			id: "K0003",
			code: "KIR",
			name: "Kirurška klinika",
			description: "Kirurška klinika.",
			active: true
		}
	];
	const kOf = (deptId) => {
		if (deptId === "D0001" || deptId === "D0003") return "K0001";
		if (deptId === "D0005") return "K0003";
		return "K0002";
	};
	for (const d of db.departments) if (!d.klinikaId || !db.klinike.some((k) => k.id === d.klinikaId)) d.klinikaId = kOf(d.id);
	const maxK = db.klinike.reduce((n, k) => Math.max(n, Number(k.id.replace(/\D/g, "")) || 0), 0);
	db.seq.K = Math.max(db.seq.K ?? 1, maxK + 1);
	for (const e of db.employees) {
		if (!e.clinicIds) {
			const u = db.users.find((x) => x.employeeId === e.id);
			e.clinicIds = u ? [...u.clinicIds] : [];
		}
		if (!e.departmentIds?.length) e.departmentIds = e.departmentId ? [e.departmentId] : [];
		if (!e.klinikaIds?.length) e.klinikaIds = [...new Set(e.departmentIds.map((id) => db.departments.find((d) => d.id === id)?.klinikaId).filter((x) => !!x))];
	}
	for (const u of db.users) if (!u.klinikaIds?.length) {
		const emp = db.employees.find((e) => e.id === u.employeeId);
		u.klinikaIds = emp?.klinikaIds ? [...emp.klinikaIds] : [];
	}
	db.consults = db.consults ?? [];
	for (const p of db.patients) {
		if (p.archived && !p.archivedAt) p.archivedAt = (/* @__PURE__ */ new Date()).toISOString();
		if (!p.archivedAt) p.archivedAt = "";
	}
	for (const v of db.visits) {
		if (!v.referralId) v.referralId = "";
		if (v.referralLater == null) v.referralLater = false;
		if (v.noReferral == null) v.noReferral = !v.referralId && !v.referralLater;
	}
	for (const r of db.referrals) {
		if (!r.kind) r.kind = "ambulanta";
		if (!r.toClinicId) r.toClinicId = "";
		if (!r.refNo) r.refNo = r.id;
	}
	for (const h of db.hospitalizations) {
		if (!h.referralId) h.referralId = "";
		if (h.referralLater == null) h.referralLater = false;
		if (!h.klinikaId) h.klinikaId = db.departments.find((d) => d.id === h.departmentId)?.klinikaId ?? "";
	}
	for (const r of db.labRequests) if (!r.releasedAt) r.releasedAt = "";
	for (const p of db.labParams) if (!p.abbr) p.abbr = "";
	if (!db.settings.cibisSlim) {
		const seedIds = /* @__PURE__ */ new Set([
			"P0001",
			"P0002",
			"P0003",
			"P0004",
			"P0005",
			"P0006",
			"P0007",
			"P0008",
			"P0009",
			"P0010"
		]);
		const custom = db.patients.filter((p) => !seedIds.has(p.id));
		const keep = custom.length ? [...custom].sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""))[0].id : db.patients.find((p) => p.id === "P0001")?.id ?? db.patients[0]?.id ?? "";
		const drop = new Set(db.patients.filter((p) => p.id !== keep).map((p) => p.id));
		if (drop.size) {
			const ok = (id) => !drop.has(id);
			db.patients = db.patients.filter((p) => ok(p.id));
			db.visits = db.visits.filter((v) => ok(v.patientId));
			db.examinations = db.examinations.filter((e) => ok(e.patientId));
			db.diagnoses = db.diagnoses.filter((d) => ok(d.patientId));
			db.labRequests = db.labRequests.filter((r) => ok(r.patientId));
			const reqIds = new Set(db.labRequests.map((r) => r.id));
			db.labResults = db.labResults.filter((r) => reqIds.has(r.requestId));
			db.referrals = db.referrals.filter((r) => ok(r.patientId));
			db.hospitalizations = db.hospitalizations.filter((h) => ok(h.patientId));
			db.vitals = db.vitals.filter((v) => ok(v.patientId));
			db.therapies = db.therapies.filter((t) => ok(t.patientId));
			db.therapyAdmins = db.therapyAdmins.filter((t) => ok(t.patientId));
			db.dailyReports = db.dailyReports.filter((d) => ok(d.patientId));
			db.discharges = db.discharges.filter((d) => ok(d.patientId));
			db.consults = db.consults.filter((c) => ok(c.patientId));
			db.documents = db.documents.filter((d) => ok(d.patientId));
			const busy = new Set(db.hospitalizations.filter((h) => h.status === "aktivna").map((h) => h.bedId));
			for (const b of db.beds) if (b.status === "zauzet" && !busy.has(b.id)) b.status = "slobodan";
		}
		if (seedIds.has(keep)) {
			db.visits = [];
			db.examinations = [];
			db.diagnoses = [];
			db.labRequests = [];
			db.labResults = [];
			db.referrals = [];
			db.hospitalizations = [];
			db.vitals = [];
			db.therapies = [];
			db.therapyAdmins = [];
			db.dailyReports = [];
			db.discharges = [];
			db.consults = [];
			db.documents = [];
			for (const b of db.beds) if (b.status === "zauzet") b.status = "slobodan";
		}
		db.settings.cibisSlim = true;
	}
	for (const ex of db.examinations) {
		const linked = db.visits.find((v) => v.id === ex.visitId || v.examinationId === ex.id);
		if (linked) {
			if (!linked.examinationId) linked.examinationId = ex.id;
			if (!ex.visitId) ex.visitId = linked.id;
			continue;
		}
		const vid = nextId(db, "V");
		const at = ex.at ? new Date(ex.at) : /* @__PURE__ */ new Date();
		const p2 = (n) => String(n).padStart(2, "0");
		db.visits.unshift({
			id: vid,
			patientId: ex.patientId,
			clinicId: ex.clinicId,
			doctorId: ex.doctorId,
			date: Number.isNaN(at.getTime()) ? todayISO() : `${at.getFullYear()}-${p2(at.getMonth() + 1)}-${p2(at.getDate())}`,
			time: Number.isNaN(at.getTime()) ? "08:00" : `${p2(at.getHours())}:${p2(at.getMinutes())}`,
			reason: (ex.presentIllness || ex.clinicalFinding || "Ambulantni pregled").slice(0, 120),
			status: ex.status === "završen" ? "završeno" : "u tijeku",
			examinationId: ex.id,
			referralId: "",
			noReferral: true
		});
		ex.visitId = vid;
	}
	purgeArchived(db);
	return db;
}
function claimReferral(db, refNo, patientId, kind, currentId = "") {
	const q = refNo.trim().toLowerCase();
	const r = db.referrals.find((x) => x.id.toLowerCase() === q || (x.refNo || x.id).toLowerCase() === q);
	if (!r) throw new ValError([`Uputnica ${refNo.trim() || "—"} nije pronađena.`]);
	if ((r.kind || "ambulanta") !== kind) throw new ValError([kind === "hospitalizacija" ? "Traži se uputnica za hospitalizaciju." : "Traži se ambulantna uputnica."]);
	if (r.patientId !== patientId) throw new ValError(["Uputnica nije izdana za ovog pacijenta."]);
	if (r.status === "otkazana") throw new ValError(["Uputnica je otkazana."]);
	if (r.status === "realizirana" && r.id !== currentId) throw new ValError(["Uputnica je već iskorištena i ne može se ponovno upisati."]);
	r.status = "realizirana";
	return r;
}
function rememberPlace(db, city, postal) {
	const c = city.trim();
	const p = postal.trim();
	if (!c || !p) return;
	db.settings.places = db.settings.places ?? [];
	const i = db.settings.places.findIndex((x) => x.city.toLowerCase() === c.toLowerCase());
	if (i >= 0) db.settings.places[i] = {
		city: c,
		postal: p
	};
	else db.settings.places.push({
		city: c,
		postal: p
	});
}
function sessionOf(db, userId) {
	const user = db.users.find((u) => u.id === userId);
	if (!user) throw new Error("Korisnik nije pronađen.");
	const emp = db.employees.find((e) => e.id === user.employeeId);
	const displayName = emp ? `${emp.title ? emp.title + " " : ""}${emp.firstName} ${emp.lastName}`.trim() : user.username;
	return {
		userId: user.id,
		username: user.username,
		employeeId: user.employeeId,
		displayName,
		role: user.role
	};
}
function audit(db, session, action, entity, entityId, detail) {
	db.audit.unshift({
		id: nextId(db, "AU"),
		at: (/* @__PURE__ */ new Date()).toISOString(),
		userId: session.userId,
		username: session.username,
		action,
		entity,
		entityId,
		detail
	});
	if (db.audit.length > 400) db.audit.length = 400;
}
function isDb(value) {
	if (!value || typeof value !== "object") return false;
	const v = value;
	return v.schema === 1 && !!v.settings && Array.isArray(v.patients) && Array.isArray(v.users) && Array.isArray(v.examinations);
}
var useBis = create()(persist((set, get) => {
	function commit(perms, recipe) {
		const session = get().session;
		if (!session) throw new Error("Niste prijavljeni.");
		if (!canAny(session.role, perms)) throw new Error("Nemate ovlasti za ovu radnju.");
		const db = structuredClone(get().db);
		recipe(db, session);
		set({ db });
	}
	return {
		db: buildSeed(),
		session: null,
		login: async (username, password) => {
			const db = get().db;
			const user = db.users.find((u) => u.username.toLowerCase() === username.trim().toLowerCase());
			if (!user) throw new Error("Neispravno korisničko ime ili lozinka.");
			if (await hashPassword(password, user.salt) !== user.passwordHash) throw new Error("Neispravno korisničko ime ili lozinka.");
			if (!user.active) throw new Error("Račun je deaktiviran. Obratite se administratoru.");
			const session = sessionOf(db, user.id);
			const next = normalizeDb(structuredClone(db));
			audit(next, session, "Prijava", "korisnik", user.id, "Uspješna prijava u CIBIS.");
			set({
				db: next,
				session
			});
			return session;
		},
		logout: () => {
			const session = get().session;
			if (!session) {
				set({ session: null });
				return;
			}
			const db = structuredClone(get().db);
			audit(db, session, "Odjava", "korisnik", session.userId, "Odjava iz sustava.");
			set({
				db,
				session: null
			});
		},
		changePassword: async (oldP, neu) => {
			const session = get().session;
			if (!session) throw new Error("Niste prijavljeni.");
			if (neu.length < 6) throw new ValError(["Nova lozinka mora imati najmanje 6 znakova."]);
			const db = structuredClone(get().db);
			const user = db.users.find((u) => u.id === session.userId);
			if (!user) throw new Error("Korisnik nije pronađen.");
			if (await hashPassword(oldP, user.salt) !== user.passwordHash) throw new ValError(["Stara lozinka nije ispravna."]);
			if (oldP === neu) throw new ValError(["Nova lozinka mora biti različita od stare."]);
			const salt = randomSalt();
			user.salt = salt;
			user.passwordHash = await hashPassword(neu, salt);
			user.mustChangePassword = false;
			audit(db, session, "Lozinka", "korisnik", user.id, "Promjena lozinke.");
			set({ db });
		},
		saveUser: async (input) => {
			let passwordPatch = null;
			if (input.password) {
				if (input.password.length < 6) throw new ValError(["Lozinka mora imati najmanje 6 znakova."]);
				const salt = randomSalt();
				passwordPatch = {
					salt,
					passwordHash: await hashPassword(input.password, salt)
				};
			} else if (!input.id) throw new ValError(["Lozinka je obavezna za novi račun."]);
			let id = input.id ?? "";
			commit(["admin.users"], (db, session) => {
				const msgs = [];
				requireText(msgs, input.username, "Korisničko ime");
				if (!input.employeeId) msgs.push("Zaposlenik je obavezan.");
				if (!input.role) msgs.push("Uloga je obavezna.");
				const username = input.username.trim().toLowerCase();
				if (db.users.some((u) => u.username.toLowerCase() === username && u.id !== input.id)) msgs.push("Korisničko ime već postoji.");
				if (db.users.some((u) => u.employeeId === input.employeeId && u.id !== input.id)) msgs.push("Zaposlenik već ima korisnički račun.");
				if (msgs.length) throw new ValError(msgs);
				if (input.id) {
					const u = db.users.find((x) => x.id === input.id);
					if (!u) throw new Error("Račun nije pronađen.");
					u.employeeId = input.employeeId;
					u.username = username;
					u.role = input.role;
					u.departmentIds = input.departmentIds;
					u.clinicIds = input.clinicIds;
					u.active = input.active;
					const emp = db.employees.find((e) => e.id === input.employeeId);
					if (emp) emp.clinicIds = [...input.clinicIds];
					if (passwordPatch) {
						u.salt = passwordPatch.salt;
						u.passwordHash = passwordPatch.passwordHash;
						u.mustChangePassword = false;
					}
					id = u.id;
					audit(db, session, "Izmjena", "korisnik", id, username);
				} else if (passwordPatch) {
					id = nextId(db, "US");
					db.users.push({
						id,
						employeeId: input.employeeId,
						username,
						passwordHash: passwordPatch.passwordHash,
						salt: passwordPatch.salt,
						role: input.role,
						departmentIds: input.departmentIds,
						clinicIds: input.clinicIds,
						active: input.active,
						mustChangePassword: false
					});
					const emp = db.employees.find((e) => e.id === input.employeeId);
					if (emp) emp.clinicIds = [...input.clinicIds];
					audit(db, session, "Novi zapis", "korisnik", id, username);
				}
			});
			return id;
		},
		deleteUser: (id) => {
			commit(["admin.users"], (db, session) => {
				if (id === session.userId) throw new Error("Ne možete obrisati vlastiti račun.");
				const u = db.users.find((x) => x.id === id);
				if (!u) throw new Error("Račun nije pronađen.");
				const admins = db.users.filter((x) => x.role === "administrator" && x.active && x.id !== id);
				if (u.role === "administrator" && admins.length === 0) throw new Error("Ne može se obrisati zadnji aktivni administrator.");
				db.users = db.users.filter((x) => x.id !== id);
				audit(db, session, "Brisanje", "korisnik", id, u.username);
			});
		},
		setUserActive: (id, active) => {
			commit(["admin.users"], (db, session) => {
				const u = db.users.find((x) => x.id === id);
				if (!u) throw new Error("Račun nije pronađen.");
				if (!active && u.role === "administrator" && !db.users.some((x) => x.role === "administrator" && x.active && x.id !== id)) throw new Error("Ne može se deaktivirati zadnji administrator.");
				u.active = active;
				audit(db, session, active ? "Aktivacija" : "Deaktivacija", "korisnik", id, u.username);
			});
		},
		resetUserPassword: async (id) => {
			const session = get().session;
			if (!session || !canAny(session.role, ["admin.users"])) throw new Error("Nemate ovlasti za ovu radnju.");
			const temp = "BIS" + String(1e3 + Math.floor(Math.random() * 9e3));
			const salt = randomSalt();
			const passwordHash = await hashPassword(temp, salt);
			const db = structuredClone(get().db);
			const u = db.users.find((x) => x.id === id);
			if (!u) throw new Error("Račun nije pronađen.");
			u.salt = salt;
			u.passwordHash = passwordHash;
			u.mustChangePassword = true;
			audit(db, session, "Lozinka", "korisnik", id, "Reset lozinke.");
			set({ db });
			return temp;
		},
		saveKlinika: (input) => {
			let id = input.id ?? "";
			commit(["admin.org"], (db, session) => {
				const msgs = [];
				requireText(msgs, input.name, "Naziv klinike");
				requireText(msgs, input.code, "Oznaka klinike");
				const code = input.code.trim().toUpperCase();
				if (db.klinike.some((k) => k.code.toLowerCase() === code.toLowerCase() && k.id !== input.id)) msgs.push("Oznaka klinike već postoji.");
				if (msgs.length) throw new ValError(msgs);
				if (input.id) {
					const k = db.klinike.find((x) => x.id === input.id);
					if (!k) throw new Error("Klinika nije pronađena.");
					Object.assign(k, {
						name: input.name.trim(),
						code,
						description: input.description.trim(),
						active: input.active
					});
					id = k.id;
				} else {
					id = nextId(db, "K");
					db.klinike.push({
						id,
						name: input.name.trim(),
						code,
						description: input.description.trim(),
						active: input.active
					});
				}
				audit(db, session, input.id ? "Izmjena" : "Novi zapis", "klinika", id, input.name.trim());
			});
			return id;
		},
		deleteKlinika: (id) => {
			commit(["admin.org"], (db, session) => {
				if (db.departments.some((d) => d.klinikaId === id)) throw new Error("Klinika ima odjele. Prvo ih premjestite ili uklonite.");
				const k = db.klinike.find((x) => x.id === id);
				if (!k) throw new Error("Klinika nije pronađena.");
				db.klinike = db.klinike.filter((x) => x.id !== id);
				audit(db, session, "Brisanje", "klinika", id, k.name);
			});
		},
		saveDepartment: (input) => {
			let id = input.id ?? "";
			commit(["admin.org"], (db, session) => {
				const msgs = [];
				requireText(msgs, input.name, "Naziv odjela");
				requireText(msgs, input.code, "Oznaka odjela");
				if (!input.klinikaId) msgs.push("Klinika je obavezna.");
				const code = input.code.trim().toUpperCase();
				if (db.departments.some((d) => d.code.toLowerCase() === code.toLowerCase() && d.id !== input.id)) msgs.push("Oznaka odjela već postoji.");
				if (msgs.length) throw new ValError(msgs);
				if (input.id) {
					const d = db.departments.find((x) => x.id === input.id);
					if (!d) throw new Error("Odjel nije pronađen.");
					Object.assign(d, {
						name: input.name.trim(),
						code,
						klinikaId: input.klinikaId,
						description: input.description.trim(),
						active: input.active
					});
					id = d.id;
					audit(db, session, "Izmjena", "odjel", id, d.name);
				} else {
					id = nextId(db, "D");
					db.departments.push({
						id,
						klinikaId: input.klinikaId,
						name: input.name.trim(),
						code,
						description: input.description.trim(),
						active: input.active
					});
					audit(db, session, "Novi zapis", "odjel", id, input.name.trim());
				}
			});
			return id;
		},
		deleteDepartment: (id) => {
			commit(["admin.org"], (db, session) => {
				if (db.clinics.some((c) => c.departmentId === id)) throw new Error("Odjel ima ambulante. Prvo ih uklonite ili premjestite.");
				if (db.rooms.some((r) => r.departmentId === id)) throw new Error("Odjel ima sobe. Brisanje bi narušilo raspored kreveta.");
				if (db.employees.some((e) => e.departmentId === id)) throw new Error("Odjel ima zaposlenike. Premjestite ih prije brisanja.");
				const d = db.departments.find((x) => x.id === id);
				if (!d) throw new Error("Odjel nije pronađen.");
				db.departments = db.departments.filter((x) => x.id !== id);
				audit(db, session, "Brisanje", "odjel", id, d.name);
			});
		},
		saveClinic: (input) => {
			let id = input.id ?? "";
			commit(["admin.org"], (db, session) => {
				const msgs = [];
				requireText(msgs, input.name, "Naziv ambulante");
				requireText(msgs, input.code, "Oznaka ambulante");
				if (!input.departmentId) msgs.push("Odjel je obavezan.");
				const code = input.code.trim().toUpperCase();
				if (db.clinics.some((c) => c.code.toLowerCase() === code.toLowerCase() && c.id !== input.id)) msgs.push("Oznaka ambulante već postoji.");
				if (msgs.length) throw new ValError(msgs);
				if (input.id) {
					const c = db.clinics.find((x) => x.id === input.id);
					if (!c) throw new Error("Ambulanta nije pronađena.");
					Object.assign(c, {
						name: input.name.trim(),
						code,
						departmentId: input.departmentId,
						location: input.location.trim(),
						active: input.active
					});
					id = c.id;
					audit(db, session, "Izmjena", "ambulanta", id, c.name);
				} else {
					id = nextId(db, "C");
					db.clinics.push({
						id,
						name: input.name.trim(),
						code,
						departmentId: input.departmentId,
						location: input.location.trim(),
						active: input.active
					});
					audit(db, session, "Novi zapis", "ambulanta", id, input.name.trim());
				}
			});
			return id;
		},
		deleteClinic: (id) => {
			commit(["admin.org"], (db, session) => {
				if (db.visits.some((v) => v.clinicId === id && (v.status === "čeka" || v.status === "u tijeku"))) throw new Error("Ambulanta ima pacijente u čekaonici. Prvo ih otpustite.");
				const c = db.clinics.find((x) => x.id === id);
				if (!c) throw new Error("Ambulanta nije pronađena.");
				db.clinics = db.clinics.filter((x) => x.id !== id);
				audit(db, session, "Brisanje", "ambulanta", id, c.name);
			});
		},
		saveEmployee: (input) => {
			let id = input.id ?? "";
			commit(["admin.org"], (db, session) => {
				const msgs = [];
				requireText(msgs, input.firstName, "Ime");
				requireText(msgs, input.lastName, "Prezime");
				requireText(msgs, input.profession, "Zanimanje");
				if (!input.departmentId) msgs.push("Odjel je obavezan.");
				if (msgs.length) throw new ValError(msgs);
				if (input.id) {
					const e = db.employees.find((x) => x.id === input.id);
					if (!e) throw new Error("Zaposlenik nije pronađen.");
					Object.assign(e, {
						firstName: input.firstName.trim(),
						lastName: input.lastName.trim(),
						title: input.title.trim(),
						profession: input.profession,
						departmentId: input.departmentId,
						departmentIds: input.departmentIds.length ? input.departmentIds : [input.departmentId],
						klinikaIds: input.klinikaIds,
						clinicIds: input.clinicIds,
						phone: input.phone.trim(),
						active: input.active
					});
					id = e.id;
					const linked = db.users.find((u) => u.employeeId === id);
					if (linked) {
						linked.klinikaIds = [...input.klinikaIds];
						linked.clinicIds = [...input.clinicIds];
						linked.departmentIds = input.departmentIds.length ? [...input.departmentIds] : [input.departmentId];
					}
					audit(db, session, "Izmjena", "zaposlenik", id, `${e.lastName} ${e.firstName}`);
				} else {
					id = nextId(db, "E");
					db.employees.push({
						id,
						firstName: input.firstName.trim(),
						lastName: input.lastName.trim(),
						title: input.title.trim(),
						profession: input.profession,
						departmentId: input.departmentId,
						departmentIds: input.departmentIds.length ? input.departmentIds : [input.departmentId],
						klinikaIds: input.klinikaIds,
						clinicIds: input.clinicIds,
						phone: input.phone.trim(),
						active: input.active
					});
					audit(db, session, "Novi zapis", "zaposlenik", id, `${input.lastName} ${input.firstName}`);
				}
			});
			return id;
		},
		deleteEmployee: (id) => {
			commit(["admin.org"], (db, session) => {
				if (db.users.some((u) => u.employeeId === id)) throw new Error("Zaposlenik ima korisnički račun. Prvo uklonite račun.");
				if (db.hospitalizations.some((h) => h.doctorId === id) || db.examinations.some((e) => e.doctorId === id)) throw new Error("Zaposlenik je vezan uz medicinsku dokumentaciju i ne može se obrisati.");
				const e = db.employees.find((x) => x.id === id);
				if (!e) throw new Error("Zaposlenik nije pronađen.");
				db.employees = db.employees.filter((x) => x.id !== id);
				audit(db, session, "Brisanje", "zaposlenik", id, `${e.lastName} ${e.firstName}`);
			});
		},
		saveRoom: (input) => {
			let id = input.id ?? "";
			commit(["admin.org"], (db, session) => {
				const msgs = [];
				if (!input.departmentId) msgs.push("Odjel je obavezan.");
				requireText(msgs, input.code, "Oznaka sobe");
				if (!Number.isFinite(input.capacity) || input.capacity < 1) msgs.push("Kapacitet mora biti najmanje 1.");
				const code = input.code.trim();
				if (db.rooms.some((r) => r.departmentId === input.departmentId && r.code.toLowerCase() === code.toLowerCase() && r.id !== input.id)) msgs.push("Soba s tom oznakom već postoji na odjelu.");
				if (msgs.length) throw new ValError(msgs);
				if (input.id) {
					const r = db.rooms.find((x) => x.id === input.id);
					if (!r) throw new Error("Soba nije pronađena.");
					const beds = db.beds.filter((b) => b.roomId === r.id).length;
					if (input.capacity < beds) throw new Error("Kapacitet ne može biti manji od broja unešenih kreveta.");
					Object.assign(r, {
						departmentId: input.departmentId,
						code,
						capacity: input.capacity,
						description: input.description.trim()
					});
					id = r.id;
					audit(db, session, "Izmjena", "soba", id, code);
				} else {
					id = nextId(db, "RM");
					db.rooms.push({
						id,
						departmentId: input.departmentId,
						code,
						capacity: Math.round(input.capacity),
						description: input.description.trim()
					});
					audit(db, session, "Novi zapis", "soba", id, code);
				}
			});
			return id;
		},
		deleteRoom: (id) => {
			commit(["admin.org"], (db, session) => {
				if (db.beds.some((b) => b.roomId === id)) throw new Error("Soba ima krevete. Prvo ih uklonite.");
				const r = db.rooms.find((x) => x.id === id);
				if (!r) throw new Error("Soba nije pronađena.");
				db.rooms = db.rooms.filter((x) => x.id !== id);
				audit(db, session, "Brisanje", "soba", id, r.code);
			});
		},
		saveBed: (input) => {
			let id = input.id ?? "";
			commit(["admin.org"], (db, session) => {
				const msgs = [];
				if (!input.roomId) msgs.push("Soba je obavezna.");
				requireText(msgs, input.code, "Oznaka kreveta");
				const room = db.rooms.find((r) => r.id === input.roomId);
				if (!room) msgs.push("Soba nije pronađena.");
				const code = input.code.trim();
				if (db.beds.some((b) => b.roomId === input.roomId && b.code.toLowerCase() === code.toLowerCase() && b.id !== input.id)) msgs.push("Krevet s tom oznakom već postoji u sobi.");
				if (msgs.length) throw new ValError(msgs);
				const existingInRoom = db.beds.filter((b) => b.roomId === input.roomId && b.id !== input.id).length;
				if (room && existingInRoom + 1 > room.capacity && !input.id) throw new Error("Soba je popunila kapacitet kreveta.");
				if (input.id) {
					const b = db.beds.find((x) => x.id === input.id);
					if (!b) throw new Error("Krevet nije pronađen.");
					if (db.hospitalizations.some((h) => h.bedId === b.id && h.status === "aktivna") && (input.status === "slobodan" || input.status === "izvan uporabe" || input.roomId !== b.roomId)) throw new Error("Krevet je zauzet aktivnom hospitalizacijom.");
					Object.assign(b, {
						roomId: input.roomId,
						code,
						status: input.status
					});
					id = b.id;
					audit(db, session, "Izmjena", "krevet", id, code);
				} else {
					id = nextId(db, "BD");
					db.beds.push({
						id,
						roomId: input.roomId,
						code,
						status: input.status
					});
					audit(db, session, "Novi zapis", "krevet", id, code);
				}
			});
			return id;
		},
		deleteBed: (id) => {
			commit(["admin.org"], (db, session) => {
				if (db.hospitalizations.some((h) => h.bedId === id)) throw new Error("Krevet je u povijesti hospitalizacija i ne može se obrisati.");
				const b = db.beds.find((x) => x.id === id);
				if (!b) throw new Error("Krevet nije pronađen.");
				db.beds = db.beds.filter((x) => x.id !== id);
				audit(db, session, "Brisanje", "krevet", id, b.code);
			});
		},
		saveMkb: (input) => {
			commit(["codes.write"], (db, session) => {
				const msgs = [];
				requireText(msgs, input.code, "MKB šifra");
				requireText(msgs, input.name, "Naziv dijagnoze");
				const code = input.code.trim().toUpperCase();
				const original = (input.originalCode || input.code).trim().toUpperCase();
				if (db.mkb.some((m) => m.code.toUpperCase() === code && m.code.toUpperCase() !== original)) msgs.push("MKB šifra već postoji.");
				if (msgs.length) throw new ValError(msgs);
				const idx = db.mkb.findIndex((m) => m.code.toUpperCase() === original);
				const row = {
					code,
					name: input.name.trim(),
					category: input.category.trim() || "Ostalo"
				};
				if (idx >= 0) {
					if (db.diagnoses.some((d) => d.mkbCode.toUpperCase() === original) && code !== original) throw new Error("Šifra je korištena u dokumentaciji i ne može se preimenovati. Dodajte novu.");
					db.mkb[idx] = row;
					audit(db, session, "Izmjena", "mkb", code, row.name);
				} else {
					db.mkb.push(row);
					db.mkb.sort((a, b) => a.code.localeCompare(b.code, "hr"));
					audit(db, session, "Novi zapis", "mkb", code, row.name);
				}
			});
		},
		deleteMkb: (code) => {
			commit(["codes.write"], (db, session) => {
				if (db.diagnoses.some((d) => d.mkbCode === code) || db.referrals.some((r) => r.diagnosisCode === code) || db.hospitalizations.some((h) => h.diagnosisCode === code)) throw new Error("Šifra je vezana uz medicinsku dokumentaciju i ne može se obrisati.");
				db.mkb = db.mkb.filter((m) => m.code !== code);
				audit(db, session, "Brisanje", "mkb", code, code);
			});
		},
		importMkb: (rows) => {
			let n = 0;
			commit(["codes.write"], (db, session) => {
				for (const row of rows) {
					if (!row.code?.trim() || !row.name?.trim()) continue;
					const code = row.code.trim().toUpperCase();
					const existing = db.mkb.find((m) => m.code.toUpperCase() === code);
					if (existing) {
						existing.name = row.name.trim();
						existing.category = row.category?.trim() || existing.category;
					} else db.mkb.push({
						code,
						name: row.name.trim(),
						category: row.category?.trim() || "Ostalo"
					});
					n++;
				}
				db.mkb.sort((a, b) => a.code.localeCompare(b.code, "hr"));
				audit(db, session, "Uvoz", "mkb", "", `Uvezeno zapisa: ${n}`);
			});
			return n;
		},
		saveAtc: (input) => {
			commit(["codes.write"], (db, session) => {
				const msgs = [];
				requireText(msgs, input.code, "ATC šifra");
				requireText(msgs, input.name, "Naziv lijeka");
				const code = input.code.trim().toUpperCase();
				const original = (input.originalCode || code).toUpperCase();
				if (db.atc.some((a) => a.code.toUpperCase() === code && a.code.toUpperCase() !== original)) msgs.push("ATC šifra već postoji.");
				if (msgs.length) throw new ValError(msgs);
				const idx = db.atc.findIndex((a) => a.code.toUpperCase() === original);
				const row = {
					code,
					name: input.name.trim(),
					group: input.group.trim() || "Ostalo",
					form: input.form.trim()
				};
				if (idx >= 0) db.atc[idx] = row;
				else db.atc.push(row);
				db.atc.sort((a, b) => a.code.localeCompare(b.code));
				audit(db, session, idx >= 0 ? "Izmjena" : "Novi zapis", "atc", code, row.name);
			});
		},
		deleteAtc: (code) => {
			commit(["codes.write"], (db, session) => {
				if (db.therapies.some((t) => t.atcCode === code)) throw new Error("Lijek je korišten u terapijama i ne može se obrisati.");
				db.atc = db.atc.filter((a) => a.code !== code);
				audit(db, session, "Brisanje", "atc", code, code);
			});
		},
		importAtc: (rows) => {
			let n = 0;
			commit(["codes.write"], (db, session) => {
				for (const row of rows) {
					if (!row.code?.trim() || !row.name?.trim()) continue;
					const code = row.code.trim().toUpperCase();
					const existing = db.atc.find((a) => a.code.toUpperCase() === code);
					if (existing) {
						existing.name = row.name.trim();
						existing.group = row.group?.trim() || existing.group;
						existing.form = row.form?.trim() || existing.form;
					} else db.atc.push({
						code,
						name: row.name.trim(),
						group: row.group?.trim() || "Ostalo",
						form: row.form?.trim() || ""
					});
					n++;
				}
				audit(db, session, "Uvoz", "atc", "", `Uvezeno zapisa: ${n}`);
			});
			return n;
		},
		saveLabGroup: (input) => {
			let id = input.id ?? "";
			commit(["codes.write"], (db, session) => {
				const msgs = [];
				requireText(msgs, input.name, "Naziv grupe");
				requireText(msgs, input.code, "Oznaka");
				const code = input.code.trim().toUpperCase();
				if (db.labGroups.some((g) => g.code.toLowerCase() === code.toLowerCase() && g.id !== input.id)) msgs.push("Oznaka grupe već postoji.");
				if (msgs.length) throw new ValError(msgs);
				if (input.id) {
					const g = db.labGroups.find((x) => x.id === input.id);
					if (!g) throw new Error("Grupa nije pronađena.");
					Object.assign(g, {
						name: input.name.trim(),
						code,
						description: input.description.trim()
					});
					id = g.id;
				} else {
					id = nextId(db, "LG");
					db.labGroups.push({
						id,
						name: input.name.trim(),
						code,
						description: input.description.trim()
					});
				}
				audit(db, session, input.id ? "Izmjena" : "Novi zapis", "lab-grupa", id, input.name.trim());
			});
			return id;
		},
		deleteLabGroup: (id) => {
			commit(["codes.write"], (db, session) => {
				if (db.labParams.some((p) => p.groupId === id)) throw new Error("Grupa ima parametre. Prvo ih uklonite.");
				const g = db.labGroups.find((x) => x.id === id);
				if (!g) throw new Error("Grupa nije pronađena.");
				db.labGroups = db.labGroups.filter((x) => x.id !== id);
				audit(db, session, "Brisanje", "lab-grupa", id, g.name);
			});
		},
		saveLabParam: (input) => {
			let id = input.id ?? "";
			commit(["codes.write"], (db, session) => {
				const msgs = [];
				if (!input.groupId) msgs.push("Laboratorijska grupa je obavezna.");
				requireText(msgs, input.name, "Naziv parametra");
				if (msgs.length) throw new ValError(msgs);
				if (input.id) {
					const p = db.labParams.find((x) => x.id === input.id);
					if (!p) throw new Error("Parametar nije pronađen.");
					Object.assign(p, {
						groupId: input.groupId,
						name: input.name.trim(),
						abbr: input.abbr.trim(),
						refRange: input.refRange.trim(),
						resultType: input.resultType,
						unit: input.unit.trim(),
						active: input.active
					});
					id = p.id;
				} else {
					id = nextId(db, "LP");
					db.labParams.push({
						id,
						groupId: input.groupId,
						name: input.name.trim(),
						abbr: input.abbr.trim(),
						refRange: input.refRange.trim(),
						resultType: input.resultType,
						unit: input.unit.trim(),
						active: input.active
					});
				}
				audit(db, session, input.id ? "Izmjena" : "Novi zapis", "lab-parametar", id, input.name.trim());
			});
			return id;
		},
		deleteLabParam: (id) => {
			commit(["codes.write"], (db, session) => {
				if (db.labResults.some((r) => r.paramId === id) || db.labRequests.some((r) => r.paramIds.includes(id))) throw new Error("Parametar je korišten u zahtjevima i ne može se obrisati. Deaktivirajte ga.");
				const p = db.labParams.find((x) => x.id === id);
				if (!p) throw new Error("Parametar nije pronađen.");
				db.labParams = db.labParams.filter((x) => x.id !== id);
				audit(db, session, "Brisanje", "lab-parametar", id, p.name);
			});
		},
		saveSettings: (input) => {
			commit(["admin.settings"], (db, session) => {
				const msgs = [];
				requireText(msgs, input.hospitalName, "Naziv bolnice");
				requireText(msgs, input.systemName, "Naziv sustava");
				if (msgs.length) throw new ValError(msgs);
				db.settings = {
					...db.settings,
					...input,
					hospitalName: input.hospitalName.trim(),
					systemName: input.systemName.trim()
				};
				audit(db, session, "Postavke", "sustav", "settings", "Ažurirane postavke ustanove.");
			});
		},
		savePatient: (input) => {
			let id = input.id ?? "";
			commit(["patient.write"], (db, session) => {
				const msgs = [];
				requireText(msgs, input.firstName, "Ime");
				requireText(msgs, input.lastName, "Prezime");
				if (!jmbgOk(input.jmbg.trim())) msgs.push("JMBG nije ispravan (13 znamenki i kontrolna znamenka).");
				if (!input.birthDate) msgs.push("Datum rođenja je obavezan.");
				if (jmbgOk(input.jmbg.trim()) && input.birthDate) {
					const dd = input.birthDate.slice(8, 10);
					const mm = input.birthDate.slice(5, 7);
					const yyy = input.birthDate.slice(1, 4);
					if (input.jmbg.trim().slice(0, 7) !== `${dd}${mm}${yyy}`) msgs.push("JMBG ne odgovara datumu rođenja.");
					const sx = sexFromJmbg(input.jmbg.trim());
					if (sx && input.sex !== "N" && input.sex !== sx) msgs.push("Spol ne odgovara kontrolnom nizu JMBG-a.");
				}
				if (input.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) msgs.push("E-mail nije ispravan.");
				const jmbg = input.jmbg.trim();
				if (db.patients.some((p) => p.jmbg === jmbg && p.id !== input.id && !p.archived)) msgs.push("Pacijent s istim JMBG-om već postoji.");
				const insuranceNo = input.insuranceNo.trim() || freshInsuranceNo(new Set(db.patients.filter((p) => p.id !== input.id).map((p) => p.insuranceNo)));
				if (db.patients.some((p) => p.insuranceNo === insuranceNo && p.id !== input.id)) msgs.push("Broj osiguranika već postoji.");
				if (msgs.length) throw new ValError(msgs);
				const data = {
					firstName: input.firstName.trim(),
					lastName: input.lastName.trim(),
					jmbg,
					birthDate: input.birthDate,
					sex: input.sex,
					birthPlace: input.birthPlace.trim(),
					street: input.street.trim(),
					houseNo: input.houseNo.trim(),
					city: input.city.trim(),
					postal: input.postal.trim(),
					phone: input.phone.trim(),
					email: input.email.trim(),
					guardianFirst: input.guardianFirst.trim(),
					guardianLast: input.guardianLast.trim(),
					guardianPhone: input.guardianPhone.trim(),
					guardianRelation: input.guardianRelation.trim(),
					insurance: input.insurance.trim(),
					insuranceNo,
					notes: input.notes.trim()
				};
				rememberPlace(db, data.city, data.postal);
				if (input.id) {
					const p = db.patients.find((x) => x.id === input.id);
					if (!p) throw new Error("Pacijent nije pronađen.");
					Object.assign(p, data);
					id = p.id;
					audit(db, session, "Izmjena", "pacijent", id, `${p.lastName} ${p.firstName}`);
				} else {
					id = nextId(db, "P");
					db.patients.push({
						...data,
						id,
						archived: false,
						archivedAt: "",
						createdAt: (/* @__PURE__ */ new Date()).toISOString(),
						createdBy: session.employeeId
					});
					audit(db, session, "Novi zapis", "pacijent", id, `${data.lastName} ${data.firstName}`);
				}
			});
			return id;
		},
		archivePatient: (id) => {
			commit(["patient.archive"], (db, session) => {
				const p = db.patients.find((x) => x.id === id);
				if (!p) throw new Error("Pacijent nije pronađen.");
				if (activeHosp(db, id)) throw new Error("Pacijent je hospitaliziran. Otpustite ga prije arhiviranja.");
				p.archived = true;
				p.archivedAt = (/* @__PURE__ */ new Date()).toISOString();
				audit(db, session, "Arhiva", "pacijent", id, `${p.lastName} ${p.firstName}`);
			});
		},
		restorePatient: (id) => {
			commit(["patient.archive"], (db, session) => {
				const p = db.patients.find((x) => x.id === id);
				if (!p) throw new Error("Pacijent nije pronađen.");
				p.archived = false;
				p.archivedAt = "";
				audit(db, session, "Vraćanje", "pacijent", id, `${p.lastName} ${p.firstName}`);
			});
		},
		saveDocument: (input) => {
			let id = input.id ?? "";
			commit(["patient.write"], (db, session) => {
				const msgs = [];
				if (!input.patientId) msgs.push("Pacijent je obavezan.");
				requireText(msgs, input.title, "Naslov dokumenta");
				requireText(msgs, input.body, "Sadržaj");
				if (msgs.length) throw new ValError(msgs);
				if (input.id) {
					const d = db.documents.find((x) => x.id === input.id);
					if (!d) throw new Error("Dokument nije pronađen.");
					Object.assign(d, {
						title: input.title.trim(),
						kind: input.kind.trim() || "bilješka",
						body: input.body.trim()
					});
					id = d.id;
				} else {
					id = nextId(db, "DOC");
					db.documents.unshift({
						id,
						patientId: input.patientId,
						title: input.title.trim(),
						kind: input.kind.trim() || "bilješka",
						body: input.body.trim(),
						at: (/* @__PURE__ */ new Date()).toISOString(),
						authorId: session.employeeId
					});
				}
				audit(db, session, input.id ? "Izmjena" : "Novi zapis", "dokument", id, input.title.trim());
			});
			return id;
		},
		deleteDocument: (id) => {
			commit(["patient.write"], (db, session) => {
				const d = db.documents.find((x) => x.id === id);
				if (!d) throw new Error("Dokument nije pronađen.");
				db.documents = db.documents.filter((x) => x.id !== id);
				audit(db, session, "Brisanje", "dokument", id, d.title);
			});
		},
		admitVisit: (input) => {
			let id = "";
			commit(["clinic.work"], (db, session) => {
				const msgs = [];
				if (!input.patientId) msgs.push("Pacijent je obavezan.");
				if (!input.clinicId) msgs.push("Ambulanta je obavezna.");
				if (!input.doctorId) msgs.push("Liječnik je obavezan.");
				if (!input.date) msgs.push("Datum je obavezan.");
				if (!input.time) msgs.push("Vrijeme je obavezno.");
				requireText(msgs, input.reason, "Razlog dolaska");
				const patient = db.patients.find((p) => p.id === input.patientId);
				if (patient?.archived) msgs.push("Pacijent je arhiviran.");
				const allowedDoctors = db.users.filter((u) => u.active && u.role === "lijecnik" && u.clinicIds.includes(input.clinicId)).map((u) => u.employeeId);
				const onEmployee = db.employees.some((e) => e.id === input.doctorId && e.clinicIds?.includes(input.clinicId));
				if (input.doctorId && !allowedDoctors.includes(input.doctorId) && !onEmployee) msgs.push("Liječnik nije dodijeljen odabranoj ambulanti.");
				let referralId = "";
				const later = !!input.referralLater && !input.noReferral;
				if (input.noReferral || later) referralId = "";
				else if (!input.referralRef?.trim()) msgs.push("Upišite REF uputnice, označite dolazak bez uputnice ili da će uputnica biti donesena naknadno.");
				if (msgs.length) throw new ValError(msgs);
				if (!input.noReferral && !later) {
					const ref = claimReferral(db, input.referralRef ?? "", input.patientId, "ambulanta");
					referralId = ref.id;
					if (ref.toDoctorId && ref.toDoctorId !== input.doctorId) throw new ValError(["Uputnica je izdana drugom liječniku."]);
				}
				id = nextId(db, "V");
				db.visits.unshift({
					id,
					patientId: input.patientId,
					clinicId: input.clinicId,
					doctorId: input.doctorId,
					date: input.date,
					time: input.time,
					reason: input.reason.trim(),
					status: "čeka",
					examinationId: "",
					referralId,
					noReferral: !!input.noReferral,
					referralLater: later
				});
				audit(db, session, "Prijem", "posjet", id, patient ? `${patient.lastName} ${patient.firstName}` : id);
			});
			return id;
		},
		updateVisit: (input) => {
			commit(["clinic.work"], (db, session) => {
				const v = db.visits.find((x) => x.id === input.id);
				if (!v) throw new Error("Termin nije pronađen.");
				if (v.status === "završeno") throw new Error("Završeni posjet se ne može mijenjati.");
				if (!input.clinicId || !input.doctorId || !input.date || !input.time || !input.reason.trim()) throw new ValError(["Ambulanta, liječnik, datum, vrijeme i razlog su obavezni."]);
				const allowedDoctors = db.users.filter((u) => u.active && u.role === "lijecnik" && u.clinicIds.includes(input.clinicId)).map((u) => u.employeeId);
				const onEmployee = db.employees.some((e) => e.id === input.doctorId && e.clinicIds?.includes(input.clinicId));
				if (!allowedDoctors.includes(input.doctorId) && !onEmployee) throw new Error("Liječnik nije dodijeljen odabranoj ambulanti.");
				let referralId = v.referralId ?? "";
				let noReferral = v.noReferral ?? !referralId;
				let referralLater = v.referralLater ?? false;
				if (input.noReferral != null || input.referralLater != null || input.referralRef != null) {
					if (input.noReferral) {
						referralId = "";
						noReferral = true;
						referralLater = false;
					} else if (input.referralLater && !input.referralRef?.trim()) {
						referralId = "";
						noReferral = false;
						referralLater = true;
					} else if (input.referralRef?.trim()) {
						referralId = claimReferral(db, input.referralRef, v.patientId, "ambulanta", v.referralId || "").id;
						noReferral = false;
						referralLater = false;
					}
				}
				Object.assign(v, {
					clinicId: input.clinicId,
					doctorId: input.doctorId,
					date: input.date,
					time: input.time,
					reason: input.reason.trim(),
					referralId,
					noReferral,
					referralLater
				});
				audit(db, session, "Izmjena", "posjet", v.id, v.reason);
			});
		},
		deleteVisit: (id) => {
			commit(["clinic.work"], (db, session) => {
				const v = db.visits.find((x) => x.id === id);
				if (!v) throw new Error("Termin nije pronađen.");
				if (v.examinationId || v.status === "završeno" || v.status === "u tijeku") throw new Error("Posjet koji je započeo ili ima nalaz ne može se obrisati.");
				db.visits = db.visits.filter((x) => x.id !== id);
				audit(db, session, "Brisanje", "posjet", id, v.reason);
			});
		},
		importPatients: (rows) => {
			const skipped = [];
			let added = 0;
			commit(["patient.write"], (db, session) => {
				for (const input of rows) {
					const label = `${input.lastName} ${input.firstName}`.trim() || "red";
					const jmbg = input.jmbg.trim();
					if (!jmbgOk(jmbg)) {
						skipped.push(`${label}: JMBG nije ispravan`);
						continue;
					}
					if (db.patients.some((p) => p.jmbg === jmbg && !p.archived)) {
						skipped.push(`${label}: JMBG već postoji`);
						continue;
					}
					if (!input.birthDate || !input.firstName.trim() || !input.lastName.trim()) {
						skipped.push(`${label}: nedostaje ime, prezime ili datum`);
						continue;
					}
					const id = nextId(db, "P");
					db.patients.push({
						id,
						firstName: input.firstName.trim(),
						lastName: input.lastName.trim(),
						jmbg,
						birthDate: input.birthDate,
						sex: input.sex || "N",
						birthPlace: input.birthPlace.trim(),
						street: input.street.trim(),
						houseNo: input.houseNo.trim(),
						city: input.city.trim(),
						postal: input.postal.trim(),
						phone: input.phone.trim(),
						email: input.email.trim(),
						guardianFirst: input.guardianFirst.trim(),
						guardianLast: input.guardianLast.trim(),
						guardianPhone: input.guardianPhone.trim(),
						guardianRelation: input.guardianRelation.trim(),
						insurance: input.insurance.trim(),
						insuranceNo: input.insuranceNo.trim(),
						notes: input.notes.trim(),
						archived: false,
						archivedAt: "",
						createdAt: (/* @__PURE__ */ new Date()).toISOString(),
						createdBy: session.employeeId
					});
					rememberPlace(db, input.city, input.postal);
					added++;
				}
				audit(db, session, "Uvoz", "pacijent", "excel", `Uvezeno ${added}, preskočeno ${skipped.length}.`);
			});
			return {
				added,
				skipped
			};
		},
		setVisitStatus: (id, status) => {
			commit(["clinic.work"], (db, session) => {
				const v = db.visits.find((x) => x.id === id);
				if (!v) throw new Error("Posjet nije pronađen.");
				if (v.status === "završeno" && status !== "završeno") throw new Error("Završeni posjet ne može se vratiti. Otvorite nalaz.");
				if (status === "završeno" && v.referralLater && !v.referralId) throw new Error("Otpust iz čekaonice nije moguć dok se ne upiše REF uputnice. Otvorite karton pacijenta, karticu Iskorištene uputnice.");
				v.status = status;
				audit(db, session, "Status", "posjet", id, status);
			});
		},
		assignVisitDoctor: (id, doctorId) => {
			commit(["clinic.work"], (db, session) => {
				const v = db.visits.find((x) => x.id === id);
				if (!v) throw new Error("Posjet nije pronađen.");
				if (!db.employees.some((e) => e.id === doctorId && e.profession === "liječnik")) throw new Error("Odabrani zaposlenik nije liječnik.");
				v.doctorId = doctorId;
				audit(db, session, "Dodjela", "posjet", id, doctorId);
			});
		},
		saveExamination: (input) => {
			let id = input.id ?? "";
			commit(["clinic.exam"], (db, session) => {
				const msgs = [];
				if (!input.patientId) msgs.push("Pacijent je obavezan.");
				if (!input.doctorId) msgs.push("Liječnik je obavezan.");
				if (!input.clinicId) msgs.push("Ambulanta je obavezna.");
				if (!input.presentIllness.trim() && !input.clinicalFinding.trim()) msgs.push("Unesite anamnezu sadašnje bolesti ili klinički nalaz.");
				if (session.role === "lijecnik" && input.doctorId !== session.employeeId) msgs.push("Nalaz se piše samo na ime prijavljenog liječnika.");
				if (session.role === "lijecnik" || session.role === "sestra") {
					if (!(db.users.find((u) => u.id === session.userId)?.clinicIds ?? []).includes(input.clinicId)) msgs.push("Nalaz se može spremiti samo za dodijeljenu ambulantu.");
				}
				if (session.role === "sestra" && !doctorsInClinic(db, input.clinicId).some((d) => d.id === input.doctorId)) msgs.push("Liječnik nije iz odabrane ambulante.");
				if (msgs.length) throw new ValError(msgs);
				const now = (/* @__PURE__ */ new Date()).toISOString();
				if (input.id) {
					const ex = db.examinations.find((e) => e.id === input.id);
					if (!ex) throw new Error("Nalaz nije pronađen.");
					if (ex.status === "završen" && session.role !== "administrator" && ex.doctorId !== session.employeeId) throw new Error("Završeni nalaz može mijenjati samo liječnik koji ga je napisao.");
					Object.assign(ex, {
						presentIllness: input.presentIllness.trim(),
						pastIllness: input.pastIllness.trim(),
						allergies: input.allergies.trim(),
						familyHistory: input.familyHistory.trim(),
						clinicalFinding: input.clinicalFinding.trim(),
						clinicalNotes: input.clinicalNotes.trim(),
						therapyText: input.therapyText.trim(),
						recommendation: input.recommendation.trim(),
						status: input.status,
						doctorId: input.doctorId,
						clinicId: input.clinicId
					});
					id = ex.id;
				} else {
					id = nextId(db, "EX");
					const number = freshProtocol(new Set(db.examinations.map((e) => e.number)));
					db.examinations.unshift({
						id,
						visitId: input.visitId,
						patientId: input.patientId,
						doctorId: input.doctorId,
						clinicId: input.clinicId,
						at: now,
						number,
						presentIllness: input.presentIllness.trim(),
						pastIllness: input.pastIllness.trim(),
						allergies: input.allergies.trim(),
						familyHistory: input.familyHistory.trim(),
						clinicalFinding: input.clinicalFinding.trim(),
						clinicalNotes: input.clinicalNotes.trim(),
						therapyText: input.therapyText.trim(),
						recommendation: input.recommendation.trim(),
						status: input.status
					});
				}
				db.diagnoses = db.diagnoses.filter((d) => d.examinationId !== id);
				for (const d of input.diagnoses) {
					if (!d.code) continue;
					db.diagnoses.push({
						id: nextId(db, "DG"),
						patientId: input.patientId,
						examinationId: id,
						hospitalizationId: "",
						mkbCode: d.code,
						name: d.name,
						type: d.type,
						at: now,
						doctorId: input.doctorId
					});
				}
				if (input.visitId) {
					const visit = db.visits.find((v) => v.id === input.visitId);
					if (visit) {
						visit.examinationId = id;
						visit.status = !!(visit.referralLater && !visit.referralId) ? "u tijeku" : input.status === "završen" ? "završeno" : "u tijeku";
						visit.doctorId = input.doctorId;
						visit.clinicId = input.clinicId;
					}
				} else {
					const stamp = /* @__PURE__ */ new Date();
					const p2 = (n) => String(n).padStart(2, "0");
					const vid = nextId(db, "V");
					db.visits.unshift({
						id: vid,
						patientId: input.patientId,
						clinicId: input.clinicId,
						doctorId: input.doctorId,
						date: todayISO(stamp),
						time: `${p2(stamp.getHours())}:${p2(stamp.getMinutes())}`,
						reason: (input.presentIllness || input.clinicalFinding || "Ambulantni pregled").trim().slice(0, 120),
						status: input.status === "završen" ? "završeno" : "u tijeku",
						examinationId: id,
						referralId: "",
						noReferral: true
					});
					const ex = db.examinations.find((e) => e.id === id);
					if (ex) ex.visitId = vid;
				}
				for (const t of input.therapies) {
					if (!t.drugName.trim() && !t.atcCode) continue;
					db.therapies.unshift({
						id: nextId(db, "TH"),
						patientId: input.patientId,
						hospitalizationId: "",
						examinationId: id,
						atcCode: t.atcCode,
						drugName: t.drugName.trim(),
						dose: t.dose.trim(),
						route: t.route.trim() || "per os",
						frequency: t.frequency.trim(),
						times: t.times.trim(),
						startDate: t.startDate || now.slice(0, 10),
						endDate: t.endDate,
						doctorId: input.doctorId,
						status: "aktivna",
						note: ""
					});
				}
				audit(db, session, "Nalaz", "pregled", id, input.status);
			});
			return id;
		},
		saveReferral: (input) => {
			let id = input.id ?? "";
			commit(["clinic.exam"], (db, session) => {
				const msgs = [];
				const kind = input.kind || "ambulanta";
				const fromDoctorId = session.role === "lijecnik" ? session.employeeId : input.fromDoctorId;
				if (!input.patientId) msgs.push("Pacijent je obavezan.");
				if (!fromDoctorId) msgs.push("Liječnik koji upućuje je obavezan.");
				if (kind === "hospitalizacija") {
					if (!input.toDepartmentId) msgs.push("Odredišni odjel je obavezan.");
				} else if (!input.toClinicId && !input.toDoctorId) msgs.push("Odaberite odredišnu ambulantu ili odredišnog liječnika.");
				if ((session.role === "lijecnik" || session.role === "sestra") && input.fromClinicId) {
					if (!(db.users.find((u) => u.id === session.userId)?.clinicIds ?? []).includes(input.fromClinicId)) msgs.push("Uputnica se izdaje samo iz dodijeljene ambulante.");
				}
				requireText(msgs, input.reason, "Razlog upućivanja");
				if (msgs.length) throw new ValError(msgs);
				if (input.id) {
					const r = db.referrals.find((x) => x.id === input.id);
					if (!r) throw new Error("Uputnica nije pronađena.");
					Object.assign(r, {
						fromDoctorId,
						fromClinicId: input.fromClinicId,
						toDepartmentId: input.toDepartmentId,
						toClinicId: input.toClinicId || "",
						toDoctorId: input.toDoctorId,
						kind,
						reason: input.reason.trim(),
						diagnosisCode: input.diagnosisCode,
						diagnosisName: input.diagnosisName,
						note: input.note.trim(),
						refNo: r.refNo || r.id
					});
					id = r.id;
				} else {
					id = nextId(db, "RF");
					db.referrals.unshift({
						id,
						patientId: input.patientId,
						fromDoctorId,
						fromClinicId: input.fromClinicId,
						toDepartmentId: input.toDepartmentId,
						toClinicId: input.toClinicId || "",
						toDoctorId: input.toDoctorId,
						kind,
						reason: input.reason.trim(),
						diagnosisCode: input.diagnosisCode,
						diagnosisName: input.diagnosisName,
						note: input.note.trim(),
						issuedAt: (/* @__PURE__ */ new Date()).toISOString(),
						status: "izdana",
						refNo: id
					});
				}
				audit(db, session, input.id ? "Izmjena" : "Uputnica", "uputnica", id, input.reason.trim().slice(0, 80));
			});
			return id;
		},
		setReferralStatus: (id, status) => {
			commit(["clinic.exam", "clinic.work"], (db, session) => {
				const r = db.referrals.find((x) => x.id === id);
				if (!r) throw new Error("Uputnica nije pronađena.");
				r.status = status;
				audit(db, session, "Status", "uputnica", id, status);
			});
		},
		createLabRequest: (input) => {
			let id = "";
			commit(["lab.order"], (db, session) => {
				const msgs = [];
				if (!input.patientId) msgs.push("Pacijent je obavezan.");
				if (!input.doctorId) msgs.push("Liječnik je obavezan.");
				if (!input.paramIds.length) msgs.push("Odaberite barem jedan laboratorijski parametar.");
				const patient = db.patients.find((p) => p.id === input.patientId);
				if (patient?.archived) msgs.push("Pacijent je arhiviran.");
				if (msgs.length) throw new ValError(msgs);
				const groupIds = [...new Set(input.paramIds.map((pid) => db.labParams.find((p) => p.id === pid)?.groupId).filter((x) => !!x))];
				id = nextId(db, "LR");
				db.labRequests.unshift({
					id,
					patientId: input.patientId,
					doctorId: input.doctorId,
					at: (/* @__PURE__ */ new Date()).toISOString(),
					note: input.note.trim(),
					status: "novi",
					groupIds,
					paramIds: input.paramIds,
					acceptedBy: "",
					acceptedAt: "",
					finishedAt: ""
				});
				audit(db, session, "Zahtjev", "laboratorij", id, patient ? `${patient.lastName} ${patient.firstName}` : id);
			});
			return id;
		},
		acceptLabRequest: (id) => {
			commit(["lab.process"], (db, session) => {
				const r = db.labRequests.find((x) => x.id === id);
				if (!r) throw new Error("Zahtjev nije pronađen.");
				if (r.status !== "novi" && r.status !== "prihvaćen") throw new Error("Zahtjev nije u statusu koji se može prihvatiti.");
				r.status = "prihvaćen";
				r.acceptedBy = session.employeeId;
				r.acceptedAt = (/* @__PURE__ */ new Date()).toISOString();
				audit(db, session, "Prihvat", "laboratorij", id, "Zahtjev prihvaćen.");
			});
		},
		setLabStatus: (id, status) => {
			commit(["lab.process"], (db, session) => {
				const r = db.labRequests.find((x) => x.id === id);
				if (!r) throw new Error("Zahtjev nije pronađen.");
				if (status === "završen" || status === "poslan") {
					if (r.paramIds.filter((pid) => !db.labResults.some((res) => res.requestId === id && res.paramId === pid && res.value.trim())).length) throw new Error("Nisu uneseni svi rezultati. Dovršite obradu prije zaključivanja.");
					r.finishedAt = r.finishedAt || (/* @__PURE__ */ new Date()).toISOString();
				}
				if (status === "u obradi" && !r.acceptedBy) {
					r.acceptedBy = session.employeeId;
					r.acceptedAt = (/* @__PURE__ */ new Date()).toISOString();
				}
				r.status = status;
				audit(db, session, "Status", "laboratorij", id, status);
			});
		},
		saveLabResults: (requestId, rows) => {
			commit(["lab.process"], (db, session) => {
				const req = db.labRequests.find((x) => x.id === requestId);
				if (!req) throw new Error("Zahtjev nije pronađen.");
				if (req.status === "poslan") throw new Error("Nalaz je već poslan liječniku i zaključan je.");
				const msgs = [];
				for (const row of rows) {
					const param = db.labParams.find((p) => p.id === row.paramId);
					if (!param) continue;
					if (!row.value.trim()) continue;
					if (param.resultType === "brojčani" && !Number.isFinite(Number(row.value.replace(",", ".")))) msgs.push(`${param.name}: brojčani rezultat nije ispravan.`);
				}
				if (msgs.length) throw new ValError(msgs);
				const now = (/* @__PURE__ */ new Date()).toISOString();
				for (const row of rows) {
					const existing = db.labResults.find((r) => r.requestId === requestId && r.paramId === row.paramId);
					if (!row.value.trim() && !row.note.trim()) {
						if (existing) db.labResults = db.labResults.filter((r) => r.id !== existing.id);
						continue;
					}
					if (existing) {
						existing.value = row.value.trim();
						existing.note = row.note.trim();
						existing.enteredBy = session.employeeId;
						existing.enteredAt = now;
					} else db.labResults.push({
						id: nextId(db, "RS"),
						requestId,
						paramId: row.paramId,
						value: row.value.trim(),
						note: row.note.trim(),
						enteredBy: session.employeeId,
						enteredAt: now
					});
				}
				if (req.status === "novi" || req.status === "prihvaćen") {
					req.status = "u obradi";
					req.acceptedBy = req.acceptedBy || session.employeeId;
					req.acceptedAt = req.acceptedAt || now;
				}
				audit(db, session, "Rezultati", "laboratorij", requestId, "Spremljeni rezultati.");
			});
		},
		sendLabToDoctor: (id) => {
			commit(["lab.process"], (db, session) => {
				const r = db.labRequests.find((x) => x.id === id);
				if (!r) throw new Error("Zahtjev nije pronađen.");
				if (r.paramIds.filter((pid) => !db.labResults.some((res) => res.requestId === id && res.paramId === pid && res.value.trim())).length) throw new Error("Nisu uneseni svi traženi rezultati.");
				r.status = "poslan";
				r.finishedAt = (/* @__PURE__ */ new Date()).toISOString();
				audit(db, session, "Slanje", "laboratorij", id, "Nalaz poslan liječniku i upisan u karton.");
			});
		},
		releaseLab: (id) => {
			commit(["lab.process"], (db, session) => {
				const r = db.labRequests.find((x) => x.id === id);
				if (!r) throw new Error("Zahtjev nije pronađen.");
				if (r.status !== "poslan" && r.status !== "završen") throw new Error("Otpust je moguć tek kad je nalaz završen i poslan liječniku.");
				r.releasedAt = (/* @__PURE__ */ new Date()).toISOString();
				audit(db, session, "Otpust", "laboratorij", id, "Zahtjev je skinut s liste tekućih nalaza.");
			});
		},
		importLabCatalog: (groups, params) => {
			let gCount = 0;
			let pCount = 0;
			commit(["codes.write"], (db, session) => {
				const byCode = new Map(db.labGroups.map((g) => [g.code.toLowerCase(), g]));
				for (const g of groups) {
					const code = g.code.trim();
					const name = g.name.trim();
					if (!code || !name) continue;
					const hit = byCode.get(code.toLowerCase());
					if (hit) {
						hit.name = name;
						if (g.description.trim()) hit.description = g.description.trim();
					} else {
						const row = {
							id: nextId(db, "LG"),
							code,
							name,
							description: g.description.trim()
						};
						db.labGroups.push(row);
						byCode.set(code.toLowerCase(), row);
					}
					gCount += 1;
				}
				for (const p of params) {
					const group = byCode.get(p.groupCode.trim().toLowerCase()) ?? db.labGroups.find((g) => g.name.toLowerCase() === p.groupCode.trim().toLowerCase());
					if (!group) continue;
					const name = p.name.trim();
					if (!name) continue;
					const type = p.resultType === "opisni" ? "opisni" : "brojčani";
					const hit = db.labParams.find((x) => x.groupId === group.id && x.name.toLowerCase() === name.toLowerCase());
					if (hit) {
						hit.refRange = p.refRange.trim();
						hit.resultType = type;
						hit.unit = p.unit.trim();
						hit.abbr = p.abbr.trim();
						hit.active = true;
					} else db.labParams.push({
						id: nextId(db, "LP"),
						groupId: group.id,
						name,
						refRange: p.refRange.trim(),
						resultType: type,
						unit: p.unit.trim(),
						active: true,
						abbr: p.abbr.trim()
					});
					pCount += 1;
				}
				audit(db, session, "Uvoz", "laboratorij", "", `${gCount} grupa, ${pCount} parametara`);
			});
			return {
				groups: gCount,
				params: pCount
			};
		},
		admitHospital: (input) => {
			let id = "";
			commit(["hosp.admit"], (db, session) => {
				const msgs = [];
				if (!input.patientId) msgs.push("Pacijent je obavezan.");
				if (!input.departmentId) msgs.push("Odjel je obavezan.");
				if (!input.doctorId) msgs.push("Liječnik je obavezan.");
				if (!input.roomId) msgs.push("Soba je obavezna.");
				if (!input.bedId) msgs.push("Krevet je obavezan.");
				requireText(msgs, input.reason, "Razlog prijema");
				requireText(msgs, input.diagnosisCode, "Dijagnoza");
				const patient = db.patients.find((p) => p.id === input.patientId);
				if (!patient) msgs.push("Pacijent nije pronađen.");
				if (patient?.archived) msgs.push("Pacijent je arhiviran.");
				if (patient && activeHosp(db, patient.id)) msgs.push("Pacijent je već hospitaliziran.");
				const bed = db.beds.find((b) => b.id === input.bedId);
				const room = db.rooms.find((r) => r.id === input.roomId);
				if (!bed || !room || bed.roomId !== room.id) msgs.push("Krevet ne pripada odabranoj sobi.");
				if (room && room.departmentId !== input.departmentId) msgs.push("Soba ne pripada odabranom odjelu.");
				if (bed && bed.status !== "slobodan" && bed.status !== "rezerviran") msgs.push("Krevet nije slobodan.");
				let referralId = "";
				const later = !!input.referralLater && !input.noReferral;
				if (!input.noReferral && !later) {
					if (!input.referralRef?.trim()) msgs.push("Upišite REF uputnice, označite prijem bez uputnice ili da će uputnica biti donesena naknadno.");
				}
				if (msgs.length) throw new ValError(msgs);
				if (!input.noReferral && !later) {
					const ref = claimReferral(db, input.referralRef ?? "", input.patientId, "hospitalizacija");
					referralId = ref.id;
					if (ref.toDoctorId && input.doctorId && ref.toDoctorId !== input.doctorId) throw new ValError(["Uputnica je izdana drugom liječniku."]);
				}
				id = nextId(db, "H");
				const now = (/* @__PURE__ */ new Date()).toISOString();
				db.hospitalizations.unshift({
					id,
					patientId: input.patientId,
					departmentId: input.departmentId,
					klinikaId: input.klinikaId || db.departments.find((d) => d.id === input.departmentId)?.klinikaId || "",
					doctorId: input.doctorId,
					roomId: input.roomId,
					bedId: input.bedId,
					admittedAt: now,
					reason: input.reason.trim(),
					diagnosisCode: input.diagnosisCode,
					diagnosisName: input.diagnosisName,
					note: input.note.trim(),
					status: "aktivna",
					dischargedAt: "",
					dischargeId: "",
					referralId,
					noReferral: !!input.noReferral,
					referralLater: later
				});
				if (bed) bed.status = "zauzet";
				db.diagnoses.push({
					id: nextId(db, "DG"),
					patientId: input.patientId,
					examinationId: "",
					hospitalizationId: id,
					mkbCode: input.diagnosisCode,
					name: input.diagnosisName,
					type: "prijemna",
					at: now,
					doctorId: input.doctorId
				});
				audit(db, session, "Prijem", "hospitalizacija", id, patient ? `${patient.lastName} ${patient.firstName}` : id);
			});
			return id;
		},
		moveBed: (hospitalizationId, roomId, bedId) => {
			commit(["hosp.admit", "hosp.nurse"], (db, session) => {
				const h = db.hospitalizations.find((x) => x.id === hospitalizationId);
				if (!h || h.status !== "aktivna") throw new Error("Aktivna hospitalizacija nije pronađena.");
				const bed = db.beds.find((b) => b.id === bedId);
				const room = db.rooms.find((r) => r.id === roomId);
				if (!bed || !room || bed.roomId !== room.id) throw new Error("Krevet ne pripada sobi.");
				if (room.departmentId !== h.departmentId) throw new Error("Soba nije na odjelu bolesnika. Premještaj odjela nije dopušten ovim obrascem.");
				if (bed.id !== h.bedId && bed.status !== "slobodan" && bed.status !== "rezerviran") throw new Error("Odabrani krevet nije slobodan.");
				const old = db.beds.find((b) => b.id === h.bedId);
				if (old && old.id !== bed.id) old.status = "slobodan";
				bed.status = "zauzet";
				h.roomId = roomId;
				h.bedId = bedId;
				audit(db, session, "Krevet", "hospitalizacija", h.id, `${room.code}/${bed.code}`);
			});
		},
		transferWard: (hospitalizationId, departmentId, klinikaId, roomId, bedId) => {
			commit(["hosp.admit", "hosp.doctor"], (db, session) => {
				const h = db.hospitalizations.find((x) => x.id === hospitalizationId);
				if (!h || h.status !== "aktivna") throw new Error("Aktivna hospitalizacija nije pronađena.");
				const bed = db.beds.find((b) => b.id === bedId);
				const room = db.rooms.find((r) => r.id === roomId);
				if (!bed || !room || bed.roomId !== room.id) throw new Error("Krevet ne pripada sobi.");
				if (room.departmentId !== departmentId) throw new Error("Soba nije na odabranom odjelu.");
				if (bed.id !== h.bedId && bed.status !== "slobodan" && bed.status !== "rezerviran") throw new Error("Odabrani krevet nije slobodan.");
				const old = db.beds.find((b) => b.id === h.bedId);
				if (old && old.id !== bed.id) old.status = "slobodan";
				bed.status = "zauzet";
				h.departmentId = departmentId;
				h.klinikaId = klinikaId || db.departments.find((d) => d.id === departmentId)?.klinikaId || h.klinikaId;
				h.roomId = roomId;
				h.bedId = bedId;
				audit(db, session, "Premještaj", "hospitalizacija", h.id, db.departments.find((d) => d.id === departmentId)?.name ?? departmentId);
			});
		},
		requestConsult: (input) => {
			let id = "";
			commit(["hosp.doctor"], (db, session) => {
				const h = db.hospitalizations.find((x) => x.id === input.hospitalizationId);
				if (!h || h.status !== "aktivna") throw new Error("Aktivna hospitalizacija nije pronađena.");
				if (session.role === "lijecnik" && h.doctorId !== session.employeeId && session.role === "lijecnik") {}
				if (!input.toDoctorId || !input.toClinicId) throw new ValError(["Odaberite ambulantu i liječnika konzilijarnog pregleda."]);
				const clinic = db.clinics.find((c) => c.id === input.toClinicId);
				if (!clinic) throw new Error("Ambulanta nije pronađena.");
				id = nextId(db, "KZ");
				db.consults.unshift({
					id,
					hospitalizationId: h.id,
					patientId: h.patientId,
					departmentId: h.departmentId,
					fromDoctorId: session.employeeId,
					toDoctorId: input.toDoctorId,
					toClinicId: input.toClinicId,
					requestedAt: (/* @__PURE__ */ new Date()).toISOString(),
					status: "zatražen",
					anamnesis: "",
					clinical: "",
					opinion: "",
					recommendation: "",
					therapy: "",
					diagnosisCode: "",
					diagnosisName: "",
					specialty: specialtyGenitive(clinic.name),
					writtenAt: ""
				});
				audit(db, session, "Konzilij", "hospitalizacija", h.id, clinic.name);
			});
			return id;
		},
		saveConsult: (input) => {
			commit(["hosp.doctor"], (db, session) => {
				const c = db.consults.find((x) => x.id === input.id);
				if (!c || c.status === "završen") throw new Error("Zahtjev za konzilijarni pregled nije otvoren.");
				if (session.role === "lijecnik" && c.toDoctorId !== session.employeeId) throw new Error("Konzilijarni pregled piše liječnik kojem je zahtjev upućen.");
				const mine = db.users.find((u) => u.id === session.userId)?.clinicIds ?? [];
				if (session.role !== "administrator" && !mine.includes(input.toClinicId)) throw new Error("Možete pisati samo iz vlastite ambulante.");
				const clinic = db.clinics.find((x) => x.id === input.toClinicId);
				if (!clinic) throw new Error("Ambulanta nije pronađena.");
				const msgs = [];
				if (!input.anamnesis.trim() && !input.clinical.trim()) msgs.push("Unesite anamnezu ili status i klinički pregled.");
				if (msgs.length) throw new ValError(msgs);
				Object.assign(c, {
					toClinicId: input.toClinicId,
					anamnesis: input.anamnesis.trim(),
					clinical: input.clinical.trim(),
					opinion: input.opinion.trim(),
					recommendation: input.recommendation.trim(),
					therapy: input.therapy.trim(),
					diagnosisCode: input.diagnosisCode,
					diagnosisName: input.diagnosisName,
					specialty: specialtyGenitive(clinic.name),
					status: "završen",
					writtenAt: (/* @__PURE__ */ new Date()).toISOString()
				});
				audit(db, session, "Konzilijarni pregled", "hospitalizacija", c.hospitalizationId, `Konzilijarni pregled ${c.specialty}`);
			});
		},
		saveVital: (input) => {
			let id = input.id ?? "";
			commit(["hosp.nurse", "hosp.doctor"], (db, session) => {
				const h = db.hospitalizations.find((x) => x.id === input.hospitalizationId);
				if (!h) throw new Error("Hospitalizacija nije pronađena.");
				const msgs = [];
				if (!input.at) msgs.push("Datum i vrijeme su obavezni.");
				const temp = Number(input.temperature.replace(",", "."));
				if (!Number.isFinite(temp) || temp < 30 || temp > 43) msgs.push("Temperatura mora biti između 30 i 43.");
				if (msgs.length) throw new ValError(msgs);
				if (input.id) {
					const v = db.vitals.find((x) => x.id === input.id);
					if (!v) throw new Error("Unos nije pronađen.");
					const age = Date.now() - new Date(v.at).getTime();
					const own = v.employeeId === session.employeeId;
					if (session.role !== "administrator" && !own && age > 864e5) throw new Error("Unos je zaključan. Moguće je uređivati vlastite unose unutar 24 sata.");
					Object.assign(v, {
						at: new Date(input.at).toISOString(),
						temperature: input.temperature.replace(",", "."),
						systolic: input.systolic.trim(),
						diastolic: input.diastolic.trim(),
						pulse: input.pulse.trim(),
						respiration: input.respiration.trim(),
						spo2: input.spo2.trim(),
						note: input.note.trim()
					});
					id = v.id;
				} else {
					id = nextId(db, "VS");
					db.vitals.push({
						id,
						hospitalizationId: h.id,
						patientId: h.patientId,
						at: new Date(input.at).toISOString(),
						temperature: input.temperature.replace(",", "."),
						systolic: input.systolic.trim(),
						diastolic: input.diastolic.trim(),
						pulse: input.pulse.trim(),
						respiration: input.respiration.trim(),
						spo2: input.spo2.trim(),
						note: input.note.trim(),
						employeeId: session.employeeId
					});
				}
				audit(db, session, input.id ? "Izmjena" : "Vitalni znakovi", "vitalni", id, input.temperature);
			});
			return id;
		},
		deleteVital: (id) => {
			commit(["hosp.nurse", "hosp.doctor"], (db, session) => {
				const v = db.vitals.find((x) => x.id === id);
				if (!v) throw new Error("Unos nije pronađen.");
				const age = Date.now() - new Date(v.at).getTime();
				if (session.role !== "administrator" && (v.employeeId !== session.employeeId || age > 864e5)) throw new Error("Brisanje ovog unosa nije dopušteno.");
				db.vitals = db.vitals.filter((x) => x.id !== id);
				audit(db, session, "Brisanje", "vitalni", id, v.temperature);
			});
		},
		saveTherapy: (input) => {
			let id = input.id ?? "";
			commit(["hosp.doctor", "clinic.exam"], (db, session) => {
				const msgs = [];
				if (!input.patientId) msgs.push("Pacijent je obavezan.");
				requireText(msgs, input.drugName, "Lijek");
				requireText(msgs, input.dose, "Doza");
				requireText(msgs, input.frequency, "Učestalost");
				if (!input.startDate) msgs.push("Datum početka je obavezan.");
				if (msgs.length) throw new ValError(msgs);
				if (input.id) {
					const t = db.therapies.find((x) => x.id === input.id);
					if (!t) throw new Error("Terapija nije pronađena.");
					Object.assign(t, {
						atcCode: input.atcCode,
						drugName: input.drugName.trim(),
						dose: input.dose.trim(),
						route: input.route.trim() || "per os",
						frequency: input.frequency.trim(),
						times: input.times.trim(),
						startDate: input.startDate,
						endDate: input.endDate,
						note: input.note.trim(),
						hospitalizationId: input.hospitalizationId,
						examinationId: input.examinationId
					});
					id = t.id;
				} else {
					id = nextId(db, "TH");
					db.therapies.unshift({
						id,
						patientId: input.patientId,
						hospitalizationId: input.hospitalizationId,
						examinationId: input.examinationId,
						atcCode: input.atcCode,
						drugName: input.drugName.trim(),
						dose: input.dose.trim(),
						route: input.route.trim() || "per os",
						frequency: input.frequency.trim(),
						times: input.times.trim(),
						startDate: input.startDate,
						endDate: input.endDate,
						doctorId: input.doctorId || session.employeeId,
						status: "aktivna",
						note: input.note.trim()
					});
				}
				audit(db, session, input.id ? "Izmjena" : "Terapija", "terapija", id, input.drugName.trim());
			});
			return id;
		},
		setTherapyStatus: (id, status) => {
			commit(["hosp.doctor", "clinic.exam"], (db, session) => {
				const t = db.therapies.find((x) => x.id === id);
				if (!t) throw new Error("Terapija nije pronađena.");
				t.status = status;
				if (status !== "aktivna" && !t.endDate) t.endDate = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
				audit(db, session, "Status", "terapija", id, status);
			});
		},
		administerTherapy: (input) => {
			let id = "";
			commit(["hosp.nurse"], (db, session) => {
				const t = db.therapies.find((x) => x.id === input.therapyId);
				if (!t) throw new Error("Terapija nije pronađena.");
				if (t.status !== "aktivna") throw new Error("Terapija nije aktivna.");
				id = nextId(db, "TA");
				db.therapyAdmins.unshift({
					id,
					therapyId: t.id,
					patientId: t.patientId,
					at: input.at ? new Date(input.at).toISOString() : (/* @__PURE__ */ new Date()).toISOString(),
					employeeId: session.employeeId,
					note: input.note.trim(),
					given: input.given
				});
				audit(db, session, "Primjena", "terapija", t.id, input.given ? "Dano" : "Nije dano");
			});
			return id;
		},
		saveDaily: (input) => {
			let id = input.id ?? "";
			commit(["hosp.doctor"], (db, session) => {
				const h = db.hospitalizations.find((x) => x.id === input.hospitalizationId);
				if (!h) throw new Error("Hospitalizacija nije pronađena.");
				const msgs = [];
				if (!input.date) msgs.push("Datum je obavezan.");
				if (!input.subjective.trim() && !input.objective.trim() && !input.course.trim()) msgs.push("Unesite barem subjektivni ili objektivni nalaz.");
				if (msgs.length) throw new ValError(msgs);
				if (input.id) {
					const d = db.dailyReports.find((x) => x.id === input.id);
					if (!d) throw new Error("Izvješće nije pronađeno.");
					Object.assign(d, {
						date: input.date,
						subjective: input.subjective.trim(),
						objective: input.objective.trim(),
						course: input.course.trim(),
						plan: input.plan.trim(),
						note: input.note.trim()
					});
					id = d.id;
				} else {
					id = nextId(db, "DR");
					db.dailyReports.unshift({
						id,
						hospitalizationId: h.id,
						patientId: h.patientId,
						date: input.date,
						subjective: input.subjective.trim(),
						objective: input.objective.trim(),
						course: input.course.trim(),
						plan: input.plan.trim(),
						note: input.note.trim(),
						doctorId: session.employeeId
					});
				}
				audit(db, session, "Dnevno izvješće", "izvješće", id, input.date);
			});
			return id;
		},
		saveDischarge: (input) => {
			let id = input.id ?? "";
			commit(["hosp.doctor"], (db, session) => {
				const h = db.hospitalizations.find((x) => x.id === input.hospitalizationId);
				if (!h) throw new Error("Hospitalizacija nije pronađena.");
				const msgs = [];
				requireText(msgs, input.reason, "Razlog prijema");
				requireText(msgs, input.course, "Tijek hospitalizacije");
				requireText(msgs, input.condition, "Stanje pri otpustu");
				requireText(msgs, input.recommendations, "Preporuke");
				if (msgs.length) throw new ValError(msgs);
				const now = (/* @__PURE__ */ new Date()).toISOString();
				if (input.id) {
					const d = db.discharges.find((x) => x.id === input.id);
					if (!d) throw new Error("Otpusno pismo nije pronađeno.");
					if (d.confirmed) throw new Error("Potvrđeno otpusno pismo je zaključano.");
					Object.assign(d, {
						reason: input.reason.trim(),
						anamnesis: input.anamnesis.trim(),
						admissionFinding: input.admissionFinding.trim(),
						course: input.course.trim(),
						diagnostics: input.diagnostics.trim(),
						labSummary: input.labSummary.trim(),
						diagnosesText: input.diagnosesText.trim(),
						therapyText: input.therapyText.trim(),
						condition: input.condition.trim(),
						recommendations: input.recommendations.trim()
					});
					id = d.id;
				} else {
					id = nextId(db, "DC");
					db.discharges.unshift({
						id,
						hospitalizationId: h.id,
						patientId: h.patientId,
						reason: input.reason.trim(),
						anamnesis: input.anamnesis.trim(),
						admissionFinding: input.admissionFinding.trim(),
						course: input.course.trim(),
						diagnostics: input.diagnostics.trim(),
						labSummary: input.labSummary.trim(),
						diagnosesText: input.diagnosesText.trim(),
						therapyText: input.therapyText.trim(),
						condition: input.condition.trim(),
						recommendations: input.recommendations.trim(),
						confirmed: false,
						at: now,
						doctorId: session.employeeId
					});
					h.dischargeId = id;
				}
				audit(db, session, "Otpusno pismo", "otpust", id, h.id);
			});
			return id;
		},
		confirmDischarge: (hospitalizationId) => {
			commit(["hosp.doctor"], (db, session) => {
				const h = db.hospitalizations.find((x) => x.id === hospitalizationId);
				if (!h || h.status !== "aktivna") throw new Error("Aktivna hospitalizacija nije pronađena.");
				if (!h.referralId) throw new Error("Otpust nije moguć dok se ne upiše REF uputnice za ovu hospitalizaciju.");
				const d = db.discharges.find((x) => x.hospitalizationId === h.id);
				if (!d) throw new Error("Prvo spremite otpusno pismo.");
				d.confirmed = true;
				h.status = "otpušten";
				h.dischargedAt = (/* @__PURE__ */ new Date()).toISOString();
				h.dischargeId = d.id;
				const bed = db.beds.find((b) => b.id === h.bedId);
				if (bed) bed.status = "slobodan";
				for (const t of db.therapies) if (t.hospitalizationId === h.id && t.status === "aktivna") {
					t.status = "završena";
					if (!t.endDate) t.endDate = h.dischargedAt.slice(0, 10);
				}
				const dx = db.diagnoses.find((x) => x.hospitalizationId === h.id && x.type === "prijemna");
				if (dx && !db.diagnoses.some((x) => x.hospitalizationId === h.id && x.type === "otpusna")) db.diagnoses.push({
					...dx,
					id: nextId(db, "DG"),
					type: "otpusna",
					at: h.dischargedAt,
					doctorId: session.employeeId
				});
				audit(db, session, "Otpust", "hospitalizacija", h.id, "Krevet oslobođen, dokumentacija ostaje u kartonu.");
			});
		},
		linkHospitalReferral: (hospitalizationId, refNo) => {
			commit([
				"hosp.admit",
				"hosp.doctor",
				"clinic.work",
				"patient.write"
			], (db, session) => {
				const h = db.hospitalizations.find((x) => x.id === hospitalizationId);
				if (!h) throw new Error("Hospitalizacija nije pronađena.");
				if (h.status !== "aktivna") throw new Error("Uputnica se veže samo na aktivnu hospitalizaciju.");
				const ref = claimReferral(db, refNo, h.patientId, "hospitalizacija");
				h.referralId = ref.id;
				h.referralLater = false;
				h.noReferral = false;
				audit(db, session, "Uputnica", "hospitalizacija", h.id, ref.refNo || ref.id);
			});
		},
		linkVisitReferral: (visitId, refNo) => {
			commit(["clinic.work", "patient.write"], (db, session) => {
				const v = db.visits.find((x) => x.id === visitId);
				if (!v) throw new Error("Posjet nije pronađen.");
				if (v.noReferral && !v.referralLater) throw new Error("Posjet je označen kao dolazak bez uputnice.");
				if (v.referralId && !v.referralLater) throw new Error("Uputnica je već upisana za ovaj pregled.");
				const ref = claimReferral(db, refNo, v.patientId, "ambulanta", v.referralId || "");
				v.referralId = ref.id;
				v.referralLater = false;
				v.noReferral = false;
				audit(db, session, "Uputnica", "posjet", v.id, ref.refNo || ref.id);
			});
		},
		saveTemplate: (input) => {
			let id = input.id ?? "";
			commit(["templates"], (db, session) => {
				const msgs = [];
				requireText(msgs, input.name, "Naziv predloška");
				requireText(msgs, input.body, "Sadržaj predloška");
				if (msgs.length) throw new ValError(msgs);
				if (input.id) {
					const t = db.templates.find((x) => x.id === input.id);
					if (!t) throw new Error("Predložak nije pronađen.");
					if (t.ownerId !== session.employeeId && session.role !== "administrator") throw new Error("Možete uređivati samo vlastite predloške.");
					Object.assign(t, {
						name: input.name.trim(),
						category: input.category.trim() || "Općenito",
						body: input.body,
						shared: input.shared
					});
					id = t.id;
				} else {
					id = nextId(db, "TP");
					db.templates.unshift({
						id,
						name: input.name.trim(),
						category: input.category.trim() || "Općenito",
						body: input.body,
						ownerId: session.employeeId,
						shared: input.shared
					});
				}
				audit(db, session, input.id ? "Izmjena" : "Predložak", "predložak", id, input.name.trim());
			});
			return id;
		},
		deleteTemplate: (id) => {
			commit(["templates"], (db, session) => {
				const t = db.templates.find((x) => x.id === id);
				if (!t) throw new Error("Predložak nije pronađen.");
				if (t.ownerId !== session.employeeId && session.role !== "administrator") throw new Error("Možete brisati samo vlastite predloške.");
				db.templates = db.templates.filter((x) => x.id !== id);
				audit(db, session, "Brisanje", "predložak", id, t.name);
			});
		},
		exportBackup: () => {
			let json = "";
			commit(["admin.backup"], (db, session) => {
				audit(db, session, "Sigurnosna kopija", "sustav", "backup", "Izvoz baze.");
				json = JSON.stringify(db);
			});
			return json;
		},
		restoreBackup: (raw) => {
			const session = get().session;
			if (!session || !canAny(session.role, ["admin.backup"])) throw new Error("Nemate ovlasti za ovu radnju.");
			let parsed = raw;
			if (typeof raw === "string") try {
				parsed = JSON.parse(raw);
			} catch {
				throw new ValError(["Datoteka nije valjani JSON."]);
			}
			if (!isDb(parsed)) throw new ValError(["Datoteka nije valjana sigurnosna kopija CIBIS."]);
			const db = structuredClone(parsed);
			if (!db.users.some((u) => u.id === session.userId && u.active)) throw new Error("Kopija ne sadrži vaš aktivni račun. Vraćanje je odbijeno da ne ostanete zaključani.");
			audit(db, session, "Vraćanje", "sustav", "restore", "Vraćena sigurnosna kopija.");
			set({ db });
		},
		resetDemo: () => {
			const session = get().session;
			if (!session || !canAny(session.role, ["admin.settings"])) throw new Error("Nemate ovlasti za ovu radnju.");
			const db = buildSeed();
			const still = db.users.find((u) => u.username === session.username);
			audit(db, session, "Reset", "sustav", "demo", "Vraćeni početni podaci.");
			if (still) set({
				db,
				session: sessionOf(db, still.id)
			});
			else set({
				db,
				session: null
			});
		}
	};
}, {
	name: "bis98-db",
	version: 1,
	partialize: (s) => ({ db: s.db }),
	merge: (persisted, current) => {
		const p = persisted;
		const db = p && isDb(p.db) ? normalizeDb(p.db) : current.db;
		return {
			...current,
			db
		};
	}
}));
function useDb() {
	return useBis((s) => s.db);
}
function useSession() {
	return useBis((s) => s.session);
}
function cell(row, keys) {
	for (const key of Object.keys(row)) {
		const norm = key.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/[^a-z0-9]/g, "");
		if (keys.includes(norm)) return String(row[key] ?? "").trim();
	}
	return "";
}
function asDate(value) {
	const text = value.trim();
	if (!text) return "";
	if (/^\d{4}-\d{2}-\d{2}/.test(text)) return text.slice(0, 10);
	const m = text.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})/);
	if (m) return `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
	const n = Number(text);
	if (Number.isFinite(n) && n > 2e4 && n < 8e4) {
		const utc = new Date(Date.UTC(1899, 11, 30) + n * 864e5);
		const p = (x) => String(x).padStart(2, "0");
		return `${utc.getUTCFullYear()}-${p(utc.getUTCMonth() + 1)}-${p(utc.getUTCDate())}`;
	}
	return "";
}
function asSex(value, jmbg) {
	const v = value.toLowerCase();
	if (v.startsWith("ž") || v.startsWith("z") || v === "f") return "Ž";
	if (v.startsWith("m")) return "M";
	return sexFromJmbg(jmbg) || "N";
}
async function importPatientsFile() {
	const input = document.createElement("input");
	input.type = "file";
	input.accept = ".xlsx,.xls";
	const file = await new Promise((resolve) => {
		input.onchange = () => resolve(input.files?.[0] ?? null);
		input.click();
	});
	if (!file) return;
	const XLSX = await import("../_libs/xlsx.mjs").then((n) => n.t);
	const book = XLSX.read(await file.arrayBuffer(), { type: "array" });
	const sheet = book.Sheets[book.SheetNames[0] ?? ""];
	if (!sheet) throw new Error("Datoteka nema list.");
	const parsed = XLSX.utils.sheet_to_json(sheet, { defval: "" }).map((row) => {
		const firstName = cell(row, ["ime", "firstname"]);
		const lastName = cell(row, ["prezime", "lastname"]);
		const birthDate = asDate(cell(row, [
			"datumrodjenja",
			"rodenje",
			"birthdate",
			"datum"
		]));
		let jmbg = cell(row, ["jmbg"]).replace(/\D/g, "");
		const sex = asSex(cell(row, ["spol", "sex"]), jmbg);
		if (!jmbg && birthDate && sex !== "N") try {
			jmbg = makeJmbg(birthDate, sex === "Ž", "41", 30);
		} catch {
			jmbg = "";
		}
		if (jmbg && !jmbgOk(jmbg)) jmbg = "";
		return {
			firstName,
			lastName,
			jmbg,
			birthDate,
			sex,
			birthPlace: cell(row, ["mjestorodenja", "rodjen"]),
			street: cell(row, [
				"ulica",
				"adresa",
				"street"
			]),
			houseNo: cell(row, ["kucnibroj", "broj"]),
			city: cell(row, [
				"grad",
				"mjesto",
				"city"
			]),
			postal: cell(row, [
				"posta",
				"postanskibroj",
				"postal"
			]),
			phone: cell(row, [
				"telefon",
				"mobitel",
				"phone"
			]),
			email: cell(row, ["email", "eposta"]),
			guardianFirst: "",
			guardianLast: "",
			guardianPhone: "",
			guardianRelation: "",
			insurance: cell(row, ["osiguranje", "zzo"]),
			insuranceNo: cell(row, ["brojosiguranika", "brojosiguranja"]),
			notes: cell(row, ["napomena", "napomene"])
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
	const file = await new Promise((resolve) => {
		input.onchange = () => resolve(input.files?.[0] ?? null);
		input.click();
	});
	if (!file) return null;
	return (await import("../_libs/xlsx.mjs").then((n) => n.t)).read(await file.arrayBuffer(), { type: "array" });
}
async function importLabCatalogFile() {
	const book = await pickBook();
	if (!book) return "";
	const XLSX = await import("../_libs/xlsx.mjs").then((n) => n.t);
	const groups = [];
	const params = [];
	for (const name of book.SheetNames) {
		const sheet = book.Sheets[name];
		if (!sheet) continue;
		const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });
		const low = name.toLowerCase();
		for (const row of rows) {
			const code = cell(row, [
				"oznaka",
				"kod",
				"code",
				"sifra"
			]);
			const groupCode = cell(row, [
				"grupa",
				"oznakagrupe",
				"kodgrupe",
				"group"
			]);
			const title = cell(row, [
				"naziv",
				"parametar",
				"name"
			]);
			const abbr = cell(row, [
				"kratica",
				"skracenica",
				"abbr",
				"oznakaparametra"
			]);
			const refRange = cell(row, [
				"referentno",
				"referentniinterval",
				"raspon",
				"ref"
			]);
			const unit = cell(row, [
				"jedinica",
				"unit",
				"mjerna"
			]);
			const tip = cell(row, [
				"tip",
				"tiprezultata",
				"resulttype"
			]).toLowerCase();
			const description = cell(row, ["opis", "description"]);
			if ((low.includes("param") || !!refRange || !!unit || !!abbr || !!groupCode) && (title || abbr)) params.push({
				groupCode: groupCode || code,
				name: title || abbr,
				abbr,
				refRange,
				resultType: tip.startsWith("opis") ? "opisni" : "brojčani",
				unit
			});
			else if (code && title) groups.push({
				code,
				name: title,
				description
			});
		}
	}
	if (!groups.length && !params.length) throw new Error("U datoteci nema grupa ni parametara. Stupci: oznaka, naziv, opis, grupa, kratica, referentno, jedinica, tip.");
	const result = useBis.getState().importLabCatalog(groups, params);
	return `Uvezeno grupa: ${result.groups}, parametara: ${result.params}.`;
}
async function importMkbFile() {
	const book = await pickBook();
	if (!book) return 0;
	const XLSX = await import("../_libs/xlsx.mjs").then((n) => n.t);
	const rows = [];
	for (const name of book.SheetNames) {
		const sheet = book.Sheets[name];
		if (!sheet) continue;
		for (const row of XLSX.utils.sheet_to_json(sheet, { defval: "" })) {
			const code = cell(row, [
				"sifra",
				"mkb",
				"kod",
				"code",
				"oznaka"
			]);
			const title = cell(row, [
				"naziv",
				"dijagnoza",
				"name"
			]);
			const category = cell(row, [
				"kategorija",
				"skupina",
				"category"
			]) || "Ostalo";
			if (code && title) rows.push({
				code,
				name: title,
				category
			});
		}
	}
	if (!rows.length) throw new Error("U datoteci nema MKB šifri. Stupci: šifra, naziv, kategorija.");
	return useBis.getState().importMkb(rows);
}
async function importAtcFile() {
	const book = await pickBook();
	if (!book) return 0;
	const XLSX = await import("../_libs/xlsx.mjs").then((n) => n.t);
	const rows = [];
	for (const name of book.SheetNames) {
		const sheet = book.Sheets[name];
		if (!sheet) continue;
		for (const row of XLSX.utils.sheet_to_json(sheet, { defval: "" })) {
			const code = cell(row, [
				"atc",
				"sifra",
				"kod",
				"code",
				"oznaka"
			]);
			const title = cell(row, [
				"naziv",
				"lijek",
				"name"
			]);
			const group = cell(row, [
				"skupina",
				"grupa",
				"group"
			]) || "Ostalo";
			const form = cell(row, ["oblik", "form"]);
			if (code && title) rows.push({
				code,
				name: title,
				group,
				form
			});
		}
	}
	if (!rows.length) throw new Error("U datoteci nema ATC šifri. Stupci: šifra, naziv, skupina, oblik.");
	return useBis.getState().importAtc(rows);
}
var FORM_META = {
	frmChangePassword: {
		title: "Promjena lozinke",
		w: 420,
		h: 280,
		modal: true,
		module: "Datoteka"
	},
	frmUserManagement: {
		title: "Korisnički računi",
		w: 860,
		h: 560,
		perm: "admin.users",
		module: "Administracija"
	},
	frmAdminMain: {
		title: "Administracija",
		w: 720,
		h: 520,
		perm: "admin.org",
		module: "Administracija"
	},
	frmDepartmentManagement: {
		title: "Odjeli",
		w: 760,
		h: 500,
		perm: "admin.org",
		module: "Administracija"
	},
	frmKlinikaManagement: {
		title: "Klinike",
		w: 760,
		h: 500,
		perm: "admin.org",
		module: "Administracija"
	},
	frmClinicManagement: {
		title: "Ambulante",
		w: 800,
		h: 520,
		perm: "admin.org",
		module: "Administracija"
	},
	frmEmployeeManagement: {
		title: "Zaposlenici",
		w: 860,
		h: 540,
		perm: "admin.org",
		module: "Administracija"
	},
	frmLaboratoryGroupManagement: {
		title: "Laboratorijske grupe",
		w: 760,
		h: 500,
		perm: "codes.read",
		module: "Šifrarnici"
	},
	frmLaboratoryParameterManagement: {
		title: "Laboratorijski parametri",
		w: 860,
		h: 540,
		perm: "codes.read",
		module: "Šifrarnici"
	},
	frmMKBManagement: {
		title: "Šifrarnik MKB-10",
		w: 860,
		h: 560,
		perm: "codes.read",
		module: "Šifrarnici"
	},
	frmATCManagement: {
		title: "Šifrarnik ATC",
		w: 860,
		h: 540,
		perm: "codes.read",
		module: "Šifrarnici"
	},
	frmRoomManagement: {
		title: "Sobe",
		w: 780,
		h: 520,
		perm: "admin.org",
		module: "Administracija"
	},
	frmBedManagement: {
		title: "Kreveti",
		w: 820,
		h: 540,
		perm: "admin.org",
		module: "Administracija"
	},
	frmSystemSettings: {
		title: "Postavke sustava",
		w: 560,
		h: 460,
		perm: "admin.settings",
		module: "Administracija"
	},
	frmAuditLog: {
		title: "Evidencija aktivnosti",
		w: 860,
		h: 520,
		perm: "admin.audit",
		module: "Administracija"
	},
	frmPatientSearch: {
		title: "Pretraživanje pacijenata",
		w: 900,
		h: 560,
		perm: "patient.read",
		module: "Pacijenti"
	},
	frmPatientRegistration: {
		title: "Novi pacijent",
		w: 760,
		h: 560,
		perm: "patient.write",
		module: "Pacijenti"
	},
	frmPatientEdit: {
		title: "Uređivanje pacijenta",
		w: 760,
		h: 560,
		perm: "patient.write",
		module: "Pacijenti"
	},
	frmPatientCard: {
		title: "Karton pacijenta",
		w: 980,
		h: 640,
		perm: "patient.read",
		module: "Pacijenti"
	},
	frmPatientHistory: {
		title: "Povijest pregleda",
		w: 820,
		h: 520,
		perm: "patient.read",
		module: "Pacijenti"
	},
	frmPatientVisits: {
		title: "Posjeti pacijenta",
		w: 820,
		h: 500,
		perm: "patient.read",
		module: "Pacijenti"
	},
	frmPatientDocuments: {
		title: "Dokumentacija pacijenta",
		w: 820,
		h: 540,
		perm: "patient.read",
		module: "Pacijenti"
	},
	frmPatientReferral: {
		title: "Uputnice pacijenta",
		w: 820,
		h: 500,
		perm: "patient.read",
		module: "Pacijenti"
	},
	frmClinicMain: {
		title: "Ambulante — pregled",
		w: 860,
		h: 520,
		perm: "clinic.work",
		module: "Ambulante"
	},
	frmWaitingRoom: {
		title: "Čekaonica",
		w: 940,
		h: 560,
		perm: "clinic.work",
		module: "Ambulante"
	},
	frmPatientAdmission: {
		title: "Prijem u ambulantu",
		w: 640,
		h: 460,
		perm: "clinic.work",
		module: "Ambulante"
	},
	frmAppointmentList: {
		title: "Dnevni raspored",
		w: 900,
		h: 560,
		perm: "clinic.work",
		module: "Ambulante"
	},
	frmDoctorWorkspace: {
		title: "Radno mjesto liječnika",
		w: 900,
		h: 560,
		perm: "clinic.work",
		module: "Ambulante"
	},
	frmMedicalExamination: {
		title: "Liječnički pregled",
		w: 940,
		h: 680,
		perm: "clinic.exam",
		module: "Ambulante"
	},
	frmMedicalReport: {
		title: "Liječnički nalaz",
		w: 780,
		h: 560,
		perm: "patient.read",
		module: "Dokumentacija"
	},
	frmDiagnosisSelection: {
		title: "Odabir dijagnoze",
		w: 640,
		h: 480,
		perm: "codes.read",
		modal: true,
		module: "Dokumentacija"
	},
	frmReportTemplates: {
		title: "Predlošci nalaza",
		w: 820,
		h: 520,
		perm: "templates",
		module: "Dokumentacija"
	},
	frmReferralManagement: {
		title: "Upravljanje uputnicama",
		w: 900,
		h: 540,
		perm: "patient.read",
		module: "Dokumentacija"
	},
	frmReferralList: {
		title: "Popis uputnica",
		w: 900,
		h: 520,
		perm: "patient.read",
		module: "Dokumentacija"
	},
	frmReferralCreate: {
		title: "Nova uputnica",
		w: 700,
		h: 520,
		perm: "clinic.exam",
		module: "Dokumentacija"
	},
	frmReferralDetails: {
		title: "Uputnica",
		w: 700,
		h: 480,
		perm: "patient.read",
		module: "Dokumentacija"
	},
	frmReferralPrint: {
		title: "Ispis uputnice",
		w: 720,
		h: 560,
		perm: "patient.read",
		module: "Dokumentacija"
	},
	frmHospitalizationMain: {
		title: "Hospitalizacija",
		w: 1020,
		h: 640,
		perm: "hosp.read",
		module: "Hospitalizacija"
	},
	frmHospitalAdmission: {
		title: "Prijem na odjel",
		w: 700,
		h: 540,
		perm: "hosp.admit",
		module: "Hospitalizacija"
	},
	frmHospitalizedPatients: {
		title: "Trenutačno hospitalizirani",
		w: 940,
		h: 520,
		perm: "hosp.read",
		module: "Hospitalizacija"
	},
	frmWardOverview: {
		title: "Raspored kreveta",
		w: 860,
		h: 520,
		perm: "hosp.read",
		module: "Hospitalizacija"
	},
	frmRoomOverview: {
		title: "Pregled soba",
		w: 760,
		h: 480,
		perm: "hosp.read",
		module: "Hospitalizacija"
	},
	frmBedAssignment: {
		title: "Raspored u krevet",
		w: 640,
		h: 420,
		perm: "hosp.read",
		module: "Hospitalizacija"
	},
	frmTemperatureChart: {
		title: "Temperaturna lista",
		w: 940,
		h: 580,
		perm: "hosp.read",
		module: "Hospitalizacija"
	},
	frmVitalSignsEntry: {
		title: "Unos vitalnih znakova",
		w: 640,
		h: 460,
		perm: "hosp.read",
		module: "Hospitalizacija"
	},
	frmTherapyManagement: {
		title: "Terapije",
		w: 940,
		h: 560,
		perm: "hosp.read",
		module: "Hospitalizacija"
	},
	frmTherapyAdministration: {
		title: "Primjena terapije",
		w: 860,
		h: 520,
		perm: "hosp.read",
		module: "Hospitalizacija"
	},
	frmDailyReport: {
		title: "Dnevno izvješće",
		w: 740,
		h: 560,
		perm: "hosp.read",
		module: "Hospitalizacija"
	},
	frmConsult: {
		title: "Konzilijarni pregledi",
		w: 860,
		h: 620,
		perm: "hosp.read",
		module: "Hospitalizacija"
	},
	frmDischargeSummary: {
		title: "Otpusno pismo",
		w: 860,
		h: 640,
		perm: "hosp.read",
		module: "Hospitalizacija"
	},
	frmPatientDischarge: {
		title: "Otpust pacijenta",
		w: 640,
		h: 420,
		perm: "hosp.read",
		module: "Hospitalizacija"
	},
	frmLaboratoryMain: {
		title: "Laboratorij",
		w: 980,
		h: 580,
		perm: "lab.view",
		module: "Laboratorij"
	},
	frmLaboratoryRequests: {
		title: "Laboratorijski zahtjevi",
		w: 940,
		h: 540,
		perm: "lab.view",
		module: "Laboratorij"
	},
	frmLaboratoryRequestDetails: {
		title: "Laboratorijski zahtjev",
		w: 820,
		h: 580,
		perm: "lab.view",
		module: "Laboratorij"
	},
	frmLaboratoryProcessing: {
		title: "Obrada nalaza",
		w: 980,
		h: 640,
		perm: "lab.view",
		module: "Laboratorij"
	},
	frmLaboratoryResults: {
		title: "Rezultati nalaza",
		w: 820,
		h: 520,
		perm: "lab.view",
		module: "Laboratorij"
	},
	frmLaboratoryHistory: {
		title: "Laboratorijska povijest",
		w: 860,
		h: 520,
		perm: "lab.view",
		module: "Laboratorij"
	},
	frmLaboratoryPrint: {
		title: "Ispis laboratorijskog nalaza",
		w: 740,
		h: 580,
		perm: "lab.view",
		module: "Laboratorij"
	},
	frmSearchDialog: {
		title: "Pretraživanje",
		w: 640,
		h: 460,
		modal: true,
		module: "Sustav"
	},
	frmSelectPatient: {
		title: "Odabir pacijenta",
		w: 680,
		h: 460,
		perm: "patient.read",
		modal: true,
		module: "Pacijenti"
	},
	frmSelectDoctor: {
		title: "Odabir liječnika",
		w: 560,
		h: 420,
		modal: true,
		module: "Sustav"
	},
	frmSelectDepartment: {
		title: "Odabir odjela",
		w: 520,
		h: 400,
		modal: true,
		module: "Sustav"
	},
	frmSelectClinic: {
		title: "Odabir ambulante",
		w: 560,
		h: 400,
		modal: true,
		module: "Sustav"
	},
	frmSelectKlinika: {
		title: "Odabir klinike",
		w: 560,
		h: 400,
		modal: true,
		module: "Sustav"
	},
	frmSelectDiagnosis: {
		title: "Odabir dijagnoze",
		w: 640,
		h: 460,
		perm: "codes.read",
		modal: true,
		module: "Šifrarnici"
	},
	frmSelectMedication: {
		title: "Odabir lijeka",
		w: 640,
		h: 460,
		perm: "codes.read",
		modal: true,
		module: "Šifrarnici"
	},
	frmSelectLaboratoryGroup: {
		title: "Odabir laboratorijske grupe",
		w: 520,
		h: 400,
		perm: "codes.read",
		modal: true,
		module: "Laboratorij"
	},
	frmSelectRoom: {
		title: "Odabir sobe",
		w: 520,
		h: 400,
		modal: true,
		module: "Hospitalizacija"
	},
	frmSelectBed: {
		title: "Odabir kreveta",
		w: 560,
		h: 420,
		modal: true,
		module: "Hospitalizacija"
	},
	frmPrintPreview: {
		title: "Pregled ispisa",
		w: 760,
		h: 640,
		module: "Sustav"
	},
	frmConfirmation: {
		title: "Potvrda",
		w: 420,
		h: 220,
		modal: true,
		module: "Sustav"
	},
	frmError: {
		title: "Pogreška",
		w: 440,
		h: 220,
		modal: true,
		module: "Sustav"
	},
	frmAbout: {
		title: "O aplikaciji",
		w: 480,
		h: 380,
		module: "Pomoć"
	},
	frmBackup: {
		title: "Sigurnosna kopija",
		w: 520,
		h: 360,
		perm: "admin.backup",
		module: "Datoteka"
	},
	frmRestore: {
		title: "Vraćanje sigurnosne kopije",
		w: 520,
		h: 360,
		perm: "admin.backup",
		module: "Datoteka"
	},
	frmHelp: {
		title: "Korisničke upute",
		w: 640,
		h: 520,
		module: "Pomoć"
	},
	frmReportAmbulatory: {
		title: "Ambulantna izvješća",
		w: 860,
		h: 540,
		perm: "reports",
		module: "Izvješća"
	},
	frmReportHospital: {
		title: "Izvješće hospitalizacija",
		w: 860,
		h: 540,
		perm: "reports",
		module: "Izvješća"
	},
	frmReportLab: {
		title: "Laboratorijska izvješća",
		w: 860,
		h: 520,
		perm: "reports",
		module: "Izvješća"
	},
	frmReportEmployees: {
		title: "Evidencija zaposlenika",
		w: 760,
		h: 480,
		perm: "reports",
		module: "Izvješća"
	},
	frmReportPatients: {
		title: "Statistika pacijenata",
		w: 760,
		h: 480,
		perm: "reports",
		module: "Izvješća"
	}
};
var dirty = /* @__PURE__ */ new Map();
function setDirty(id, fn) {
	if (fn) dirty.set(id, fn);
	else dirty.delete(id);
}
var seq = 1;
function allowed(type) {
	const perm = FORM_META[type].perm;
	if (!perm) return true;
	const session = useBis.getState().session;
	if (!session) return false;
	return can(session.role, perm);
}
var ONE = /* @__PURE__ */ new Set([
	"frmPatientAdmission",
	"frmPatientRegistration",
	"frmPatientEdit",
	"frmReferralCreate",
	"frmLaboratoryRequestDetails",
	"frmHospitalAdmission",
	"frmPrintPreview",
	"frmDischargeSummary",
	"frmPatientDischarge",
	"frmLaboratoryProcessing",
	"frmLaboratoryResults",
	"frmAppointmentList"
]);
function sig(type, params) {
	const entries = Object.entries(params).sort(([a], [b]) => a.localeCompare(b));
	return type + ":" + JSON.stringify(entries);
}
var useWm = create((set, get) => ({
	windows: [],
	modals: [],
	activeId: null,
	zTop: 1,
	deskW: 1100,
	deskH: 700,
	status: "Spremno",
	printDoc: null,
	setDesk: (deskW, deskH) => set({
		deskW,
		deskH
	}),
	setStatus: (status) => set({ status }),
	setPrint: (printDoc) => set({ printDoc }),
	open: (type, params = {}, title) => {
		if (!allowed(type)) {
			get().openModal("frmError", {
				title: "Pristup odbijen",
				message: `Nemate ovlasti za otvaranje obrasca „${FORM_META[type].title}”.`
			});
			return;
		}
		const meta = FORM_META[type];
		if (meta.modal) {
			get().openModal(type, params, title);
			return;
		}
		const key = sig(type, params);
		const existing = get().windows.find((w) => sig(w.type, w.params) === key);
		if (existing) {
			get().focus(existing.id);
			set((s) => ({ windows: s.windows.map((w) => w.id === existing.id ? {
				...w,
				minimized: false
			} : w) }));
			return;
		}
		const narrow = typeof window !== "undefined" && window.innerWidth < 860;
		const s = get();
		let windows = s.windows;
		if (ONE.has(type)) windows = windows.filter((w) => {
			if (w.type !== type) return true;
			if (dirty.get(w.id)?.()) return true;
			dirty.delete(w.id);
			return false;
		});
		const z = s.zTop + 1;
		const n = windows.length;
		const w = Math.min(meta.w, Math.max(300, s.deskW - 16));
		const h = Math.min(meta.h, Math.max(200, s.deskH - 16));
		const win = {
			id: "w" + seq++,
			type,
			title: title || meta.title,
			params,
			x: narrow ? 0 : 8 + n % 7 * 24,
			y: narrow ? 0 : 8 + n % 7 * 24,
			w,
			h,
			z,
			minimized: false,
			maximized: narrow || w < meta.w - 40
		};
		set({
			windows: [...windows, win],
			activeId: win.id,
			zTop: z,
			status: meta.module
		});
	},
	openModal: (type, params = {}, title) => {
		if (!allowed(type) && type !== "frmError") return get().openModal("frmError", {
			title: "Pristup odbijen",
			message: `Nemate ovlasti za otvaranje obrasca „${FORM_META[type].title}”.`
		});
		return new Promise((resolve) => {
			const modal = {
				id: "m" + seq++,
				type,
				title: title || params.title || FORM_META[type].title,
				params,
				resolve
			};
			set((s) => ({ modals: [...s.modals, modal] }));
		});
	},
	closeModal: (id, result) => {
		const m = get().modals.find((x) => x.id === id);
		if (!m) return;
		m.resolve(result);
		set((s) => ({ modals: s.modals.filter((x) => x.id !== id) }));
	},
	close: async (id) => {
		if (dirty.get(id)?.()) {
			if (await get().openModal("frmConfirmation", {
				title: "Nespremljene promjene",
				message: "Postoje nespremljene promjene. Zatvoriti obrazac bez spremanja?",
				mode: "yesno"
			}) !== "yes") return;
		}
		dirty.delete(id);
		set((s) => {
			const windows = s.windows.filter((w) => w.id !== id);
			const top = [...windows].sort((a, b) => b.z - a.z)[0];
			return {
				windows,
				activeId: s.activeId === id ? top?.id ?? null : s.activeId
			};
		});
	},
	focus: (id) => {
		set((s) => {
			const z = s.zTop + 1;
			return {
				zTop: z,
				activeId: id,
				windows: s.windows.map((w) => w.id === id ? {
					...w,
					z,
					minimized: false
				} : w)
			};
		});
	},
	move: (id, x, y) => {
		const { deskW, deskH } = get();
		set((s) => ({ windows: s.windows.map((w) => {
			if (w.id !== id || w.maximized) return w;
			const nx = Math.min(Math.max(-20, x), Math.max(0, deskW - 80));
			const ny = Math.min(Math.max(0, y), Math.max(0, deskH - 32));
			return {
				...w,
				x: nx,
				y: ny
			};
		}) }));
	},
	resize: (id, w, h) => {
		set((s) => ({ windows: s.windows.map((win) => win.id === id && !win.maximized ? {
			...win,
			w: Math.max(280, w),
			h: Math.max(180, h)
		} : win) }));
	},
	toggleMax: (id) => {
		set((s) => ({
			windows: s.windows.map((w) => w.id === id ? {
				...w,
				maximized: !w.maximized,
				minimized: false
			} : w),
			activeId: id
		}));
	},
	minimize: (id) => {
		set((s) => {
			const windows = s.windows.map((w) => w.id === id ? {
				...w,
				minimized: true
			} : w);
			return {
				windows,
				activeId: [...windows].filter((w) => !w.minimized).sort((a, b) => b.z - a.z)[0]?.id ?? null
			};
		});
	},
	restore: (id) => get().focus(id),
	cascade: () => {
		set((s) => {
			let z = s.zTop;
			const windows = s.windows.map((w, i) => {
				z += 1;
				return {
					...w,
					minimized: false,
					maximized: false,
					x: 12 + i % 8 * 26,
					y: 12 + i % 8 * 26,
					z
				};
			});
			return {
				windows,
				zTop: z,
				activeId: windows.at(-1)?.id ?? null
			};
		});
	},
	tile: (mode) => {
		set((s) => {
			const open = s.windows.filter((w) => !w.minimized);
			if (!open.length) return s;
			const n = open.length;
			let z = s.zTop;
			return {
				windows: s.windows.map((w) => {
					const i = open.findIndex((o) => o.id === w.id);
					if (i < 0) return w;
					z += 1;
					if (mode === "v") {
						const colW = Math.floor(s.deskW / n);
						return {
							...w,
							maximized: false,
							x: i * colW,
							y: 0,
							w: colW - 2,
							h: s.deskH - 2,
							z
						};
					}
					const rowH = Math.floor(s.deskH / n);
					return {
						...w,
						maximized: false,
						x: 0,
						y: i * rowH,
						w: s.deskW - 2,
						h: rowH - 2,
						z
					};
				}),
				zTop: z
			};
		});
	},
	closeAll: async () => {
		const ids = get().windows.map((w) => w.id);
		for (const id of ids) if (get().windows.some((w) => w.id === id)) await get().close(id);
	}
}));
function dismiss(id, result = null) {
	const s = useWm.getState();
	if (s.modals.some((m) => m.id === id)) s.closeModal(id, result);
	else s.close(id);
}
function Btn({ children, onClick, disabled, type = "button", primary, title }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type,
		className: primary ? "btn primary" : "btn",
		disabled,
		onClick,
		title,
		children
	});
}
function Field({ label, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "frow",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "flbl",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "fctl",
			children
		})]
	});
}
function isoToDmy(iso) {
	if (!iso) return "";
	const [y, m, d] = iso.slice(0, 10).split("-");
	if (!y || !m || !d || y.length < 4) return iso;
	return `${d}/${m}/${y}`;
}
function maskDate(raw, prev) {
	if (raw.length < prev.length) return raw.replace(/[^\d/]/g, "").slice(0, 10);
	const digits = raw.replace(/\D/g, "").slice(0, 8);
	const day = digits.slice(0, 2);
	let out = day;
	if (day.length < 2) return out;
	out += "/";
	const rest = digits.slice(2);
	if (!rest) return out;
	if (Number(rest[0]) >= 2) {
		out += rest[0] + "/";
		out += rest.slice(1, 5);
		return out;
	}
	if (rest.length === 1) return out + rest;
	out += rest.slice(0, 2) + "/";
	out += rest.slice(2, 6);
	return out;
}
function dmyToIso(text) {
	const m = text.trim().match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/);
	if (!m) return "";
	const d = m[1].padStart(2, "0");
	const mo = m[2].padStart(2, "0");
	const iso = `${m[3]}-${mo}-${d}`;
	const dt = /* @__PURE__ */ new Date(`${iso}T12:00:00`);
	if (Number.isNaN(dt.getTime())) return "";
	return iso;
}
function DateTxt({ value, onChange, disabled, readOnly }) {
	const [text, setText] = (0, import_react.useState)(isoToDmy(value));
	(0, import_react.useEffect)(() => setText(isoToDmy(value)), [value]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
		className: "inp",
		inputMode: "numeric",
		placeholder: "dd/mm/gggg",
		value: text,
		disabled,
		readOnly,
		onChange: (e) => {
			const t = maskDate(e.target.value, text);
			setText(t);
			if (!t.trim()) onChange?.("");
			const iso = dmyToIso(t);
			if (iso) onChange?.(iso);
		}
	});
}
function Txt({ value, onChange, disabled, type = "text", maxLength, placeholder, readOnly }) {
	if (type === "date") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DateTxt, {
		value,
		onChange,
		disabled,
		readOnly
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
		className: "inp",
		type,
		value,
		disabled,
		readOnly,
		maxLength,
		placeholder,
		onChange: (e) => onChange?.(e.target.value)
	});
}
function Area({ value, onChange, disabled, rows = 4 }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
		className: "area",
		rows,
		value,
		disabled,
		onChange: (e) => onChange?.(e.target.value)
	});
}
function Cmb({ value, onChange, options, disabled, allowCustom }) {
	const listId = (0, import_react.useMemo)(() => "dl" + Math.random().toString(36).slice(2), []);
	if (allowCustom) {
		const all = options.some((o) => o.value === value) || !value ? options : [{
			value,
			label: value
		}, ...options];
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			className: "inp",
			list: listId,
			value,
			disabled,
			onChange: (e) => onChange?.(e.target.value)
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("datalist", {
			id: listId,
			children: all.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
				value: o.value,
				children: o.label
			}, o.value || "empty"))
		})] });
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
		className: "inp",
		value,
		disabled,
		onChange: (e) => onChange?.(e.target.value),
		children: options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
			value: o.value,
			children: o.label
		}, o.value || "empty"))
	});
}
function Check({ checked, onChange, label, disabled }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "check",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			type: "checkbox",
			checked,
			disabled,
			onChange: (e) => onChange?.(e.target.checked)
		}), label]
	});
}
function Radios({ value, onChange, options, disabled, name }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "check",
		style: { flexWrap: "wrap" },
		children: options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
			className: "radio check",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				type: "radio",
				name,
				checked: value === o.value,
				disabled,
				onChange: () => onChange?.(o.value)
			}), o.label]
		}, o.value))
	});
}
function Num({ value, onChange, min = 0, max = 99, disabled }) {
	const set = (n) => onChange?.(Math.min(max, Math.max(min, n)));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "num",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: "inp",
				type: "number",
				value: Number.isFinite(value) ? value : 0,
				min,
				max,
				disabled,
				onChange: (e) => set(Number(e.target.value))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "btn spin",
				disabled,
				onClick: () => set(value + 1),
				children: "+"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "btn spin",
				disabled,
				onClick: () => set(value - 1),
				children: "−"
			})
		]
	});
}
function ListBox({ options, selected, onChange, multiple = true }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
		multiple,
		className: "listbox",
		value: multiple ? selected : selected[0] ?? "",
		onChange: (e) => onChange([...e.target.selectedOptions].map((o) => o.value)),
		children: options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
			value: o.value,
			children: o.label
		}, o.value))
	});
}
function CityBox({ city, places, onPick, onChange }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	const q = city.trim().toLowerCase();
	const hits = q.length < 2 ? [] : places.filter((p) => p.city.toLowerCase().includes(q)).slice(0, 8);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "suggest",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			className: "inp",
			value: city,
			onChange: (e) => {
				onChange(e.target.value);
				setOpen(true);
			},
			onFocus: () => setOpen(true),
			onBlur: () => window.setTimeout(() => setOpen(false), 150)
		}), open && hits.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "suggest-pop",
			children: hits.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onMouseDown: (e) => e.preventDefault(),
				onClick: () => {
					onPick(h.city, h.postal);
					setOpen(false);
				},
				children: [
					h.city,
					" · ",
					h.postal
				]
			}, h.city + h.postal))
		}) : null]
	});
}
function PickList({ title, options, selected, onClose, onOk }) {
	const [q, setQ] = (0, import_react.useState)("");
	const [sel, setSel] = (0, import_react.useState)(selected);
	const view = options.filter((o) => o.label.toLowerCase().includes(q.trim().toLowerCase()));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "modal-back",
		style: {
			position: "fixed",
			zIndex: 1e6
		},
		onPointerDown: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "modal",
			role: "dialog",
			style: { width: "min(440px, 100%)" },
			onPointerDown: (e) => e.stopPropagation(),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "titlebar",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "caption",
					children: title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "winbtns",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "wbtn",
						"aria-label": "Zatvori",
						onClick: onClose,
						children: "×"
					})
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "body",
				style: {
					padding: 8,
					display: "flex",
					flexDirection: "column",
					gap: 6,
					minHeight: 280
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Pretraga",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
							value: q,
							onChange: setQ,
							placeholder: "Upišite dio naziva"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListBox, {
						options: view,
						selected: sel,
						onChange: (v) => {
							const visible = new Set(view.map((o) => o.value));
							setSel([...sel.filter((id) => !visible.has(id)), ...v]);
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "cmdbar",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
							primary: true,
							onClick: () => onOk(sel),
							children: "U redu"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
							onClick: onClose,
							children: "Odustani"
						})]
					})
				]
			})]
		})
	});
}
function cellPx(text, bold) {
	if (typeof document === "undefined") return text.length * 8;
	const ctx = (cellPx.canvas || (cellPx.canvas = document.createElement("canvas"))).getContext("2d");
	if (!ctx) return text.length * 8;
	ctx.font = `${bold ? "700 " : ""}13px Tahoma, "Microsoft Sans Serif", "Liberation Sans", sans-serif`;
	return ctx.measureText(text).width;
}
cellPx.canvas = null;
function DataGrid({ columns, rows, selected, onSelect, onOpen, height }) {
	const [sort, setSort] = (0, import_react.useState)(null);
	const [q, setQ] = (0, import_react.useState)("");
	const view = (0, import_react.useMemo)(() => {
		let list = rows;
		if (q.trim()) {
			const s = q.trim().toLowerCase();
			list = list.filter((r) => columns.some((c) => String(c.value(r)).toLowerCase().includes(s)));
		}
		if (sort) {
			const col = columns.find((c) => c.key === sort.key);
			if (col) list = [...list].sort((a, b) => String(col.value(a)).localeCompare(String(col.value(b)), "hr", { numeric: true }) * sort.dir);
		}
		return list;
	}, [
		rows,
		q,
		sort,
		columns
	]);
	const template = columns.map((c) => {
		let w = cellPx(`${c.title} ▼`, true);
		for (const row of view) w = Math.max(w, cellPx(String(c.value(row)), false));
		return Math.ceil(w) + 14;
	}).map((w) => `${w}px`).join(" ");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "stack",
		style: {
			minHeight: 0,
			flex: 1
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			className: "inp",
			value: q,
			placeholder: "Filtar tablice…",
			onChange: (e) => setQ(e.target.value),
			"aria-label": "Filtar tablice"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "gridwrap",
			style: {
				height: height ?? "auto",
				flex: 1
			},
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "gridcss",
				style: { gridTemplateColumns: template },
				role: "grid",
				children: [columns.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "gh",
					onClick: () => setSort((s) => ({
						key: c.key,
						dir: s?.key === c.key && s.dir === 1 ? -1 : 1
					})),
					children: [c.title, sort?.key === c.key ? sort.dir === 1 ? " ▲" : " ▼" : ""]
				}, c.key)), view.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "gd empty",
					style: { gridColumn: `1 / span ${columns.length}` },
					children: "Nema zapisa."
				}) : view.map((r) => columns.map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: selected === r.id ? "gd sel" : "gd",
					role: "gridcell",
					onClick: () => onSelect?.(r),
					onDoubleClick: () => onOpen?.(r),
					style: i === 0 ? void 0 : void 0,
					children: c.value(r)
				}, r.id + c.key)))]
			})
		})]
	});
}
function Node({ node, depth, selected, onSelect }) {
	const [open, setOpen] = (0, import_react.useState)(true);
	const has = !!node.children?.length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		className: selected === node.id ? "tnode on" : "tnode",
		style: { paddingLeft: 4 + depth * 14 },
		onClick: () => {
			if (has) setOpen((v) => !v);
			onSelect(node.id);
		},
		children: [has ? open ? "− " : "+ " : "  ", node.label]
	}), has && open ? node.children.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Node, {
		node: c,
		depth: depth + 1,
		selected,
		onSelect
	}, c.id)) : null] });
}
function TreeView({ nodes, selected, onSelect }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "tree",
		role: "tree",
		children: nodes.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Node, {
			node: n,
			depth: 0,
			selected,
			onSelect
		}, n.id))
	});
}
function Tabs({ tabs, value, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "tabs",
		role: "tablist",
		children: tabs.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			role: "tab",
			"aria-selected": value === t.id,
			className: value === t.id ? "tab on" : "tab",
			onClick: () => onChange(t.id),
			children: t.label
		}, t.id))
	});
}
function GB({ title, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
		className: "gb",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", { children: title }), children]
	});
}
function FormShell({ children, commands }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "form",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "form-scroll",
			children
		}), commands ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "cmdbar",
			children: commands
		}) : null]
	});
}
function ErrBox({ errors }) {
	if (!errors.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "errbox",
		role: "alert",
		children: errors.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: e }, e))
	});
}
function Split({ left, right, side }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "split",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: side ? "pane side" : "pane",
			children: left
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "pane",
			children: right
		})]
	});
}
function Meter({ value }) {
	const v = Math.max(0, Math.min(100, value));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "meter",
		title: `${v}%`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { width: `${v}%` } })
	});
}
var MONTHS = [
	"siječanj",
	"veljača",
	"ožujak",
	"travanj",
	"svibanj",
	"lipanj",
	"srpanj",
	"kolovoz",
	"rujan",
	"listopad",
	"studeni",
	"prosinac"
];
function MonthCal({ value, onChange }) {
	const base = value ? /* @__PURE__ */ new Date(value + "T12:00:00") : /* @__PURE__ */ new Date();
	const [cursor, setCursor] = (0, import_react.useState)(new Date(base.getFullYear(), base.getMonth(), 1));
	const y = cursor.getFullYear();
	const m = cursor.getMonth();
	const start = (new Date(y, m, 1).getDay() + 6) % 7;
	const days = new Date(y, m + 1, 0).getDate();
	const cells = [...Array(start).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
	const iso = (d) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cal",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "calhead",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "btn",
					onClick: () => setCursor(new Date(y, m - 1, 1)),
					children: "◀"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
					MONTHS[m],
					" ",
					y
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "btn",
					onClick: () => setCursor(new Date(y, m + 1, 1)),
					children: "▶"
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: [
			"P",
			"U",
			"S",
			"Č",
			"P",
			"S",
			"N"
		].map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: d }, d + i)) }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: Array.from({ length: Math.ceil(cells.length / 7) }, (_, r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: cells.slice(r * 7, r * 7 + 7).map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: d ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: value === iso(d) ? "day on" : "day",
			onClick: () => onChange(iso(d)),
			children: d
		}) : null }, i)) }, r)) })] })]
	});
}
function CrudBar({ onNew, onSave, onEdit, onDelete, onUndo, onRefresh, onClose, canSave, canMutate, extra }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		canMutate ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: onNew,
				children: "Novi"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				primary: true,
				onClick: onSave,
				disabled: !canSave,
				children: "Spremi"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: onEdit,
				children: "Uredi"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: onDelete,
				children: "Obriši"
			})
		] }) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: onUndo,
			children: "Poništi"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: onRefresh,
			children: "Osvježi"
		}),
		extra,
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: onClose,
			children: "Zatvori"
		})
	] });
}
function useDirtyFlag(windowId, dirty) {
	(0, import_react.useEffect)(() => {
		setDirty(windowId, dirty ? () => true : null);
		return () => setDirty(windowId, null);
	}, [windowId, dirty]);
}
async function run(setErrors, fn) {
	try {
		setErrors([]);
		await fn();
	} catch (e) {
		if (e instanceof ValError) {
			setErrors(e.messages);
			return;
		}
		const message = e instanceof Error ? e.message : "Nepoznata pogreška.";
		setErrors([message]);
		await useWm.getState().openModal("frmError", {
			title: "Pogreška",
			message
		});
	}
}
async function saved(message = "Podaci su spremljeni.") {
	useWm.getState().setStatus(message);
	await useWm.getState().openModal("frmConfirmation", {
		title: "CIBIS",
		message,
		mode: "ok"
	});
}
async function confirm(message, title = "Potvrda") {
	return await useWm.getState().openModal("frmConfirmation", {
		title,
		message,
		mode: "yesno"
	}) === "yes";
}
function useFlags() {
	const role = useSession()?.role;
	return {
		org: !!role && can(role, "admin.org"),
		users: !!role && can(role, "admin.users"),
		codes: !!role && can(role, "codes.write"),
		settings: !!role && can(role, "admin.settings")
	};
}
function FrmAdminMain({ windowId }) {
	const db = useDb();
	const tree = [{
		id: "root",
		label: "Administracija",
		children: [
			{
				id: "ust",
				label: "Ustanova",
				children: [
					{
						id: "klin",
						label: "Klinike"
					},
					{
						id: "odj",
						label: "Odjeli",
						children: db.departments.map((d) => ({
							id: "dept:" + d.id,
							label: d.name
						}))
					},
					{
						id: "amb",
						label: "Ambulante"
					},
					{
						id: "zap",
						label: "Zaposlenici"
					},
					{
						id: "kor",
						label: "Korisnički računi"
					}
				]
			},
			{
				id: "sif",
				label: "Šifrarnici",
				children: [
					{
						id: "mkb",
						label: "MKB-10"
					},
					{
						id: "atc",
						label: "ATC"
					},
					{
						id: "lg",
						label: "Laboratorijske grupe"
					}
				]
			},
			{
				id: "hos",
				label: "Hospitalizacija",
				children: [{
					id: "sob",
					label: "Sobe"
				}, {
					id: "kre",
					label: "Kreveti"
				}]
			}
		]
	}];
	function go(id) {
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => dismiss(windowId),
			children: "Zatvori"
		}),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Split, {
			side: true,
			left: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TreeView, {
				nodes: tree,
				onSelect: go
			}),
			right: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GB, {
				title: "Ustanova",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: db.settings.hospitalName }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						db.settings.hospitalAddress,
						", ",
						db.settings.hospitalCity
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						"Odjela: ",
						db.departments.length,
						" · Ambulanti: ",
						db.clinics.length,
						" · Zaposlenika: ",
						db.employees.length
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						"Kreveta: ",
						db.beds.length,
						" · Šifri MKB: ",
						db.mkb.length
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Klik na stavku stabla otvara obrazac." })
				]
			})
		})
	});
}
function FrmKlinikaManagement({ windowId }) {
	const db = useDb();
	const write = useFlags().org;
	const blank = {
		name: "",
		code: "",
		description: "",
		active: true
	};
	const [sel, setSel] = (0, import_react.useState)(null);
	const [form, setForm] = (0, import_react.useState)(blank);
	const [editing, setEditing] = (0, import_react.useState)(false);
	const [errors, setErrors] = (0, import_react.useState)([]);
	useDirtyFlag(windowId, editing);
	function load(id) {
		const k = db.klinike.find((x) => x.id === id);
		if (!k) return;
		setSel(id);
		setForm({
			name: k.name,
			code: k.code,
			description: k.description,
			active: k.active
		});
		setEditing(false);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudBar, {
			canMutate: write,
			canSave: editing,
			onNew: () => {
				setSel(null);
				setForm(blank);
				setEditing(true);
			},
			onEdit: () => sel && setEditing(true),
			onUndo: () => sel ? load(sel) : setEditing(false),
			onRefresh: () => void 0,
			onClose: () => dismiss(windowId),
			onSave: () => void run(setErrors, async () => {
				const id = useBis.getState().saveKlinika({
					id: sel ?? void 0,
					...form
				});
				setSel(id);
				setEditing(false);
				await saved();
			}),
			onDelete: () => void run(setErrors, async () => {
				if (!sel || !await confirm("Obrisati kliniku?")) return;
				useBis.getState().deleteKlinika(sel);
				setSel(null);
				setEditing(false);
			})
		}),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Naziv klinike",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					value: form.name,
					disabled: !editing,
					onChange: (v) => setForm({
						...form,
						name: v
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Oznaka",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					value: form.code,
					disabled: !editing,
					onChange: (v) => setForm({
						...form,
						code: v
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Opis",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
					value: form.description,
					disabled: !editing,
					onChange: (v) => setForm({
						...form,
						description: v
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
				label: "Aktivna",
				checked: form.active,
				disabled: !editing,
				onChange: (v) => setForm({
					...form,
					active: v
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
				columns: [
					{
						key: "c",
						title: "Oznaka",
						value: (r) => r.code
					},
					{
						key: "n",
						title: "Naziv",
						value: (r) => r.name
					},
					{
						key: "o",
						title: "Opis",
						value: (r) => r.description
					}
				],
				rows: db.klinike,
				selected: sel,
				onSelect: (r) => load(r.id)
			})
		]
	});
}
function FrmDepartmentManagement({ windowId }) {
	const db = useDb();
	const write = useFlags().org;
	const blank = {
		klinikaId: db.klinike[0]?.id ?? "",
		name: "",
		code: "",
		description: "",
		active: true
	};
	const [sel, setSel] = (0, import_react.useState)(null);
	const [form, setForm] = (0, import_react.useState)(blank);
	const [editing, setEditing] = (0, import_react.useState)(false);
	const [q, setQ] = (0, import_react.useState)("");
	const [errors, setErrors] = (0, import_react.useState)([]);
	useDirtyFlag(windowId, editing);
	const rows = db.departments.filter((d) => (d.name + d.code + d.description).toLowerCase().includes(q.toLowerCase()));
	function load(id) {
		const d = db.departments.find((x) => x.id === id);
		if (!d) return;
		setSel(id);
		setForm({
			klinikaId: d.klinikaId || "",
			name: d.name,
			code: d.code,
			description: d.description,
			active: d.active
		});
		setEditing(false);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudBar, {
			canMutate: write,
			canSave: editing,
			onNew: () => {
				setSel(null);
				setForm(blank);
				setEditing(true);
			},
			onEdit: () => sel && setEditing(true),
			onUndo: () => sel ? load(sel) : (setForm(blank), setEditing(false)),
			onRefresh: () => setQ(""),
			onClose: () => dismiss(windowId),
			onSave: () => void run(setErrors, async () => {
				const id = useBis.getState().saveDepartment({
					id: sel ?? void 0,
					...form
				});
				setSel(id);
				setEditing(false);
				await saved();
			}),
			onDelete: () => void run(setErrors, async () => {
				if (!sel || !await confirm("Obrisati odabrani odjel?")) return;
				useBis.getState().deleteDepartment(sel);
				setSel(null);
				setForm(blank);
				setEditing(false);
			})
		}),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Pretraživanje",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					value: q,
					onChange: setQ
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "split",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pane",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
						columns: [
							{
								key: "k",
								title: "Klinika",
								value: (r) => db.klinike.find((k) => k.id === r.klinikaId)?.name ?? ""
							},
							{
								key: "c",
								title: "Oznaka",
								value: (r) => r.code
							},
							{
								key: "n",
								title: "Naziv",
								value: (r) => r.name
							},
							{
								key: "a",
								title: "Status",
								value: (r) => r.active ? "Aktivan" : "Neaktivan"
							}
						],
						rows,
						selected: sel,
						onSelect: (r) => load(r.id)
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pane",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GB, {
						title: "Odjel",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Klinika",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "num",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
										readOnly: true,
										value: db.klinike.find((k) => k.id === form.klinikaId)?.name ?? ""
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
										disabled: !editing,
										onClick: () => void useWm.getState().openModal("frmSelectKlinika").then((id) => id && setForm({
											...form,
											klinikaId: id
										})),
										children: "Odaberi"
									})]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Naziv odjela",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
									value: form.name,
									disabled: !editing,
									onChange: (v) => setForm({
										...form,
										name: v
									})
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Oznaka odjela",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
									value: form.code,
									disabled: !editing,
									onChange: (v) => setForm({
										...form,
										code: v
									})
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Opis",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
									value: form.description,
									disabled: !editing,
									onChange: (v) => setForm({
										...form,
										description: v
									})
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
								label: "Aktivan",
								checked: form.active,
								disabled: !editing,
								onChange: (v) => setForm({
									...form,
									active: v
								})
							})
						]
					})
				})]
			})
		]
	});
}
function FrmClinicManagement({ windowId }) {
	const db = useDb();
	const write = useFlags().org;
	const blank = {
		name: "",
		code: "",
		departmentId: db.departments[0]?.id ?? "",
		location: "",
		active: true
	};
	const [sel, setSel] = (0, import_react.useState)(null);
	const [form, setForm] = (0, import_react.useState)(blank);
	const [editing, setEditing] = (0, import_react.useState)(false);
	const [q, setQ] = (0, import_react.useState)("");
	const [errors, setErrors] = (0, import_react.useState)([]);
	useDirtyFlag(windowId, editing);
	const rows = db.clinics.filter((c) => (c.name + c.code + c.location).toLowerCase().includes(q.toLowerCase()));
	function load(id) {
		const c = db.clinics.find((x) => x.id === id);
		if (!c) return;
		setSel(id);
		setForm({
			name: c.name,
			code: c.code,
			departmentId: c.departmentId,
			location: c.location,
			active: c.active
		});
		setEditing(false);
	}
	const depts = db.departments.map((d) => ({
		value: d.id,
		label: d.name
	}));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudBar, {
			canMutate: write,
			canSave: editing,
			onNew: () => {
				setSel(null);
				setForm(blank);
				setEditing(true);
			},
			onEdit: () => sel && setEditing(true),
			onUndo: () => sel ? load(sel) : setEditing(false),
			onRefresh: () => setQ(""),
			onClose: () => dismiss(windowId),
			onSave: () => void run(setErrors, async () => {
				const id = useBis.getState().saveClinic({
					id: sel ?? void 0,
					...form
				});
				setSel(id);
				setEditing(false);
				await saved();
			}),
			onDelete: () => void run(setErrors, async () => {
				if (!sel || !await confirm("Obrisati ambulantu?")) return;
				useBis.getState().deleteClinic(sel);
				setSel(null);
				setEditing(false);
			})
		}),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Pretraživanje",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					value: q,
					onChange: setQ
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GB, {
				title: "Ambulanta",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Naziv ambulante",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
							value: form.name,
							disabled: !editing,
							onChange: (v) => setForm({
								...form,
								name: v
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Pripadajući odjel",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
							value: form.departmentId,
							disabled: !editing,
							options: depts,
							onChange: (v) => setForm({
								...form,
								departmentId: v
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Oznaka ambulante",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
							value: form.code,
							disabled: !editing,
							onChange: (v) => setForm({
								...form,
								code: v
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Lokacija",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
							value: form.location,
							disabled: !editing,
							onChange: (v) => setForm({
								...form,
								location: v
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
						label: "Aktivna",
						checked: form.active,
						disabled: !editing,
						onChange: (v) => setForm({
							...form,
							active: v
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grow",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
					columns: [
						{
							key: "c",
							title: "Oznaka",
							value: (r) => r.code
						},
						{
							key: "n",
							title: "Naziv",
							value: (r) => r.name
						},
						{
							key: "d",
							title: "Odjel",
							value: (r) => db.departments.find((d) => d.id === r.departmentId)?.name ?? ""
						},
						{
							key: "l",
							title: "Lokacija",
							value: (r) => r.location
						},
						{
							key: "a",
							title: "Status",
							value: (r) => r.active ? "Aktivna" : "Neaktivna"
						}
					],
					rows,
					selected: sel,
					onSelect: (r) => load(r.id)
				})
			})
		]
	});
}
function FrmEmployeeManagement({ windowId }) {
	const db = useDb();
	const write = useFlags().org;
	const blank = {
		firstName: "",
		lastName: "",
		title: "",
		profession: "liječnik",
		departmentId: db.departments[0]?.id ?? "",
		departmentIds: db.departments[0] ? [db.departments[0].id] : [],
		klinikaIds: [],
		clinicIds: [],
		phone: "",
		active: true
	};
	const [sel, setSel] = (0, import_react.useState)(null);
	const [form, setForm] = (0, import_react.useState)(blank);
	const [editing, setEditing] = (0, import_react.useState)(false);
	const [q, setQ] = (0, import_react.useState)("");
	const [pick, setPick] = (0, import_react.useState)(null);
	const [errors, setErrors] = (0, import_react.useState)([]);
	useDirtyFlag(windowId, editing);
	const rows = db.employees.filter((e) => (e.firstName + e.lastName + e.profession).toLowerCase().includes(q.toLowerCase()));
	function load(id) {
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
			active: e.active
		});
		setEditing(false);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudBar, {
			canMutate: write,
			canSave: editing,
			onNew: () => {
				setSel(null);
				setForm(blank);
				setEditing(true);
			},
			onEdit: () => sel && setEditing(true),
			onUndo: () => sel ? load(sel) : setEditing(false),
			onRefresh: () => setQ(""),
			onClose: () => dismiss(windowId),
			onSave: () => void run(setErrors, async () => {
				const id = useBis.getState().saveEmployee({
					id: sel ?? void 0,
					...form
				});
				setSel(id);
				setEditing(false);
				await saved();
			}),
			onDelete: () => void run(setErrors, async () => {
				if (!sel || !await confirm("Obrisati zaposlenika?")) return;
				useBis.getState().deleteEmployee(sel);
				setSel(null);
				setEditing(false);
			})
		}),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Pretraživanje",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					value: q,
					onChange: setQ
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cols",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Ime",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
							value: form.firstName,
							disabled: !editing,
							onChange: (v) => setForm({
								...form,
								firstName: v
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Prezime",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
							value: form.lastName,
							disabled: !editing,
							onChange: (v) => setForm({
								...form,
								lastName: v
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Titula",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
							value: form.title,
							disabled: !editing,
							onChange: (v) => setForm({
								...form,
								title: v
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Zanimanje",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
							value: form.profession,
							disabled: !editing,
							onChange: (v) => setForm({
								...form,
								profession: v
							}),
							options: [
								"liječnik",
								"sestra",
								"laborant",
								"prijem",
								"administrator"
							].map((v) => ({
								value: v,
								label: v
							}))
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Odjel",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
							value: form.departmentId,
							disabled: !editing,
							onChange: (v) => setForm({
								...form,
								departmentId: v
							}),
							options: db.departments.map((d) => ({
								value: d.id,
								label: d.name
							}))
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Telefon",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
							value: form.phone,
							disabled: !editing,
							onChange: (v) => setForm({
								...form,
								phone: v
							})
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cols",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Klinike",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "num",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
								readOnly: true,
								value: form.klinikaIds.map((id) => db.klinike.find((k) => k.id === id)?.name ?? id).join(", ")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
								disabled: !editing,
								onClick: () => setPick("klinika"),
								children: "Odaberi"
							})]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Odjeli rada",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "num",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
								readOnly: true,
								value: form.departmentIds.map((id) => db.departments.find((d) => d.id === id)?.name ?? id).join(", ")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
								disabled: !editing,
								onClick: () => setPick("dept"),
								children: "Odaberi"
							})]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Ambulante",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "num",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
								readOnly: true,
								value: form.clinicIds.map((id) => db.clinics.find((c) => c.id === id)?.name ?? id).join(", ")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
								disabled: !editing,
								onClick: () => setPick("clinic"),
								children: "Odaberi"
							})]
						})
					})
				]
			}),
			pick === "klinika" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PickList, {
				title: "Klinike",
				options: db.klinike.map((k) => ({
					value: k.id,
					label: k.name
				})),
				selected: form.klinikaIds,
				onClose: () => setPick(null),
				onOk: (ids) => {
					setForm({
						...form,
						klinikaIds: ids
					});
					setPick(null);
				}
			}) : null,
			pick === "dept" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PickList, {
				title: "Odjeli",
				options: db.departments.map((d) => ({
					value: d.id,
					label: d.name
				})),
				selected: form.departmentIds,
				onClose: () => setPick(null),
				onOk: (ids) => {
					setForm({
						...form,
						departmentIds: ids,
						departmentId: ids[0] || form.departmentId
					});
					setPick(null);
				}
			}) : null,
			pick === "clinic" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PickList, {
				title: "Ambulante",
				options: db.clinics.map((c) => ({
					value: c.id,
					label: c.name
				})),
				selected: form.clinicIds,
				onClose: () => setPick(null),
				onOk: (ids) => {
					setForm({
						...form,
						clinicIds: ids
					});
					setPick(null);
				}
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
				label: "Aktivan",
				checked: form.active,
				disabled: !editing,
				onChange: (v) => setForm({
					...form,
					active: v
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grow",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
					columns: [
						{
							key: "p",
							title: "Prezime",
							value: (r) => r.lastName
						},
						{
							key: "i",
							title: "Ime",
							value: (r) => r.firstName
						},
						{
							key: "z",
							title: "Zanimanje",
							value: (r) => r.profession
						},
						{
							key: "o",
							title: "Odjel",
							value: (r) => db.departments.find((d) => d.id === r.departmentId)?.name ?? ""
						},
						{
							key: "t",
							title: "Telefon",
							value: (r) => r.phone
						},
						{
							key: "a",
							title: "Status",
							value: (r) => r.active ? "Aktivan" : "Neaktivan"
						}
					],
					rows,
					selected: sel,
					onSelect: (r) => load(r.id)
				})
			})
		]
	});
}
function FrmUserManagement({ windowId }) {
	const db = useDb();
	const write = useFlags().users;
	const [sel, setSel] = (0, import_react.useState)(null);
	const [employeeId, setEmployeeId] = (0, import_react.useState)("");
	const [username, setUsername] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [role, setRole] = (0, import_react.useState)("prijem");
	const [departmentIds, setDepartmentIds] = (0, import_react.useState)([]);
	const [clinicIds, setClinicIds] = (0, import_react.useState)([]);
	const [pick, setPick] = (0, import_react.useState)(null);
	const [active, setActive] = (0, import_react.useState)(true);
	const [editing, setEditing] = (0, import_react.useState)(false);
	const [errors, setErrors] = (0, import_react.useState)([]);
	useDirtyFlag(windowId, editing);
	function loadUser(id) {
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
	function fromEmployee(id) {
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: !write,
				onClick: () => {
					setSel(null);
					setEmployeeId("");
					setUsername("");
					setPassword("");
					setRole("prijem");
					setDepartmentIds([]);
					setClinicIds([]);
					setActive(true);
					setEditing(true);
				},
				children: "Novi"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				primary: true,
				disabled: !editing || !write,
				onClick: () => void run(setErrors, async () => {
					const id = await useBis.getState().saveUser({
						id: sel ?? void 0,
						employeeId,
						username,
						password,
						role,
						departmentIds,
						clinicIds,
						active
					});
					setSel(id);
					setPassword("");
					setEditing(false);
					await saved();
				}),
				children: "Spremi"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: !sel || !write,
				onClick: () => setEditing(true),
				children: "Uredi"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: !sel || !write,
				onClick: () => void run(setErrors, async () => {
					if (!sel || !await confirm("Obrisati korisnički račun? Medicinska dokumentacija zaposlenika ostaje.")) return;
					useBis.getState().deleteUser(sel);
					setSel(null);
					setEditing(false);
				}),
				children: "Obriši"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: !sel || !write,
				onClick: () => void run(setErrors, async () => {
					if (!sel) return;
					useBis.getState().setUserActive(sel, true);
					setActive(true);
					await saved("Račun je aktiviran.");
				}),
				children: "Aktiviraj"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: !sel || !write,
				onClick: () => void run(setErrors, async () => {
					if (!sel) return;
					useBis.getState().setUserActive(sel, false);
					setActive(false);
					await saved("Račun je deaktiviran.");
				}),
				children: "Deaktiviraj"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: !sel || !write,
				onClick: () => void run(setErrors, async () => {
					if (!sel || !await confirm("Resetirati lozinku? Nova privremena lozinka bit će prikazana jednom.")) return;
					await saved(`Nova privremena lozinka: ${await useBis.getState().resetUserPassword(sel)}`);
				}),
				children: "Resetiraj lozinku"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => sel && loadUser(sel),
				children: "Osvježi"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => dismiss(windowId),
				children: "Zatvori"
			})
		] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "split",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pane side",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GB, {
						title: "Zaposlenici",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListBox, {
							options: db.employees.map((e) => ({
								value: e.id,
								label: `${e.lastName} ${e.firstName}`
							})),
							selected: employeeId ? [employeeId] : [],
							multiple: false,
							onChange: (v) => v[0] && fromEmployee(v[0])
						})
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pane",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "cols",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Ime",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
										value: db.employees.find((e) => e.id === employeeId)?.firstName ?? "",
										readOnly: true
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Prezime",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
										value: db.employees.find((e) => e.id === employeeId)?.lastName ?? "",
										readOnly: true
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Korisničko ime",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
										value: username,
										disabled: !editing,
										onChange: setUsername
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Lozinka",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
										type: "password",
										value: password,
										disabled: !editing,
										placeholder: sel ? "prazno = bez promjene" : "",
										onChange: setPassword
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Uloga",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
										value: role,
										disabled: !editing,
										onChange: (v) => setRole(v),
										options: ROLES.map((r) => ({
											value: r,
											label: ROLE_LABEL[r]
										}))
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Status računa",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
										value: active ? "Aktivan" : "Neaktivan",
										readOnly: true
									})
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "cols",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Odjeli",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "num",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
										readOnly: true,
										value: departmentIds.map((id) => db.departments.find((d) => d.id === id)?.name ?? id).join(", ")
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
										disabled: !editing,
										onClick: () => setPick("dept"),
										children: "Odaberi"
									})]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Ambulante",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "num",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
										readOnly: true,
										value: clinicIds.map((id) => db.clinics.find((c) => c.id === id)?.name ?? id).join(", ")
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
										disabled: !editing,
										onClick: () => setPick("clinic"),
										children: "Odaberi"
									})]
								})
							})]
						}),
						pick ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PickList, {
							title: pick === "dept" ? "Odjeli" : "Ambulante",
							options: pick === "dept" ? db.departments.map((d) => ({
								value: d.id,
								label: d.name
							})) : db.clinics.map((c) => ({
								value: c.id,
								label: c.name
							})),
							selected: pick === "dept" ? departmentIds : clinicIds,
							onClose: () => setPick(null),
							onOk: (ids) => {
								if (pick === "dept") setDepartmentIds(ids);
								else setClinicIds(ids);
								setPick(null);
							}
						}) : null
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grow",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
					columns: [
						{
							key: "u",
							title: "Korisnik",
							value: (r) => r.username
						},
						{
							key: "z",
							title: "Zaposlenik",
							value: (r) => {
								const e = db.employees.find((x) => x.id === r.employeeId);
								return e ? `${e.lastName} ${e.firstName}` : "";
							}
						},
						{
							key: "r",
							title: "Uloga",
							value: (r) => ROLE_LABEL[r.role]
						},
						{
							key: "a",
							title: "Status",
							value: (r) => r.active ? "Aktivan" : "Neaktivan"
						}
					],
					rows: db.users,
					selected: sel,
					onSelect: (r) => loadUser(r.id)
				})
			})
		]
	});
}
function FrmMKBManagement({ windowId }) {
	const db = useDb();
	const write = useFlags().codes;
	const [code, setCode] = (0, import_react.useState)("");
	const [original, setOriginal] = (0, import_react.useState)("");
	const [name, setName] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("Ostalo");
	const [q, setQ] = (0, import_react.useState)("");
	const [editing, setEditing] = (0, import_react.useState)(false);
	const [errors, setErrors] = (0, import_react.useState)([]);
	useDirtyFlag(windowId, editing);
	const cats = [...new Set(db.mkb.map((m) => m.category))];
	const rows = db.mkb.filter((m) => (m.code + m.name + m.category).toLowerCase().includes(q.toLowerCase())).map((m) => ({
		id: m.code,
		...m
	}));
	function load(id) {
		const m = db.mkb.find((x) => x.code === id);
		if (!m) return;
		setCode(m.code);
		setOriginal(m.code);
		setName(m.name);
		setCategory(m.category);
		setEditing(false);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudBar, {
			canMutate: write,
			canSave: editing,
			onNew: () => {
				setCode("");
				setOriginal("");
				setName("");
				setCategory("Ostalo");
				setEditing(true);
			},
			onEdit: () => original && setEditing(true),
			onUndo: () => original ? load(original) : setEditing(false),
			onRefresh: () => setQ(""),
			onClose: () => dismiss(windowId),
			onSave: () => void run(setErrors, async () => {
				useBis.getState().saveMkb({
					code,
					name,
					category,
					originalCode: original || void 0
				});
				setOriginal(code.trim().toUpperCase());
				setEditing(false);
				await saved();
			}),
			onDelete: () => void run(setErrors, async () => {
				if (!original || !await confirm("Obrisati MKB šifru?")) return;
				useBis.getState().deleteMkb(original);
				setOriginal("");
				setCode("");
				setName("");
				setEditing(false);
			}),
			extra: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
					disabled: !write,
					onClick: () => void run(setErrors, async () => {
						const n = await importMkbFile();
						if (n) await saved(`Uvezeno zapisa: ${n}.`);
					}),
					children: "Uvezi Excel"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
					onClick: () => {
						const blob = new Blob([JSON.stringify(db.mkb, null, 2)], { type: "application/json" });
						const a = document.createElement("a");
						a.href = URL.createObjectURL(blob);
						a.download = "mkb10.json";
						a.click();
					},
					children: "Izvezi"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
					onClick: () => useWm.getState().open("frmPrintPreview", {
						kind: "mkb",
						id: "all"
					}),
					children: "Ispis"
				})
			] })
		}) }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Pretraživanje",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					value: q,
					onChange: setQ
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cols",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "MKB šifra",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
							value: code,
							disabled: !editing,
							onChange: setCode
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Naziv dijagnoze",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
							value: name,
							disabled: !editing,
							onChange: setName
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Kategorija",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
							value: category,
							disabled: !editing,
							onChange: setCategory,
							options: [.../* @__PURE__ */ new Set([
								"Ostalo",
								...cats,
								category
							])].map((c) => ({
								value: c,
								label: c
							}))
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grow",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
					columns: [
						{
							key: "c",
							title: "Šifra",
							value: (r) => r.code
						},
						{
							key: "n",
							title: "Naziv",
							value: (r) => r.name
						},
						{
							key: "k",
							title: "Kategorija",
							value: (r) => r.category
						}
					],
					rows,
					selected: original,
					onSelect: (r) => load(r.id)
				})
			})
		]
	});
}
function FrmATCManagement({ windowId }) {
	const db = useDb();
	const write = useFlags().codes;
	const [code, setCode] = (0, import_react.useState)("");
	const [original, setOriginal] = (0, import_react.useState)("");
	const [name, setName] = (0, import_react.useState)("");
	const [group, setGroup] = (0, import_react.useState)("Ostalo");
	const [form, setForm] = (0, import_react.useState)("");
	const [q, setQ] = (0, import_react.useState)("");
	const [editing, setEditing] = (0, import_react.useState)(false);
	const [errors, setErrors] = (0, import_react.useState)([]);
	useDirtyFlag(windowId, editing);
	const groups = [...new Set(db.atc.map((a) => a.group))];
	const rows = db.atc.filter((a) => (a.code + a.name + a.group).toLowerCase().includes(q.toLowerCase())).map((a) => ({
		id: a.code,
		...a
	}));
	function load(id) {
		const a = db.atc.find((x) => x.code === id);
		if (!a) return;
		setCode(a.code);
		setOriginal(a.code);
		setName(a.name);
		setGroup(a.group);
		setForm(a.form);
		setEditing(false);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudBar, {
			canMutate: write,
			canSave: editing,
			onNew: () => {
				setCode("");
				setOriginal("");
				setName("");
				setGroup("Ostalo");
				setForm("");
				setEditing(true);
			},
			onEdit: () => original && setEditing(true),
			onUndo: () => original ? load(original) : setEditing(false),
			onRefresh: () => setQ(""),
			onClose: () => dismiss(windowId),
			onSave: () => void run(setErrors, async () => {
				useBis.getState().saveAtc({
					code,
					name,
					group,
					form,
					originalCode: original || void 0
				});
				setOriginal(code.trim().toUpperCase());
				setEditing(false);
				await saved();
			}),
			onDelete: () => void run(setErrors, async () => {
				if (!original || !await confirm("Obrisati lijek iz šifrarnika?")) return;
				useBis.getState().deleteAtc(original);
				setOriginal("");
				setEditing(false);
			}),
			extra: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: !write,
				onClick: () => void run(setErrors, async () => {
					const n = await importAtcFile();
					if (n) await saved(`Uvezeno zapisa: ${n}.`);
				}),
				children: "Uvezi Excel"
			})
		}),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Pretraživanje",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					value: q,
					onChange: setQ
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cols",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "ATC šifra",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
							value: code,
							disabled: !editing,
							onChange: setCode
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Naziv lijeka",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
							value: name,
							disabled: !editing,
							onChange: setName
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "ATC skupina",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
							value: group,
							disabled: !editing,
							onChange: setGroup,
							options: [.../* @__PURE__ */ new Set(["Ostalo", ...groups])].map((g) => ({
								value: g,
								label: g
							}))
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Oblik",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
							value: form,
							disabled: !editing,
							onChange: setForm
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grow",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
					columns: [
						{
							key: "c",
							title: "ATC",
							value: (r) => r.code
						},
						{
							key: "n",
							title: "Naziv",
							value: (r) => r.name
						},
						{
							key: "g",
							title: "Skupina",
							value: (r) => r.group
						},
						{
							key: "f",
							title: "Oblik",
							value: (r) => r.form
						}
					],
					rows,
					selected: original,
					onSelect: (r) => load(r.id)
				})
			})
		]
	});
}
function FrmLaboratoryGroupManagement({ windowId }) {
	const db = useDb();
	const write = useFlags().codes;
	const blank = {
		name: "",
		code: "",
		description: ""
	};
	const [sel, setSel] = (0, import_react.useState)(null);
	const [form, setForm] = (0, import_react.useState)(blank);
	const [editing, setEditing] = (0, import_react.useState)(false);
	const [errors, setErrors] = (0, import_react.useState)([]);
	useDirtyFlag(windowId, editing);
	function load(id) {
		const g = db.labGroups.find((x) => x.id === id);
		if (!g) return;
		setSel(id);
		setForm({
			name: g.name,
			code: g.code,
			description: g.description
		});
		setEditing(false);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudBar, {
			canMutate: write,
			canSave: editing,
			onNew: () => {
				setSel(null);
				setForm(blank);
				setEditing(true);
			},
			onEdit: () => sel && setEditing(true),
			onUndo: () => sel ? load(sel) : setEditing(false),
			onRefresh: () => setSel(sel),
			onClose: () => dismiss(windowId),
			onSave: () => void run(setErrors, async () => {
				const id = useBis.getState().saveLabGroup({
					id: sel ?? void 0,
					...form
				});
				setSel(id);
				setEditing(false);
				await saved();
			}),
			onDelete: () => void run(setErrors, async () => {
				if (!sel || !await confirm("Obrisati laboratorijsku grupu?")) return;
				useBis.getState().deleteLabGroup(sel);
				setSel(null);
				setEditing(false);
			})
		}),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Naziv grupe",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					value: form.name,
					disabled: !editing,
					onChange: (v) => setForm({
						...form,
						name: v
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Oznaka",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					value: form.code,
					disabled: !editing,
					onChange: (v) => setForm({
						...form,
						code: v
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Opis",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
					value: form.description,
					disabled: !editing,
					onChange: (v) => setForm({
						...form,
						description: v
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => void run(setErrors, async () => {
					const msg = await importLabCatalogFile();
					if (msg) await saved(msg);
				}),
				children: "Uvoz grupa i parametara (.xlsx)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
				columns: [
					{
						key: "c",
						title: "Oznaka",
						value: (r) => r.code
					},
					{
						key: "n",
						title: "Naziv",
						value: (r) => r.name
					},
					{
						key: "o",
						title: "Opis",
						value: (r) => r.description
					}
				],
				rows: db.labGroups,
				selected: sel,
				onSelect: (r) => load(r.id)
			})
		]
	});
}
function FrmLaboratoryParameterManagement({ windowId }) {
	const db = useDb();
	const write = useFlags().codes;
	const blank = {
		groupId: db.labGroups[0]?.id ?? "",
		name: "",
		abbr: "",
		refRange: "",
		resultType: "brojčani",
		unit: "",
		active: true
	};
	const [sel, setSel] = (0, import_react.useState)(null);
	const [form, setForm] = (0, import_react.useState)(blank);
	const [editing, setEditing] = (0, import_react.useState)(false);
	const [errors, setErrors] = (0, import_react.useState)([]);
	useDirtyFlag(windowId, editing);
	function load(id) {
		const p = db.labParams.find((x) => x.id === id);
		if (!p) return;
		setSel(id);
		setForm({
			groupId: p.groupId,
			name: p.name,
			abbr: p.abbr || "",
			refRange: p.refRange,
			resultType: p.resultType,
			unit: p.unit,
			active: p.active
		});
		setEditing(false);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudBar, {
			canMutate: write,
			canSave: editing,
			onNew: () => {
				setSel(null);
				setForm((f) => ({
					...blank,
					groupId: f.groupId || blank.groupId
				}));
				setEditing(true);
			},
			onEdit: () => sel && setEditing(true),
			onUndo: () => sel ? load(sel) : setEditing(false),
			onRefresh: () => void 0,
			onClose: () => dismiss(windowId),
			onSave: () => void run(setErrors, async () => {
				const id = useBis.getState().saveLabParam({
					id: sel ?? void 0,
					...form
				});
				setSel(id);
				setEditing(false);
				await saved();
			}),
			onDelete: () => void run(setErrors, async () => {
				if (!sel || !await confirm("Obrisati parametar?")) return;
				useBis.getState().deleteLabParam(sel);
				setSel(null);
				setEditing(false);
			})
		}),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Laboratorijska grupa",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
					value: form.groupId,
					disabled: !editing,
					onChange: (v) => setForm({
						...form,
						groupId: v
					}),
					options: db.labGroups.map((g) => ({
						value: g.id,
						label: g.name
					}))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Naziv parametra",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					value: form.name,
					disabled: !editing,
					onChange: (v) => setForm({
						...form,
						name: v
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Oznaka",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					value: form.abbr,
					disabled: !editing,
					onChange: (v) => setForm({
						...form,
						abbr: v
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Referentni interval",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					value: form.refRange,
					disabled: !editing,
					onChange: (v) => setForm({
						...form,
						refRange: v
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Tip rezultata",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
					value: form.resultType,
					disabled: !editing,
					onChange: (v) => setForm({
						...form,
						resultType: v
					}),
					options: [{
						value: "brojčani",
						label: "Brojčani"
					}, {
						value: "opisni",
						label: "Opisni"
					}]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Mjerna jedinica",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					value: form.unit,
					disabled: !editing,
					onChange: (v) => setForm({
						...form,
						unit: v
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
				label: "Aktivan",
				checked: form.active,
				disabled: !editing,
				onChange: (v) => setForm({
					...form,
					active: v
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => void run(setErrors, async () => {
					const msg = await importLabCatalogFile();
					if (msg) await saved(msg);
				}),
				children: "Uvoz grupa i parametara (.xlsx)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
				columns: [
					{
						key: "g",
						title: "Grupa",
						value: (r) => db.labGroups.find((g) => g.id === r.groupId)?.name ?? ""
					},
					{
						key: "n",
						title: "Parametar",
						value: (r) => r.name
					},
					{
						key: "o",
						title: "Oznaka",
						value: (r) => r.abbr || ""
					},
					{
						key: "r",
						title: "Referentno",
						value: (r) => r.refRange
					},
					{
						key: "t",
						title: "Tip",
						value: (r) => r.resultType
					},
					{
						key: "u",
						title: "Jedinica",
						value: (r) => r.unit
					},
					{
						key: "a",
						title: "Status",
						value: (r) => r.active ? "Aktivan" : "Neaktivan"
					}
				],
				rows: db.labParams,
				selected: sel,
				onSelect: (r) => load(r.id)
			})
		]
	});
}
function FrmRoomManagement({ windowId }) {
	const db = useDb();
	const write = useFlags().org;
	const blank = {
		departmentId: db.departments[0]?.id ?? "",
		code: "",
		capacity: 2,
		description: ""
	};
	const [sel, setSel] = (0, import_react.useState)(null);
	const [form, setForm] = (0, import_react.useState)(blank);
	const [editing, setEditing] = (0, import_react.useState)(false);
	const [errors, setErrors] = (0, import_react.useState)([]);
	useDirtyFlag(windowId, editing);
	function load(id) {
		const r = db.rooms.find((x) => x.id === id);
		if (!r) return;
		setSel(id);
		setForm({
			departmentId: r.departmentId,
			code: r.code,
			capacity: r.capacity,
			description: r.description
		});
		setEditing(false);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudBar, {
			canMutate: write,
			canSave: editing,
			onNew: () => {
				setSel(null);
				setForm(blank);
				setEditing(true);
			},
			onEdit: () => sel && setEditing(true),
			onUndo: () => sel ? load(sel) : setEditing(false),
			onRefresh: () => void 0,
			onClose: () => dismiss(windowId),
			onSave: () => void run(setErrors, async () => {
				const id = useBis.getState().saveRoom({
					id: sel ?? void 0,
					...form
				});
				setSel(id);
				setEditing(false);
				await saved();
			}),
			onDelete: () => void run(setErrors, async () => {
				if (!sel || !await confirm("Obrisati sobu?")) return;
				useBis.getState().deleteRoom(sel);
				setSel(null);
				setEditing(false);
			})
		}),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Odjel",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
					value: form.departmentId,
					disabled: !editing,
					onChange: (v) => setForm({
						...form,
						departmentId: v
					}),
					options: db.departments.map((d) => ({
						value: d.id,
						label: d.name
					}))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Oznaka sobe",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					value: form.code,
					disabled: !editing,
					onChange: (v) => setForm({
						...form,
						code: v
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Kapacitet",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Num, {
					value: form.capacity,
					disabled: !editing,
					min: 1,
					max: 12,
					onChange: (v) => setForm({
						...form,
						capacity: v
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Opis",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					value: form.description,
					disabled: !editing,
					onChange: (v) => setForm({
						...form,
						description: v
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
				columns: [
					{
						key: "o",
						title: "Odjel",
						value: (r) => db.departments.find((d) => d.id === r.departmentId)?.name ?? ""
					},
					{
						key: "c",
						title: "Soba",
						value: (r) => r.code
					},
					{
						key: "k",
						title: "Kapacitet",
						value: (r) => r.capacity
					},
					{
						key: "b",
						title: "Kreveta",
						value: (r) => db.beds.filter((b) => b.roomId === r.id).length
					},
					{
						key: "d",
						title: "Opis",
						value: (r) => r.description
					}
				],
				rows: db.rooms,
				selected: sel,
				onSelect: (r) => load(r.id)
			})
		]
	});
}
function FrmBedManagement({ windowId }) {
	const db = useDb();
	const write = useFlags().org;
	const [dept, setDept] = (0, import_react.useState)(db.departments[0]?.id ?? "");
	const rooms = db.rooms.filter((r) => r.departmentId === dept);
	const blank = {
		roomId: rooms[0]?.id ?? "",
		code: "",
		status: "slobodan"
	};
	const [sel, setSel] = (0, import_react.useState)(null);
	const [form, setForm] = (0, import_react.useState)(blank);
	const [editing, setEditing] = (0, import_react.useState)(false);
	const [errors, setErrors] = (0, import_react.useState)([]);
	useDirtyFlag(windowId, editing);
	const rows = db.beds.filter((b) => db.rooms.find((r) => r.id === b.roomId)?.departmentId === dept || !dept);
	function load(id) {
		const b = db.beds.find((x) => x.id === id);
		if (!b) return;
		const room = db.rooms.find((r) => r.id === b.roomId);
		setSel(id);
		if (room) setDept(room.departmentId);
		setForm({
			roomId: b.roomId,
			code: b.code,
			status: b.status
		});
		setEditing(false);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrudBar, {
			canMutate: write,
			canSave: editing,
			onNew: () => {
				setSel(null);
				setForm({
					roomId: rooms[0]?.id ?? "",
					code: "",
					status: "slobodan"
				});
				setEditing(true);
			},
			onEdit: () => sel && setEditing(true),
			onUndo: () => sel ? load(sel) : setEditing(false),
			onRefresh: () => void 0,
			onClose: () => dismiss(windowId),
			onSave: () => void run(setErrors, async () => {
				const id = useBis.getState().saveBed({
					id: sel ?? void 0,
					...form
				});
				setSel(id);
				setEditing(false);
				await saved();
			}),
			onDelete: () => void run(setErrors, async () => {
				if (!sel || !await confirm("Obrisati krevet?")) return;
				useBis.getState().deleteBed(sel);
				setSel(null);
				setEditing(false);
			})
		}),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Odjel",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
					value: dept,
					onChange: (v) => {
						setDept(v);
						const first = db.rooms.find((r) => r.departmentId === v);
						if (editing) setForm({
							...form,
							roomId: first?.id ?? ""
						});
					},
					options: db.departments.map((d) => ({
						value: d.id,
						label: d.name
					}))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Soba",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
					value: form.roomId,
					disabled: !editing,
					onChange: (v) => setForm({
						...form,
						roomId: v
					}),
					options: rooms.map((r) => ({
						value: r.id,
						label: r.code
					}))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Oznaka kreveta",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					value: form.code,
					disabled: !editing,
					onChange: (v) => setForm({
						...form,
						code: v
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Status",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
					value: form.status,
					disabled: !editing,
					onChange: (v) => setForm({
						...form,
						status: v
					}),
					options: [
						"slobodan",
						"zauzet",
						"rezerviran",
						"izvan uporabe"
					].map((s) => ({
						value: s,
						label: s
					}))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
				columns: [
					{
						key: "s",
						title: "Soba",
						value: (r) => db.rooms.find((x) => x.id === r.roomId)?.code ?? ""
					},
					{
						key: "k",
						title: "Krevet",
						value: (r) => r.code
					},
					{
						key: "t",
						title: "Status",
						value: (r) => r.status
					}
				],
				rows,
				selected: sel,
				onSelect: (r) => load(r.id)
			})
		]
	});
}
function FrmSystemSettings({ windowId }) {
	const db = useDb();
	const write = useFlags().settings;
	const [form, setForm] = (0, import_react.useState)(db.settings);
	const [editing, setEditing] = (0, import_react.useState)(false);
	const [errors, setErrors] = (0, import_react.useState)([]);
	useDirtyFlag(windowId, editing);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: !write,
				onClick: () => setEditing(true),
				children: "Uredi"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				primary: true,
				disabled: !editing || !write,
				onClick: () => void run(setErrors, async () => {
					useBis.getState().saveSettings(form);
					setEditing(false);
					await saved();
				}),
				children: "Spremi"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => {
					setForm(useBis.getState().db.settings);
					setEditing(false);
				},
				children: "Poništi"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: !write,
				onClick: () => void run(setErrors, async () => {
					if (!await confirm("Vratiti početne probne podatke? Trenutačna evidencija bit će zamijenjena.")) return;
					useBis.getState().resetDemo();
					await saved("Početni podaci su vraćeni.");
				}),
				children: "Vrati početne podatke"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => dismiss(windowId),
				children: "Zatvori"
			})
		] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Naziv bolnice",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					value: form.hospitalName,
					disabled: !editing,
					onChange: (v) => setForm({
						...form,
						hospitalName: v
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Adresa",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					value: form.hospitalAddress,
					disabled: !editing,
					onChange: (v) => setForm({
						...form,
						hospitalAddress: v
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Grad",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					value: form.hospitalCity,
					disabled: !editing,
					onChange: (v) => setForm({
						...form,
						hospitalCity: v
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Telefon",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					value: form.hospitalPhone,
					disabled: !editing,
					onChange: (v) => setForm({
						...form,
						hospitalPhone: v
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Naziv sustava",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					value: form.systemName,
					disabled: !editing,
					onChange: (v) => setForm({
						...form,
						systemName: v
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Inačica",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					value: form.version,
					disabled: !editing,
					onChange: (v) => setForm({
						...form,
						version: v
					})
				})
			})
		]
	});
}
function FrmAuditLog({ windowId }) {
	const db = useDb();
	const [q, setQ] = (0, import_react.useState)("");
	const [user, setUser] = (0, import_react.useState)("");
	const rows = db.audit.filter((a) => (!user || a.username === user) && (a.action + a.entity + a.detail + a.username).toLowerCase().includes(q.toLowerCase())).map((a) => ({ ...a }));
	const users = [...new Set(db.audit.map((a) => a.username))];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => {
				setQ("");
				setUser("");
			},
			children: "Osvježi"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => dismiss(windowId),
			children: "Zatvori"
		})] }),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cols",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Pretraživanje",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					value: q,
					onChange: setQ
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Korisnik",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
					value: user,
					onChange: setUser,
					options: [{
						value: "",
						label: "Svi"
					}, ...users.map((u) => ({
						value: u,
						label: u
					}))]
				})
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grow",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
				columns: [
					{
						key: "t",
						title: "Vrijeme",
						value: (r) => fmtDateTime(r.at)
					},
					{
						key: "u",
						title: "Korisnik",
						value: (r) => r.username
					},
					{
						key: "a",
						title: "Radnja",
						value: (r) => r.action
					},
					{
						key: "e",
						title: "Entitet",
						value: (r) => r.entity
					},
					{
						key: "i",
						title: "ID",
						value: (r) => r.entityId
					},
					{
						key: "d",
						title: "Opis",
						value: (r) => r.detail
					}
				],
				rows
			})
		})]
	});
}
function FrmClinicMain({ windowId }) {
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
		location: c.location
	}));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => useWm.getState().open("frmWaitingRoom"),
				children: "Čekaonica"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => useWm.getState().open("frmAppointmentList"),
				children: "Dnevni raspored"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => useWm.getState().open("frmPatientAdmission"),
				children: "Prijem pacijenta"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => dismiss(windowId),
				children: "Zatvori"
			})
		] }),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
			columns: [
				{
					key: "n",
					title: "Ambulanta",
					value: (r) => r.name
				},
				{
					key: "o",
					title: "Odjel",
					value: (r) => r.dept
				},
				{
					key: "c",
					title: "Čeka",
					value: (r) => r.waiting
				},
				{
					key: "z",
					title: "Završeno danas",
					value: (r) => r.done
				},
				{
					key: "l",
					title: "Lokacija",
					value: (r) => r.location
				}
			],
			rows,
			onOpen: (r) => useWm.getState().open("frmWaitingRoom", { clinicId: r.id })
		})
	});
}
function FrmWaitingRoom({ windowId, params }) {
	const db = useDb();
	const session = useSession();
	const [clinicId, setClinicId] = (0, import_react.useState)(params.clinicId || session?.role === "lijecnik" ? "" : "");
	const [status, setStatus] = (0, import_react.useState)("");
	const [sel, setSel] = (0, import_react.useState)(null);
	const [errors, setErrors] = (0, import_react.useState)([]);
	const user = db.users.find((u) => u.id === session?.userId);
	const scope = assignedClinics(db, session);
	const clinics = db.clinics.filter((c) => c.active && inScope(scope, c.id));
	const defaultClinic = params.clinicId || user?.clinicIds[0] || clinics[0]?.id || "";
	const [clinic, setClinic] = (0, import_react.useState)(defaultClinic);
	const rows = db.visits.filter((v) => {
		if (!inScope(scope, v.clinicId)) return false;
		if (session?.role === "lijecnik" && v.doctorId !== session.employeeId) return false;
		if (clinic && v.clinicId !== clinic) return false;
		if (status) return v.status === status;
		return v.status === "čeka" || v.status === "u tijeku";
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				primary: true,
				disabled: !sel,
				onClick: () => void run(setErrors, async () => {
					if (!sel) return;
					const v = db.visits.find((x) => x.id === sel);
					if (!v) return;
					if (v.status === "čeka") useBis.getState().setVisitStatus(sel, "u tijeku");
					useWm.getState().open("frmMedicalExamination", {
						visitId: v.id,
						patientId: v.patientId
					});
				}),
				children: "Primi pacijenta"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: !sel,
				onClick: () => {
					const v = db.visits.find((x) => x.id === sel);
					if (v) useWm.getState().open("frmPatientCard", { patientId: v.patientId }, `Karton — ${patName(db, v.patientId)}`);
				},
				children: "Otvori karton"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: !sel,
				onClick: () => void run(setErrors, async () => {
					const id = await useWm.getState().openModal("frmSelectDoctor");
					if (id && sel) useBis.getState().assignVisitDoctor(sel, id);
				}),
				children: "Dodijeli liječniku"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: !sel,
				onClick: () => void run(setErrors, async () => {
					if (!sel) return;
					useBis.getState().setVisitStatus(sel, "završeno");
					await saved("Pacijent je otpušten iz ove ambulante.");
					setSel(null);
				}),
				children: "Otpusti"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => useWm.getState().setStatus("Čekaonica je osvježena."),
				children: "Osvježi"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => useWm.getState().open("frmReportAmbulatory"),
				children: "Ispis"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => dismiss(windowId),
				children: "Zatvori"
			})
		] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			(() => {
				const picked = db.visits.find((v) => v.id === sel);
				return picked && picked.referralLater && !picked.referralId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Čeka se uputnica. REF se upisuje u kartonu pacijenta, kartica Iskorištene uputnice. Pregled ostaje ovaj isti. Otpust iz čekaonice nije moguć dok REF nije upisan." }) : null;
			})(),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cols",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Ambulanta",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
						value: clinic,
						onChange: setClinic,
						options: [{
							value: "",
							label: "Sve moje ambulante"
						}, ...clinics.map((c) => ({
							value: c.id,
							label: c.name
						}))]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Status",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
						value: status,
						onChange: setStatus,
						options: [{
							value: "",
							label: "Aktivni"
						}, ...[
							"čeka",
							"u tijeku",
							"završeno",
							"otkazano"
						].map((s) => ({
							value: s,
							label: s
						}))]
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grow",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
					columns: [
						{
							key: "n",
							title: "R.br.",
							value: (r) => rows.findIndex((x) => x.id === r.id) + 1
						},
						{
							key: "p",
							title: "Pacijent",
							value: (r) => patName(db, r.patientId)
						},
						{
							key: "d",
							title: "Datum rođenja",
							value: (r) => fmtDate(db.patients.find((p) => p.id === r.patientId)?.birthDate)
						},
						{
							key: "v",
							title: "Vrijeme prijema",
							value: (r) => `${fmtDate(r.date)} ${r.time}`
						},
						{
							key: "r",
							title: "Razlog dolaska",
							value: (r) => r.reason
						},
						{
							key: "l",
							title: "Liječnik",
							value: (r) => empName(db, r.doctorId)
						},
						{
							key: "s",
							title: "Status",
							value: (r) => r.referralLater && !r.referralId ? "čeka se uputnica" : r.status
						}
					],
					rows,
					selected: sel,
					onSelect: (r) => setSel(r.id),
					onOpen: (r) => useWm.getState().open("frmMedicalExamination", {
						visitId: r.id,
						patientId: r.patientId
					})
				})
			})
		]
	});
}
function FrmPatientAdmission({ windowId, params }) {
	const db = useDb();
	const session = useSession();
	const scope = assignedClinics(db, session);
	const clinics = db.clinics.filter((c) => c.active && inScope(scope, c.id));
	const existing = db.visits.find((v) => v.id === params.visitId);
	const [patientId, setPatientId] = (0, import_react.useState)(params.patientId ?? existing?.patientId ?? "");
	const [clinicId, setClinicId] = (0, import_react.useState)(existing?.clinicId || clinics[0]?.id || "");
	const doctors = doctorsInClinic(db, clinicId);
	const [doctorId, setDoctorId] = (0, import_react.useState)(existing?.doctorId || (session?.role === "lijecnik" ? session.employeeId : doctors[0]?.id ?? ""));
	const [date, setDate] = (0, import_react.useState)(existing?.date || todayISO());
	const [time, setTime] = (0, import_react.useState)(existing?.time || (/* @__PURE__ */ new Date()).toTimeString().slice(0, 5));
	const [reason, setReason] = (0, import_react.useState)(existing?.reason ?? "");
	const [noReferral, setNoReferral] = (0, import_react.useState)(existing?.noReferral ?? false);
	const [referralLater, setLater] = (0, import_react.useState)(existing?.referralLater ?? false);
	const [refNo, setRefNo] = (0, import_react.useState)(existing?.referralId ? db.referrals.find((r) => r.id === existing.referralId)?.refNo || existing.referralId : "");
	const [errors, setErrors] = (0, import_react.useState)([]);
	const [dirty, setDirty] = (0, import_react.useState)(false);
	useDirtyFlag(windowId, dirty);
	(0, import_react.useEffect)(() => {
		if (!doctors.some((d) => d.id === doctorId)) setDoctorId(doctors[0]?.id ?? "");
	}, [
		clinicId,
		doctors,
		doctorId
	]);
	const patient = db.patients.find((p) => p.id === patientId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			primary: true,
			onClick: () => void run(setErrors, async () => {
				if (existing) useBis.getState().updateVisit({
					id: existing.id,
					clinicId,
					doctorId,
					date,
					time,
					reason,
					noReferral,
					referralLater,
					referralRef: refNo
				});
				else useBis.getState().admitVisit({
					patientId,
					clinicId,
					doctorId,
					date,
					time,
					reason,
					noReferral,
					referralLater,
					referralRef: refNo
				});
				setDirty(false);
				await saved(existing ? "Termin je izmijenjen." : "Pacijent je upisan kod odabranog liječnika.");
				dismiss(windowId);
			}),
			children: "Spremi"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => dismiss(windowId),
			children: "Odustani"
		})] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Pacijent",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "num",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
						value: patient ? `${patient.lastName} ${patient.firstName}` : "",
						readOnly: true
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => void run(setErrors, async () => {
							const id = await useWm.getState().openModal("frmSelectPatient");
							if (id) {
								setPatientId(id);
								setDirty(true);
							}
						}),
						children: "Odaberi"
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Ambulanta",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "num",
					style: { width: "100%" },
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
						readOnly: true,
						value: db.clinics.find((c) => c.id === clinicId)?.name ?? ""
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => void useWm.getState().openModal("frmSelectClinic", { ids: clinics.map((c) => c.id).join(",") }).then((id) => {
							if (!id) return;
							setClinicId(id);
							setDirty(true);
						}),
						children: "Odaberi"
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Liječnik",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
					value: doctorId,
					onChange: (v) => {
						setDoctorId(v);
						setDirty(true);
					},
					options: doctors.length ? doctors.map((e) => ({
						value: e.id,
						label: `${e.title} ${e.lastName} ${e.firstName}`.trim()
					})) : [{
						value: "",
						label: "Nema dodijeljenog liječnika"
					}]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Datum",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					type: "date",
					value: date,
					onChange: (v) => {
						setDate(v);
						setDirty(true);
					}
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Vrijeme",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					type: "time",
					value: time,
					onChange: (v) => {
						setTime(v);
						setDirty(true);
					}
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Razlog dolaska",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
					value: reason,
					onChange: (v) => {
						setReason(v);
						setDirty(true);
					},
					rows: 3
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
				label: "Bez uputnice (npr. obiteljski liječnik)",
				checked: noReferral,
				onChange: (v) => {
					setNoReferral(v);
					if (v) setLater(false);
					setDirty(true);
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
				label: "Uputnica će se donijeti naknadno (npr. hitni prijem)",
				checked: referralLater,
				onChange: (v) => {
					setLater(v);
					if (v) setNoReferral(false);
					setDirty(true);
				}
			}),
			noReferral || referralLater ? referralLater ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Uputnica nije uz pacijenta. Pregled se radi odmah, a REF se kasnije upisuje u kartonu, na kartici Iskorištene uputnice. Pacijent se ne upisuje ponovno. Otpust iz čekaonice nije moguć dok REF nije upisan." }) : null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "REF uputnice",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "num",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
						value: refNo,
						onChange: (v) => {
							setRefNo(v);
							setDirty(true);
						}
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => {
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
						},
						children: "Učitaj"
					})]
				})
			})
		]
	});
}
function FrmAppointmentList({ windowId }) {
	const db = useDb();
	const session = useSession();
	const scope = assignedClinics(db, session);
	const clinics = db.clinics.filter((c) => c.active && inScope(scope, c.id));
	const [day, setDay] = (0, import_react.useState)(todayISO());
	const [clinic, setClinic] = (0, import_react.useState)("");
	const [sel, setSel] = (0, import_react.useState)(null);
	const [errors, setErrors] = (0, import_react.useState)([]);
	const rows = db.visits.filter((v) => {
		if (v.date !== day) return false;
		if (!inScope(scope, v.clinicId)) return false;
		if (session?.role === "lijecnik" && v.doctorId !== session.employeeId) return false;
		if (clinic && v.clinicId !== clinic) return false;
		return true;
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => useWm.getState().open("frmPatientAdmission"),
				children: "Novi termin"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: !sel,
				onClick: () => sel && useWm.getState().open("frmPatientAdmission", { visitId: sel }),
				children: "Uredi"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: !sel,
				onClick: () => void run(setErrors, async () => {
					if (!sel) return;
					useBis.getState().deleteVisit(sel);
					setSel(null);
					await saved("Termin je obrisan.");
				}),
				children: "Obriši"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: !sel,
				onClick: () => void run(setErrors, async () => {
					if (!sel) return;
					useBis.getState().setVisitStatus(sel, "otkazano");
					await saved("Termin je otkazan.");
				}),
				children: "Otkaži"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => dismiss(windowId),
				children: "Zatvori"
			})
		] }),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "split",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pane side",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonthCal, {
					value: day,
					onChange: setDay
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Ambulanta",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
						value: clinic,
						onChange: setClinic,
						options: [{
							value: "",
							label: "Sve"
						}, ...clinics.map((c) => ({
							value: c.id,
							label: c.name
						}))]
					})
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pane",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
					columns: [
						{
							key: "v",
							title: "Vrijeme",
							value: (r) => r.time
						},
						{
							key: "p",
							title: "Pacijent",
							value: (r) => patName(db, r.patientId)
						},
						{
							key: "a",
							title: "Ambulanta",
							value: (r) => db.clinics.find((c) => c.id === r.clinicId)?.name ?? ""
						},
						{
							key: "l",
							title: "Liječnik",
							value: (r) => empName(db, r.doctorId)
						},
						{
							key: "s",
							title: "Status",
							value: (r) => r.status
						},
						{
							key: "r",
							title: "Razlog",
							value: (r) => r.reason
						}
					],
					rows,
					selected: sel,
					onSelect: (r) => setSel(r.id),
					onOpen: (r) => useWm.getState().open("frmPatientAdmission", { visitId: r.id })
				})
			})]
		})]
	});
}
function FrmDoctorWorkspace({ windowId }) {
	const db = useDb();
	const session = useSession();
	const today = todayISO();
	const mine = db.visits.filter((v) => v.doctorId === session?.employeeId && v.date === today && (v.status === "čeka" || v.status === "u tijeku"));
	const exams = db.examinations.filter((e) => e.doctorId === session?.employeeId).slice(0, 20);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => useWm.getState().open("frmWaitingRoom"),
				children: "Čekaonica"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => useWm.getState().open("frmReportTemplates"),
				children: "Predlošci"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => dismiss(windowId),
				children: "Zatvori"
			})
		] }),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GB, {
			title: "Današnji pacijenti — " + (session?.displayName ?? ""),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
				columns: [
					{
						key: "t",
						title: "Vrijeme",
						value: (r) => r.time
					},
					{
						key: "p",
						title: "Pacijent",
						value: (r) => patName(db, r.patientId)
					},
					{
						key: "s",
						title: "Status",
						value: (r) => r.referralLater && !r.referralId ? "čeka se uputnica" : r.status
					},
					{
						key: "r",
						title: "Razlog",
						value: (r) => r.reason
					}
				],
				rows: mine,
				onOpen: (r) => useWm.getState().open("frmMedicalExamination", {
					visitId: r.id,
					patientId: r.patientId
				})
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GB, {
			title: "Moji nalazi",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
				columns: [
					{
						key: "n",
						title: "Protokol",
						value: (r) => r.number
					},
					{
						key: "d",
						title: "Datum",
						value: (r) => fmtDateTime(r.at)
					},
					{
						key: "p",
						title: "Pacijent",
						value: (r) => patName(db, r.patientId)
					},
					{
						key: "s",
						title: "Status",
						value: (r) => r.status
					}
				],
				rows: exams,
				onOpen: (r) => useWm.getState().open("frmMedicalReport", { examinationId: r.id })
			})
		})]
	});
}
function FrmMedicalExamination({ windowId, params }) {
	const db = useDb();
	const session = useSession();
	const visit = db.visits.find((v) => v.id === params.visitId);
	const existing = db.examinations.find((e) => e.id === (params.examinationId || visit?.examinationId));
	const patientId = params.patientId || visit?.patientId || existing?.patientId || "";
	const patient = db.patients.find((p) => p.id === patientId);
	const scope = assignedClinics(db, session);
	const clinicChoices = db.clinics.filter((c) => c.active && (session?.role === "administrator" || inScope(scope, c.id)));
	const lockedDoctor = session?.role === "lijecnik";
	const [doctorId, setDoctorId] = (0, import_react.useState)(lockedDoctor ? session?.employeeId || "" : existing?.doctorId || visit?.doctorId || "");
	const [clinicId, setClinicId] = (0, import_react.useState)(existing?.clinicId || visit?.clinicId || clinicChoices[0]?.id || "");
	const [presentIllness, setPresent] = (0, import_react.useState)(existing?.presentIllness ?? "");
	const [pastIllness, setPast] = (0, import_react.useState)(existing?.pastIllness ?? "");
	const [allergies, setAll] = (0, import_react.useState)(existing?.allergies ?? "");
	const [familyHistory, setFam] = (0, import_react.useState)(existing?.familyHistory ?? "");
	const [clinicalFinding, setFind] = (0, import_react.useState)(existing?.clinicalFinding ?? "");
	const [clinicalNotes, setNotes] = (0, import_react.useState)(existing?.clinicalNotes ?? "");
	const [therapyText, setThText] = (0, import_react.useState)(existing?.therapyText ?? "");
	const [recommendation, setRec] = (0, import_react.useState)(existing?.recommendation ?? "");
	const [examId, setExamId] = (0, import_react.useState)(existing?.id ?? "");
	const [dx, setDx] = (0, import_react.useState)(() => db.diagnoses.filter((d) => d.examinationId && d.examinationId === (existing?.id ?? "")).map((d) => ({
		code: d.mkbCode,
		name: d.name,
		type: d.type === "sporedna" ? "sporedna" : "glavna"
	})));
	const [drafts, setDrafts] = (0, import_react.useState)([]);
	const [drug, setDrug] = (0, import_react.useState)({
		atcCode: "",
		drugName: "",
		dose: "",
		route: "per os",
		frequency: "",
		times: "",
		startDate: todayISO(),
		endDate: ""
	});
	const [mkbQ, setMkbQ] = (0, import_react.useState)("");
	const [labPick, setLabPick] = (0, import_react.useState)("");
	const [errors, setErrors] = (0, import_react.useState)([]);
	const [dirty, setDirty] = (0, import_react.useState)(false);
	useDirtyFlag(windowId, dirty);
	const mark = () => setDirty(true);
	const number = existing?.number || (examId ? db.examinations.find((e) => e.id === examId)?.number : "novi");
	const templates = db.templates.filter((t) => t.shared || t.ownerId === session?.employeeId);
	async function save(status, print) {
		await run(setErrors, async () => {
			const id = useBis.getState().saveExamination({
				id: examId || void 0,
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
				therapies: drafts
			});
			setExamId(id);
			setDrafts([]);
			setDirty(false);
			await saved(status === "završen" ? "Nalaz je završen." : "Nacrt nalaza je spremljen.");
			if (print) useWm.getState().open("frmPrintPreview", {
				kind: "exam",
				id
			});
		});
	}
	if (!patient) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Odaberite pacijenta." }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
		onClick: () => dismiss(windowId),
		children: "Zatvori"
	})] });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				primary: true,
				onClick: () => void save("završen", false),
				children: "Spremi nalaz"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => void save("završen", true),
				children: "Spremi i ispiši"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => void save("nacrt", false),
				children: "Spremi nacrt"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => useWm.getState().open("frmReportTemplates"),
				children: "Predlošci"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => useWm.getState().open("frmReferralCreate", {
					patientId,
					fromDoctorId: doctorId,
					fromClinicId: clinicId
				}),
				children: "Uputnica"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => useWm.getState().open("frmHospitalAdmission", {
					patientId,
					doctorId,
					diagnosisCode: dx[0]?.code ?? "",
					diagnosisName: dx[0]?.name ?? ""
				}),
				children: "Hospitalizacija"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => dismiss(windowId),
				children: "Odustani"
			})
		] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "idbar",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
						patient.lastName,
						" ",
						patient.firstName
					] }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["JMBG ", patient.jmbg] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: fmtDate(patient.birthDate) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Broj protokola: ", number === "novi" ? "dodjeljuje se pri spremanju (XXXX/GG)" : number] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cols",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Datum i vrijeme",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
							value: existing ? fmtDateTime(existing.at) : fmtDateTime((/* @__PURE__ */ new Date()).toISOString()),
							readOnly: true
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Liječnik",
						children: lockedDoctor ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
							value: empName(db, doctorId),
							readOnly: true
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
							value: doctorId,
							onChange: (v) => {
								setDoctorId(v);
								mark();
							},
							options: [{
								value: "",
								label: "— odaberite —"
							}, ...doctorsInClinic(db, clinicId).map((e) => ({
								value: e.id,
								label: `${e.title} ${e.lastName} ${e.firstName}`.trim()
							}))]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Ambulanta",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "num",
							style: { width: "100%" },
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
								readOnly: true,
								value: db.clinics.find((c) => c.id === clinicId)?.name ?? ""
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
								onClick: () => void useWm.getState().openModal("frmSelectClinic", { ids: clinicChoices.map((c) => c.id).join(",") }).then((id) => {
									if (id) {
										setClinicId(id);
										if (!lockedDoctor) setDoctorId("");
										mark();
									}
								}),
								children: "Odaberi"
							})]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Predložak",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
							value: "",
							onChange: (id) => {
								const t = templates.find((x) => x.id === id);
								if (!t) return;
								setPresent((p) => p ? p + "\n" + t.body : t.body);
								mark();
							},
							options: [{
								value: "",
								label: "Umetni predložak…"
							}, ...templates.map((t) => ({
								value: t.id,
								label: t.name
							}))]
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GB, {
				title: "Anamneza",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Sadašnja bolest",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
							value: presentIllness,
							onChange: (v) => {
								setPresent(v);
								mark();
							}
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Ranije bolesti",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
							value: pastIllness,
							onChange: (v) => {
								setPast(v);
								mark();
							}
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Alergije",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
							value: allergies,
							onChange: (v) => {
								setAll(v);
								mark();
							},
							rows: 2
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Obiteljska anamneza",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
							value: familyHistory,
							onChange: (v) => {
								setFam(v);
								mark();
							},
							rows: 2
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GB, {
				title: "Klinički nalaz",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
					value: clinicalFinding,
					onChange: (v) => {
						setFind(v);
						mark();
					},
					rows: 4
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Dodatne napomene",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
						value: clinicalNotes,
						onChange: (v) => {
							setNotes(v);
							mark();
						},
						rows: 2
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GB, {
				title: "Dijagnoze",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Pretraživanje MKB-10",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
							value: mkbQ,
							onChange: setMkbQ
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => void run(setErrors, async () => {
							const codes = await useWm.getState().openModal("frmDiagnosisSelection");
							if (!codes) return;
							const add = codes.split(",").filter(Boolean).map((code) => {
								const m = db.mkb.find((x) => x.code === code);
								return m ? {
									code: m.code,
									name: m.name,
									type: "glavna"
								} : null;
							}).filter((x) => !!x);
							setDx((d) => {
								const have = new Set(d.map((x) => x.code));
								return [...d, ...add.filter((a) => !have.has(a.code))];
							});
							mark();
						}),
						children: "Odaberi dijagnozu"
					}),
					mkbQ.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
						columns: [{
							key: "c",
							title: "Šifra",
							value: (r) => r.code
						}, {
							key: "n",
							title: "Naziv",
							value: (r) => r.name
						}],
						rows: db.mkb.filter((m) => (m.code + m.name).toLowerCase().includes(mkbQ.toLowerCase())).slice(0, 8).map((m) => ({
							id: m.code,
							...m
						})),
						onOpen: (r) => {
							setDx((d) => d.some((x) => x.code === r.code) ? d : [...d, {
								code: r.code,
								name: r.name,
								type: d.length ? "sporedna" : "glavna"
							}]);
							mark();
						}
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
						columns: [
							{
								key: "c",
								title: "Šifra",
								value: (r) => r.code
							},
							{
								key: "n",
								title: "Naziv",
								value: (r) => r.name
							},
							{
								key: "t",
								title: "Vrsta",
								value: (r) => r.type
							}
						],
						rows: dx.map((d) => ({
							id: d.code,
							...d
						})),
						onOpen: (r) => setDx((d) => d.filter((x) => x.code !== r.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "hint",
						children: "Dvostruki klik na odabranu dijagnozu uklanja je."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GB, {
				title: "Terapija",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
						value: therapyText,
						onChange: (v) => {
							setThText(v);
							mark();
						},
						rows: 3
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "cols",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Lijek",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
									value: drug.drugName,
									onChange: (v) => setDrug({
										...drug,
										drugName: v
									})
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Doza",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
									value: drug.dose,
									onChange: (v) => setDrug({
										...drug,
										dose: v
									})
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Put",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
									value: drug.route,
									onChange: (v) => setDrug({
										...drug,
										route: v
									}),
									options: [
										"per os",
										"i.v.",
										"i.m.",
										"s.c.",
										"inhalacija",
										"lokalno"
									].map((v) => ({
										value: v,
										label: v
									}))
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Učestalost",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
									value: drug.frequency,
									onChange: (v) => setDrug({
										...drug,
										frequency: v
									})
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => void run(setErrors, async () => {
							const code = await useWm.getState().openModal("frmSelectMedication");
							if (!code) return;
							const atc = db.atc.find((a) => a.code === code);
							if (atc) setDrug((d) => ({
								...d,
								atcCode: atc.code,
								drugName: atc.name
							}));
						}),
						children: "Odaberi iz ATC šifrarnika"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => {
							if (!drug.drugName.trim()) {
								setErrors(["Upišite naziv lijeka."]);
								return;
							}
							setDrafts((d) => [...d, drug]);
							setThText((t) => (t ? t + "\n" : "") + `${drug.drugName} ${drug.dose}, ${drug.route}, ${drug.frequency}`.trim());
							setDrug({
								atcCode: "",
								drugName: "",
								dose: "",
								route: "per os",
								frequency: "",
								times: "",
								startDate: todayISO(),
								endDate: ""
							});
							mark();
						},
						children: "Dodaj lijek"
					}),
					drafts.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Za spremiti: ", drafts.map((d) => d.drugName).join(", ")] }) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GB, {
				title: "Preporuka",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
					value: recommendation,
					onChange: (v) => {
						setRec(v);
						mark();
					},
					rows: 3
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GB, {
				title: "Laboratorij",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Nalaz pacijenta",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
							value: labPick,
							onChange: setLabPick,
							options: [{
								value: "",
								label: "— odaberite laboratorijski nalaz —"
							}, ...db.labRequests.filter((r) => r.patientId === patientId && (r.status === "završen" || r.status === "poslan")).map((r) => ({
								value: r.id,
								label: `${r.id} · ${fmtDate(r.at)} · ${r.status}`
							}))]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => {
							const line = labFindingLine(db, labPick);
							if (!line) {
								setErrors(["Odabrani laboratorijski nalaz nema upisanih rezultata."]);
								return;
							}
							setFind((v) => v.trim() ? `${v.trim()}\n${line}` : line);
							mark();
							setErrors([]);
						},
						children: "Uvedi u trenutni klinički nalaz"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => useWm.getState().open("frmLaboratoryRequestDetails", {
							patientId,
							doctorId
						}),
						children: "Novi laboratorijski zahtjev"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
						columns: [
							{
								key: "i",
								title: "Zahtjev",
								value: (r) => r.id
							},
							{
								key: "s",
								title: "Status",
								value: (r) => r.status
							},
							{
								key: "d",
								title: "Datum",
								value: (r) => fmtDateTime(r.at)
							}
						],
						rows: db.labRequests.filter((r) => r.patientId === patientId),
						onOpen: (r) => useWm.getState().open("frmLaboratoryResults", { requestId: r.id })
					})
				]
			})
		]
	});
}
function FrmMedicalReport({ windowId, params }) {
	const db = useDb();
	const e = db.examinations.find((x) => x.id === params.examinationId);
	if (!e) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Nalaz nije pronađen." }) });
	const dx = db.diagnoses.filter((d) => d.examinationId === e.id);
	const role = useSession()?.role;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			role && can(role, "clinic.exam") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => useWm.getState().open("frmMedicalExamination", {
					examinationId: e.id,
					patientId: e.patientId,
					visitId: e.visitId
				}),
				children: "Uredi"
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => useWm.getState().open("frmPrintPreview", {
					kind: "exam",
					id: e.id
				}),
				children: "Ispis"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => useWm.getState().open("frmPatientCard", { patientId: e.patientId }),
				children: "Karton"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => dismiss(windowId),
				children: "Zatvori"
			})
		] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "idbar",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: patName(db, e.patientId) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: e.number }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: fmtDateTime(e.at) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: empName(db, e.doctorId) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: e.status })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GB, {
				title: "Anamneza",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					style: { whiteSpace: "pre-wrap" },
					children: e.presentIllness
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GB, {
				title: "Ranije bolesti",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					style: { whiteSpace: "pre-wrap" },
					children: e.pastIllness || "—"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GB, {
				title: "Alergije",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: e.allergies || "—" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GB, {
				title: "Klinički nalaz",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					style: { whiteSpace: "pre-wrap" },
					children: e.clinicalFinding
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GB, {
				title: "Dijagnoze",
				children: dx.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					d.mkbCode,
					" ",
					d.name,
					" (",
					d.type,
					")"
				] }, d.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GB, {
				title: "Terapija",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					style: { whiteSpace: "pre-wrap" },
					children: e.therapyText || "—"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GB, {
				title: "Preporuka",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					style: { whiteSpace: "pre-wrap" },
					children: e.recommendation || "—"
				})
			})
		]
	});
}
function FrmReferralManagement({ windowId }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReferralTable, { windowId });
}
function FrmReferralList({ windowId, params }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReferralTable, {
		windowId,
		patientId: params.patientId
	});
}
function ReferralTable({ windowId, patientId }) {
	const db = useDb();
	const [status, setStatus] = (0, import_react.useState)("");
	const [sel, setSel] = (0, import_react.useState)(null);
	const rows = db.referrals.filter((r) => (!patientId || r.patientId === patientId) && (!status || r.status === status));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => useWm.getState().open("frmReferralCreate", { patientId: patientId ?? "" }),
				children: "Nova"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: !sel,
				onClick: () => sel && useWm.getState().open("frmReferralDetails", { referralId: sel }),
				children: "Pregled"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: !sel,
				onClick: () => sel && useWm.getState().open("frmReferralPrint", { referralId: sel }),
				children: "Ispis"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => dismiss(windowId),
				children: "Zatvori"
			})
		] }),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
			label: "Status",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
				value: status,
				onChange: setStatus,
				options: [
					{
						value: "",
						label: "Sve"
					},
					{
						value: "izdana",
						label: "Izdana"
					},
					{
						value: "realizirana",
						label: "Realizirana"
					},
					{
						value: "otkazana",
						label: "Otkazana"
					}
				]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
			columns: [
				{
					key: "i",
					title: "Broj",
					value: (r) => r.id
				},
				{
					key: "p",
					title: "Pacijent",
					value: (r) => patName(db, r.patientId)
				},
				{
					key: "d",
					title: "Datum",
					value: (r) => fmtDateTime(r.issuedAt)
				},
				{
					key: "o",
					title: "Odjel",
					value: (r) => db.departments.find((d) => d.id === r.toDepartmentId)?.name ?? ""
				},
				{
					key: "l",
					title: "Uputio",
					value: (r) => empName(db, r.fromDoctorId)
				},
				{
					key: "s",
					title: "Status",
					value: (r) => r.status
				}
			],
			rows,
			selected: sel,
			onSelect: (r) => setSel(r.id),
			onOpen: (r) => useWm.getState().open("frmReferralDetails", { referralId: r.id })
		})]
	});
}
function FrmReferralCreate({ windowId, params }) {
	const db = useDb();
	const session = useSession();
	const existing = db.referrals.find((r) => r.id === params.referralId);
	const mine = assignedClinics(db, session);
	const myClinics = db.clinics.filter((c) => c.active && (session?.role === "administrator" || inScope(mine, c.id)));
	const [patientId, setPatientId] = (0, import_react.useState)(params.patientId || existing?.patientId || "");
	const fromDoctorId = session?.role === "lijecnik" ? session.employeeId : existing?.fromDoctorId || session?.employeeId || "";
	const [fromClinicId, setClinic] = (0, import_react.useState)(params.fromClinicId || existing?.fromClinicId || myClinics[0]?.id || "");
	const [kind, setKind] = (0, import_react.useState)(existing?.kind || "ambulanta");
	const [toDepartmentId, setDept] = (0, import_react.useState)(existing?.toDepartmentId || "");
	const [toKlinikaId, setKlinika] = (0, import_react.useState)(db.departments.find((d) => d.id === existing?.toDepartmentId)?.klinikaId || "");
	const [toClinicId, setToClinic] = (0, import_react.useState)(existing?.toClinicId || "");
	const [toDoctorId, setTo] = (0, import_react.useState)(existing?.toDoctorId || "");
	const [reason, setReason] = (0, import_react.useState)(existing?.reason || "");
	const [diagnosisCode, setCode] = (0, import_react.useState)(params.diagnosisCode || existing?.diagnosisCode || "");
	const [diagnosisName, setName] = (0, import_react.useState)(params.diagnosisName || existing?.diagnosisName || "");
	const [note, setNote] = (0, import_react.useState)(existing?.note || "");
	const [errors, setErrors] = (0, import_react.useState)([]);
	const [dirty, setDirty] = (0, import_react.useState)(false);
	useDirtyFlag(windowId, dirty);
	const patient = db.patients.find((p) => p.id === patientId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				primary: true,
				onClick: () => void run(setErrors, async () => {
					const id = useBis.getState().saveReferral({
						id: existing?.id,
						patientId,
						fromDoctorId,
						fromClinicId,
						toDepartmentId: kind === "hospitalizacija" ? toDepartmentId : "",
						toClinicId: kind === "ambulanta" ? toClinicId : "",
						toDoctorId,
						reason,
						diagnosisCode,
						diagnosisName,
						note,
						kind
					});
					setDirty(false);
					await saved("Uputnica je spremljena.");
					dismiss(windowId);
					useWm.getState().open("frmReferralPrint", { referralId: id });
				}),
				children: "Spremi"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => existing && useWm.getState().open("frmReferralPrint", { referralId: existing.id }),
				disabled: !existing,
				children: "Ispiši"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => existing && useWm.getState().open("frmReferralDetails", { referralId: existing.id }),
				disabled: !existing,
				children: "Pregled"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => dismiss(windowId),
				children: "Odustani"
			})
		] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Pacijent",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "num",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
						value: patient ? `${patient.lastName} ${patient.firstName}` : "",
						readOnly: true
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => void useWm.getState().openModal("frmSelectPatient").then((id) => id && (setPatientId(id), setDirty(true))),
						children: "Odaberi"
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Liječnik koji upućuje",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					value: empName(db, fromDoctorId),
					readOnly: true
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Ambulanta",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "num",
					style: { width: "100%" },
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
						readOnly: true,
						value: db.clinics.find((c) => c.id === fromClinicId)?.name ?? ""
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => void useWm.getState().openModal("frmSelectClinic", { ids: myClinics.map((c) => c.id).join(",") }).then((id) => {
							if (id) {
								setClinic(id);
								setDirty(true);
							}
						}),
						children: "Odaberi"
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Vrsta",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radios, {
					name: "refkind" + windowId,
					value: kind,
					onChange: (v) => {
						setKind(v);
						setDirty(true);
					},
					options: [{
						value: "ambulanta",
						label: "Ambulantna"
					}, {
						value: "hospitalizacija",
						label: "Za hospitalizaciju"
					}]
				})
			}),
			kind === "ambulanta" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Odredišna ambulanta",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "num",
					style: { width: "100%" },
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
						readOnly: true,
						value: db.clinics.find((c) => c.id === toClinicId)?.name ?? ""
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => void useWm.getState().openModal("frmSelectClinic").then((id) => {
							if (id) {
								setToClinic(id);
								setTo("");
								setDirty(true);
							}
						}),
						children: "Odaberi"
					})]
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Klinika",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "num",
					style: { width: "100%" },
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
						readOnly: true,
						value: db.klinike.find((k) => k.id === toKlinikaId)?.name ?? ""
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => void useWm.getState().openModal("frmSelectKlinika").then((id) => {
							if (id) {
								setKlinika(id);
								setDept("");
								setTo("");
								setDirty(true);
							}
						}),
						children: "Odaberi"
					})]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Odredišni odjel",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "num",
					style: { width: "100%" },
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
						readOnly: true,
						value: db.departments.find((d) => d.id === toDepartmentId)?.name ?? ""
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						disabled: !toKlinikaId,
						onClick: () => void useWm.getState().openModal("frmSelectDepartment", { klinikaId: toKlinikaId }).then((id) => {
							if (id) {
								setDept(id);
								setTo("");
								setDirty(true);
							}
						}),
						children: "Odaberi"
					})]
				})
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Odredišni liječnik (nije obavezan)",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
					value: toDoctorId,
					onChange: (v) => {
						setTo(v);
						setDirty(true);
					},
					options: [{
						value: "",
						label: "— bez odredišnog liječnika —"
					}, ...(kind === "ambulanta" && toClinicId ? doctorsInClinic(db, toClinicId) : toDepartmentId ? doctorsInDept(db, toDepartmentId) : []).map((e) => ({
						value: e.id,
						label: empName(db, e.id)
					}))]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Dijagnoza",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "num",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
						value: diagnosisCode ? `${diagnosisCode} ${diagnosisName}` : "",
						readOnly: true
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => void useWm.getState().openModal("frmSelectDiagnosis").then((code) => {
							if (!code) return;
							const m = db.mkb.find((x) => x.code === code);
							if (m) {
								setCode(m.code);
								setName(m.name);
								setDirty(true);
							}
						}),
						children: "MKB"
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Razlog upućivanja",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
					value: reason,
					onChange: (v) => {
						setReason(v);
						setDirty(true);
					}
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Napomena",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
					value: note,
					onChange: (v) => {
						setNote(v);
						setDirty(true);
					},
					rows: 2
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Datum izdavanja",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					value: existing ? fmtDateTime(existing.issuedAt) : "bit će upisan pri spremanju",
					readOnly: true
				})
			})
		]
	});
}
function FrmReferralDetails({ windowId, params }) {
	const db = useDb();
	const r = db.referrals.find((x) => x.id === params.referralId);
	const [errors, setErrors] = (0, import_react.useState)([]);
	if (!r) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Uputnica nije pronađena." }) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => useWm.getState().open("frmReferralCreate", { referralId: r.id }),
				children: "Uredi"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => useWm.getState().open("frmReferralPrint", { referralId: r.id }),
				children: "Ispis"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => void run(setErrors, async () => {
					useBis.getState().setReferralStatus(r.id, "realizirana");
					await saved("Uputnica je realizirana.");
				}),
				children: "Realiziraj"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => void run(setErrors, async () => {
					useBis.getState().setReferralStatus(r.id, "otkazana");
					await saved("Uputnica je otkazana.");
				}),
				children: "Otkaži"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => dismiss(windowId),
				children: "Zatvori"
			})
		] }),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GB, {
			title: r.id,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Pacijent: ", patName(db, r.patientId)] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Datum: ", fmtDateTime(r.issuedAt)] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					"Upućuje: ",
					empName(db, r.fromDoctorId),
					" · REF ",
					r.refNo || r.id
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Vrsta: ", r.kind || "ambulanta"] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Ambulanta: ", db.clinics.find((c) => c.id === r.fromClinicId)?.name ?? "—"] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Odredište: ", r.toClinicId ? db.clinics.find((c) => c.id === r.toClinicId)?.name ?? "—" : db.departments.find((d) => d.id === r.toDepartmentId)?.name ?? "—"] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Liječnik: ", r.toDoctorId ? empName(db, r.toDoctorId) : "—"] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					"Dijagnoza: ",
					r.diagnosisCode,
					" ",
					r.diagnosisName
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Status: ", r.status] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					style: { whiteSpace: "pre-wrap" },
					children: ["Razlog: ", r.reason]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Napomena: ", r.note || "—"] })
			]
		})]
	});
}
function FrmReferralPrint({ params }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PrintHost, {
		kind: "referral",
		id: params.referralId ?? ""
	});
}
function PrintHost({ kind, id }) {
	(0, import_react.useMemo)(() => null, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			primary: true,
			onClick: () => useWm.getState().open("frmPrintPreview", {
				kind,
				id
			}),
			children: "Otvori pregled ispisa"
		}),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
			"Ispis obrasca ",
			kind,
			" ",
			id,
			". Otvorite pregled za papir A4."
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => useWm.getState().open("frmPrintPreview", {
				kind,
				id
			}),
			children: "Pregled"
		})]
	});
}
function localStamp(d = /* @__PURE__ */ new Date()) {
	const p = (n) => String(n).padStart(2, "0");
	return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}
function toLocal(iso) {
	if (!iso) return localStamp();
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return iso.slice(0, 16);
	return localStamp(d);
}
var ROUTES = [
	"per os",
	"i.v.",
	"i.m.",
	"s.c.",
	"inhalacija",
	"lokalno"
];
function FrmHospitalizationMain({ windowId, params }) {
	const db = useDb();
	const h = db.hospitalizations.find((x) => x.id === params.hospitalizationId);
	const open = useWm.getState().open;
	if (!h) {
		const rows = db.hospitalizations;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
			commands: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => dismiss(windowId),
				children: "Zatvori"
			}),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Odaberite hospitalizaciju ili otvorite prijem." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "cmdbar",
					style: {
						border: "none",
						padding: "4px 0"
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						primary: true,
						onClick: () => open("frmHospitalAdmission"),
						children: "Novi prijem"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => open("frmHospitalizedPatients"),
						children: "Trenutačno hospitalizirani"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grow",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
						columns: [
							{
								key: "p",
								title: "Pacijent",
								value: (r) => patName(db, r.patientId)
							},
							{
								key: "o",
								title: "Odjel",
								value: (r) => deptName(db, r.departmentId)
							},
							{
								key: "k",
								title: "Krevet",
								value: (r) => `${roomName(db, r.roomId)}/${bedName(db, r.bedId)}`
							},
							{
								key: "d",
								title: "Prijem",
								value: (r) => fmtDateTime(r.admittedAt)
							},
							{
								key: "s",
								title: "Status",
								value: (r) => r.status
							}
						],
						rows,
						onOpen: (r) => open("frmHospitalizationMain", { hospitalizationId: r.id }, `Hospitalizacija — ${patName(db, r.patientId)}`)
					})
				})
			]
		});
	}
	const pid = h.patientId;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => dismiss(windowId),
			children: "Zatvori"
		}),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "idbar",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: patName(db, pid) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					h.id,
					" · ",
					h.status,
					" · prijem ",
					fmtDateTime(h.admittedAt)
				] })] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GB, {
				title: "Smještaj",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						deptName(db, h.departmentId),
						" · soba ",
						roomName(db, h.roomId),
						" · krevet ",
						bedName(db, h.bedId)
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Liječnik: ", empName(db, h.doctorId)] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						"Dijagnoza: ",
						h.diagnosisCode,
						" ",
						h.diagnosisName
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Razlog: ", h.reason] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Uputnica: ", h.referralId ? db.referrals.find((r) => r.id === h.referralId)?.refNo || h.referralId : "nije upisana — otpust nije moguć"] }),
					h.note ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Napomena: ", h.note] }) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cmdbar",
				style: { border: "none" },
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => open("frmPatientCard", { patientId: pid }),
						children: "Karton"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => open("frmTemperatureChart", { hospitalizationId: h.id }),
						children: "Temperaturna lista"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => open("frmVitalSignsEntry", { hospitalizationId: h.id }),
						children: "Vitalni znakovi"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => open("frmTherapyManagement", {
							patientId: pid,
							hospitalizationId: h.id
						}),
						children: "Terapije"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => open("frmTherapyAdministration", { hospitalizationId: h.id }),
						children: "Primjena"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => open("frmDailyReport", { hospitalizationId: h.id }),
						children: "Dnevno izvješće"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => open("frmBedAssignment", { hospitalizationId: h.id }),
						children: "Premjesti krevet / odjel"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => open("frmConsult", { hospitalizationId: h.id }),
						children: "Konzilijarni pregledi"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => open("frmDischargeSummary", { hospitalizationId: h.id }),
						children: "Otpusno pismo"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => open("frmPatientDischarge", { hospitalizationId: h.id }),
						children: "Otpust"
					})
				]
			})
		]
	});
}
function FrmHospitalAdmission({ windowId, params }) {
	const db = useDb();
	const session = useSession();
	const [patientId, setPatientId] = (0, import_react.useState)(params.patientId ?? "");
	const [klinikaId, setKlinikaId] = (0, import_react.useState)(db.departments.find((d) => d.id === (db.departments.find((x) => x.active && x.code !== "LAB")?.id ?? ""))?.klinikaId ?? db.klinike[0]?.id ?? "");
	const [departmentId, setDepartmentId] = (0, import_react.useState)(db.departments.find((d) => d.active && d.code !== "LAB")?.id ?? "");
	const [doctorId, setDoctorId] = (0, import_react.useState)(params.doctorId || (session?.role === "lijecnik" ? session.employeeId : ""));
	const [roomId, setRoomId] = (0, import_react.useState)("");
	const [bedId, setBedId] = (0, import_react.useState)("");
	const [reason, setReason] = (0, import_react.useState)("");
	const [diagnosisCode, setDiagnosisCode] = (0, import_react.useState)(params.diagnosisCode ?? "");
	const [diagnosisName, setDiagnosisName] = (0, import_react.useState)(params.diagnosisName ?? "");
	const [note, setNote] = (0, import_react.useState)("");
	const [noReferral, setNoReferral] = (0, import_react.useState)(false);
	const [referralLater, setLater] = (0, import_react.useState)(false);
	const [refNo, setRefNo] = (0, import_react.useState)("");
	const [errors, setErrors] = (0, import_react.useState)([]);
	const [dirty, setDirty] = (0, import_react.useState)(false);
	useDirtyFlag(windowId, dirty);
	const patient = db.patients.find((p) => p.id === patientId);
	const rooms = db.rooms.filter((r) => r.departmentId === departmentId);
	const beds = db.beds.filter((b) => b.roomId === roomId && (b.status === "slobodan" || b.status === "rezerviran"));
	const depts = assignedDepts(db, session);
	db.departments.filter((d) => d.active && d.code !== "LAB" && inScope(depts, d.id));
	const doctors = doctorsInDept(db, departmentId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			primary: true,
			onClick: () => void run(setErrors, async () => {
				const id = useBis.getState().admitHospital({
					patientId,
					departmentId,
					klinikaId,
					doctorId,
					roomId,
					bedId,
					reason,
					diagnosisCode,
					diagnosisName,
					note,
					noReferral,
					referralLater,
					referralRef: refNo
				});
				setDirty(false);
				await saved("Pacijent je primljen na odjel.");
				dismiss(windowId);
				useWm.getState().open("frmHospitalizationMain", { hospitalizationId: id }, `Hospitalizacija — ${patName(useBis.getState().db, patientId)}`);
			}),
			children: "Primi"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => dismiss(windowId),
			children: "Odustani"
		})] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Pacijent",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "num",
					style: { width: "100%" },
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
						value: patient ? `${patient.lastName} ${patient.firstName}` : "",
						readOnly: true
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => void run(setErrors, async () => {
							const id = await useWm.getState().openModal("frmSelectPatient");
							if (id) {
								setPatientId(id);
								setDirty(true);
							}
						}),
						children: "Odaberi"
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Klinika",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "num",
					style: { width: "100%" },
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
						readOnly: true,
						value: db.klinike.find((k) => k.id === klinikaId)?.name ?? ""
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => void useWm.getState().openModal("frmSelectKlinika").then((id) => {
							if (id) {
								setKlinikaId(id);
								setDepartmentId("");
								setRoomId("");
								setBedId("");
								setDirty(true);
							}
						}),
						children: "Odaberi"
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Odjel",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "num",
					style: { width: "100%" },
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
						readOnly: true,
						value: db.departments.find((d) => d.id === departmentId)?.name ?? ""
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						disabled: !klinikaId,
						onClick: () => void useWm.getState().openModal("frmSelectDepartment", { klinikaId }).then((id) => {
							if (id) {
								setDepartmentId(id);
								setRoomId("");
								setBedId("");
								setDirty(true);
							}
						}),
						children: "Odaberi"
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Liječnik",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
					value: doctorId,
					onChange: (v) => {
						setDoctorId(v);
						setDirty(true);
					},
					options: [{
						value: "",
						label: "— odaberite —"
					}, ...doctors.map((e) => ({
						value: e.id,
						label: `${e.title} ${e.lastName} ${e.firstName}`.trim()
					}))]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Soba",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
					value: roomId,
					onChange: (v) => {
						setRoomId(v);
						setBedId("");
						setDirty(true);
					},
					options: [{
						value: "",
						label: "— odaberite —"
					}, ...rooms.map((r) => ({
						value: r.id,
						label: `${r.code} · ${r.description}`
					}))]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Krevet",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
					value: bedId,
					onChange: (v) => {
						setBedId(v);
						setDirty(true);
					},
					options: [{
						value: "",
						label: beds.length ? "— odaberite —" : "Nema slobodnih"
					}, ...beds.map((b) => ({
						value: b.id,
						label: `${b.code} (${b.status})`
					}))]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Dijagnoza",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "num",
					style: { width: "100%" },
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
						value: diagnosisCode ? `${diagnosisCode} ${diagnosisName}` : "",
						readOnly: true
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => void run(setErrors, async () => {
							const code = await useWm.getState().openModal("frmSelectDiagnosis");
							if (!code) return;
							const mkb = useBis.getState().db.mkb.find((m) => m.code === code);
							if (mkb) {
								setDiagnosisCode(mkb.code);
								setDiagnosisName(mkb.name);
								setDirty(true);
							}
						}),
						children: "MKB-10"
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Razlog prijema",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
					value: reason,
					onChange: (v) => {
						setReason(v);
						setDirty(true);
					},
					rows: 3
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Napomena",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
					value: note,
					onChange: (v) => {
						setNote(v);
						setDirty(true);
					},
					rows: 2
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
				label: "Prijem bez uputnice (obiteljski liječnik)",
				checked: noReferral,
				onChange: (v) => {
					setNoReferral(v);
					if (v) setLater(false);
					setDirty(true);
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
				label: "Uputnica će se donijeti naknadno (npr. hitni prijem)",
				checked: referralLater,
				onChange: (v) => {
					setLater(v);
					if (v) setNoReferral(false);
					setDirty(true);
				}
			}),
			noReferral || referralLater ? referralLater ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Uputnicu upišite naknadno na otpustu (REF). Ako je već upisana za ovaj boravak, vrijedi i nakon premještaja na drugi odjel." }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Bez uputnice. REF se ipak mora upisati prije otpusta." }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "REF uputnice",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "num",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
						value: refNo,
						onChange: (v) => {
							setRefNo(v);
							setDirty(true);
						}
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => {
							const r = findReferral(db, refNo);
							if (!r || (r.kind || "ambulanta") !== "hospitalizacija") {
								setErrors(["Uputnica za hospitalizaciju nije pronađena."]);
								return;
							}
							setPatientId(r.patientId);
							if (r.toDepartmentId) {
								setDepartmentId(r.toDepartmentId);
								setKlinikaId(db.departments.find((d) => d.id === r.toDepartmentId)?.klinikaId || klinikaId);
							}
							if (r.toDoctorId) setDoctorId(r.toDoctorId);
							else setDoctorId("");
							if (r.status === "realizirana") {
								setErrors(["Uputnica je već iskorištena."]);
								return;
							}
							if (r.reason) setReason(r.reason);
							if (r.diagnosisCode) {
								setDiagnosisCode(r.diagnosisCode);
								setDiagnosisName(r.diagnosisName);
							}
							setErrors([]);
							setDirty(true);
						},
						children: "Učitaj"
					})]
				})
			})
		]
	});
}
function FrmHospitalizedPatients({ windowId }) {
	const db = useDb();
	const depts = assignedDepts(db, useSession());
	const [status, setStatus] = (0, import_react.useState)("aktivna");
	const [dept, setDept] = (0, import_react.useState)("mine");
	const ordered = [...db.departments.filter((d) => d.active && inScope(depts, d.id)), ...db.departments.filter((d) => d.active && !inScope(depts, d.id))];
	const rows = db.hospitalizations.filter((h) => {
		if (status && h.status !== status) return false;
		if (dept === "mine") return inScope(depts, h.departmentId);
		if (dept === "all" || !dept) return true;
		return h.departmentId === dept;
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => useWm.getState().open("frmHospitalAdmission"),
				children: "Novi prijem"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => useWm.getState().open("frmReportHospital"),
				children: "Izvješće"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => dismiss(windowId),
				children: "Zatvori"
			})
		] }),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cols",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Status",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
					value: status,
					onChange: setStatus,
					options: [
						{
							value: "",
							label: "Svi"
						},
						{
							value: "aktivna",
							label: "aktivna"
						},
						{
							value: "otpušten",
							label: "otpušten"
						}
					]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Odjel",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
					value: dept,
					onChange: setDept,
					options: [
						{
							value: "mine",
							label: "Sve moje"
						},
						{
							value: "all",
							label: "Svi odjeli"
						},
						...ordered.map((d) => ({
							value: d.id,
							label: inScope(depts, d.id) ? d.name : `${d.name} (nije moj)`
						}))
					]
				})
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grow",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
				columns: [
					{
						key: "p",
						title: "Pacijent",
						value: (r) => patName(db, r.patientId)
					},
					{
						key: "o",
						title: "Odjel",
						value: (r) => deptName(db, r.departmentId)
					},
					{
						key: "s",
						title: "Soba",
						value: (r) => roomName(db, r.roomId)
					},
					{
						key: "k",
						title: "Krevet",
						value: (r) => bedName(db, r.bedId)
					},
					{
						key: "l",
						title: "Liječnik",
						value: (r) => empName(db, r.doctorId)
					},
					{
						key: "d",
						title: "Prijem",
						value: (r) => fmtDateTime(r.admittedAt)
					},
					{
						key: "dg",
						title: "Dijagnoza",
						value: (r) => `${r.diagnosisCode} ${r.diagnosisName}`
					},
					{
						key: "st",
						title: "Status",
						value: (r) => r.status
					}
				],
				rows,
				onOpen: (r) => useWm.getState().open("frmHospitalizationMain", { hospitalizationId: r.id })
			})
		})]
	});
}
function FrmWardOverview({ windowId }) {
	const db = useDb();
	const wards = db.departments.filter((d) => d.active && d.code !== "LAB");
	const [dept, setDept] = (0, import_react.useState)(wards[0]?.id ?? "");
	const rooms = db.rooms.filter((r) => r.departmentId === dept);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => dismiss(windowId),
			children: "Zatvori"
		}),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Odjel",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "num",
					style: { width: "100%" },
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
						readOnly: true,
						value: db.departments.find((d) => d.id === dept)?.name ?? ""
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => void useWm.getState().openModal("frmSelectDepartment").then((id) => id && setDept(id)),
						children: "Odaberi"
					})]
				})
			}),
			rooms.map((room) => {
				const beds = db.beds.filter((b) => b.roomId === room.id);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GB, {
					title: `Soba ${room.code} — ${room.description}`,
					children: beds.map((b) => {
						const stay = db.hospitalizations.find((h) => h.bedId === b.id && h.status === "aktivna");
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "frow",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "flbl",
								children: b.code
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "fctl",
								children: [
									b.status,
									stay ? ` — ${patName(db, stay.patientId)}` : "",
									stay ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
										onClick: () => useWm.getState().open("frmHospitalizationMain", { hospitalizationId: stay.id }),
										children: "Otvori"
									}) : null
								]
							})]
						}, b.id);
					})
				}, room.id);
			}),
			!rooms.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Nema soba na odjelu." }) : null
		]
	});
}
function FrmRoomOverview({ windowId }) {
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
			desc: r.description
		};
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => useWm.getState().open("frmRoomManagement"),
			children: "Uredi sobe"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => dismiss(windowId),
			children: "Zatvori"
		})] }),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grow",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
				columns: [
					{
						key: "d",
						title: "Odjel",
						value: (r) => r.dept
					},
					{
						key: "c",
						title: "Soba",
						value: (r) => r.code
					},
					{
						key: "k",
						title: "Kapacitet",
						value: (r) => r.cap
					},
					{
						key: "s",
						title: "Slobodno",
						value: (r) => r.free
					},
					{
						key: "z",
						title: "Zauzeto",
						value: (r) => r.occ
					},
					{
						key: "o",
						title: "Opis",
						value: (r) => r.desc
					}
				],
				rows,
				onOpen: (r) => useWm.getState().open("frmWardOverview")
			})
		})
	});
}
function FrmBedAssignment({ windowId, params }) {
	const db = useDb();
	const active = db.hospitalizations.filter((h) => h.status === "aktivna");
	const [hid, setHid] = (0, import_react.useState)(params.hospitalizationId || active[0]?.id || "");
	const hosp = db.hospitalizations.find((h) => h.id === hid);
	const [deptId, setDeptId] = (0, import_react.useState)(hosp?.departmentId ?? "");
	const [roomId, setRoomId] = (0, import_react.useState)(hosp?.roomId ?? "");
	const [bedId, setBedId] = (0, import_react.useState)("");
	const [errors, setErrors] = (0, import_react.useState)([]);
	const rooms = db.rooms.filter((r) => r.departmentId === (deptId || hosp?.departmentId));
	const beds = db.beds.filter((b) => b.roomId === roomId && (b.id === hosp?.bedId || b.status === "slobodan" || b.status === "rezerviran"));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			primary: true,
			disabled: !hosp,
			onClick: () => void run(setErrors, async () => {
				if (!hosp) return;
				if (deptId && deptId !== hosp.departmentId) useBis.getState().transferWard(hosp.id, deptId, db.departments.find((d) => d.id === deptId)?.klinikaId || "", roomId, bedId);
				else useBis.getState().moveBed(hosp.id, roomId, bedId);
				await saved("Pacijent je premješten.");
				dismiss(windowId);
			}),
			children: "Spremi"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => dismiss(windowId),
			children: "Odustani"
		})] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Hospitalizacija",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
					value: hid,
					onChange: (v) => {
						setHid(v);
						const next = db.hospitalizations.find((h) => h.id === v);
						setRoomId(next?.roomId ?? "");
						setBedId("");
					},
					options: active.map((h) => ({
						value: h.id,
						label: `${patName(db, h.patientId)} · ${deptName(db, h.departmentId)}`
					}))
				})
			}),
			hosp ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Sada: ",
				deptName(db, hosp.departmentId),
				", soba ",
				roomName(db, hosp.roomId),
				", krevet ",
				bedName(db, hosp.bedId),
				". Premještaj na drugi odjel zadržava već upisanu uputnicu."
			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Nema aktivne hospitalizacije." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Odjel",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "num",
					style: { width: "100%" },
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
						readOnly: true,
						value: db.departments.find((d) => d.id === deptId)?.name ?? ""
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => void useWm.getState().openModal("frmSelectDepartment").then((id) => {
							if (id) {
								setDeptId(id);
								setRoomId("");
								setBedId("");
							}
						}),
						children: "Odaberi"
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Soba",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
					value: roomId,
					onChange: (v) => {
						setRoomId(v);
						setBedId("");
					},
					options: [{
						value: "",
						label: "—"
					}, ...rooms.map((r) => ({
						value: r.id,
						label: `${r.code} ${r.description}`
					}))]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Krevet",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
					value: bedId,
					onChange: setBedId,
					options: [{
						value: "",
						label: "—"
					}, ...beds.map((b) => ({
						value: b.id,
						label: `${b.code} (${b.status})`
					}))]
				})
			})
		]
	});
}
function FrmTemperatureChart({ windowId, params }) {
	const db = useDb();
	const active = db.hospitalizations.filter((h) => h.status === "aktivna" || h.id === params.hospitalizationId);
	const [hid, setHid] = (0, import_react.useState)(params.hospitalizationId || active[0]?.id || "");
	const rows = db.vitals.filter((v) => v.hospitalizationId === hid).slice().sort((a, b) => a.at.localeCompare(b.at));
	const hosp = db.hospitalizations.find((h) => h.id === hid);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: !hid,
				onClick: () => useWm.getState().open("frmVitalSignsEntry", { hospitalizationId: hid }),
				children: "Novi unos"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: !hid,
				onClick: () => useWm.getState().open("frmPrintPreview", {
					kind: "vitals",
					id: hid
				}),
				children: "Ispis"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => dismiss(windowId),
				children: "Zatvori"
			})
		] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Boravak",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
					value: hid,
					onChange: setHid,
					options: active.map((h) => ({
						value: h.id,
						label: `${patName(db, h.patientId)} · ${fmtDate(h.admittedAt)}`
					}))
				})
			}),
			hosp ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				patName(db, hosp.patientId),
				" · ",
				deptName(db, hosp.departmentId),
				" · ",
				roomName(db, hosp.roomId),
				"/",
				bedName(db, hosp.bedId)
			] }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grow",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
					columns: [
						{
							key: "t",
							title: "Vrijeme",
							value: (r) => fmtDateTime(r.at)
						},
						{
							key: "c",
							title: "°C",
							value: (r) => r.temperature
						},
						{
							key: "tl",
							title: "Tlak",
							value: (r) => `${r.systolic}/${r.diastolic}`
						},
						{
							key: "p",
							title: "Puls",
							value: (r) => r.pulse
						},
						{
							key: "r",
							title: "Disanje",
							value: (r) => r.respiration
						},
						{
							key: "o",
							title: "SpO2",
							value: (r) => r.spo2
						},
						{
							key: "n",
							title: "Napomena",
							value: (r) => r.note
						},
						{
							key: "e",
							title: "Unio",
							value: (r) => empName(db, r.employeeId)
						}
					],
					rows,
					onOpen: (r) => useWm.getState().open("frmVitalSignsEntry", {
						hospitalizationId: hid,
						vitalId: r.id
					})
				})
			})
		]
	});
}
function FrmVitalSignsEntry({ windowId, params }) {
	const db = useDb();
	const existing = db.vitals.find((v) => v.id === params.vitalId);
	const active = db.hospitalizations.filter((h) => h.status === "aktivna" || h.id === params.hospitalizationId || h.id === existing?.hospitalizationId);
	const [hid, setHid] = (0, import_react.useState)(existing?.hospitalizationId || params.hospitalizationId || active[0]?.id || "");
	const [at, setAt] = (0, import_react.useState)(existing ? toLocal(existing.at) : localStamp());
	const [temperature, setTemperature] = (0, import_react.useState)(existing?.temperature ?? "");
	const [systolic, setSys] = (0, import_react.useState)(existing?.systolic ?? "");
	const [diastolic, setDia] = (0, import_react.useState)(existing?.diastolic ?? "");
	const [pulse, setPulse] = (0, import_react.useState)(existing?.pulse ?? "");
	const [respiration, setResp] = (0, import_react.useState)(existing?.respiration ?? "");
	const [spo2, setSpo] = (0, import_react.useState)(existing?.spo2 ?? "");
	const [note, setNote] = (0, import_react.useState)(existing?.note ?? "");
	const [errors, setErrors] = (0, import_react.useState)([]);
	const [dirty, setDirty] = (0, import_react.useState)(false);
	useDirtyFlag(windowId, dirty);
	function mark(set) {
		return (v) => {
			set(v);
			setDirty(true);
		};
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				primary: true,
				onClick: () => void run(setErrors, async () => {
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
						note
					});
					setDirty(false);
					await saved("Vitalni znakovi su spremljeni.");
					dismiss(windowId);
				}),
				children: "Spremi"
			}),
			existing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => void run(setErrors, async () => {
					if (!await confirm("Obrisati ovaj unos?")) return;
					useBis.getState().deleteVital(existing.id);
					setDirty(false);
					dismiss(windowId);
				}),
				children: "Obriši"
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => dismiss(windowId),
				children: "Odustani"
			})
		] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Boravak",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
					value: hid,
					onChange: mark(setHid),
					disabled: !!existing,
					options: active.map((h) => ({
						value: h.id,
						label: `${patName(db, h.patientId)} · ${deptName(db, h.departmentId)}`
					}))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Datum i vrijeme",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					type: "datetime-local",
					value: at,
					onChange: mark(setAt)
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cols",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Temperatura °C",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
							value: temperature,
							onChange: mark(setTemperature)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Sistolički",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
							value: systolic,
							onChange: mark(setSys)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Dijastolički",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
							value: diastolic,
							onChange: mark(setDia)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Puls",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
							value: pulse,
							onChange: mark(setPulse)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Disanje",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
							value: respiration,
							onChange: mark(setResp)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "SpO2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
							value: spo2,
							onChange: mark(setSpo)
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Napomena",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
					value: note,
					onChange: mark(setNote),
					rows: 2
				})
			})
		]
	});
}
function FrmTherapyManagement({ windowId, params }) {
	const db = useDb();
	const [patientId, setPatientId] = (0, import_react.useState)(params.patientId ?? "");
	const [sel, setSel] = (0, import_react.useState)(null);
	const [drugName, setDrug] = (0, import_react.useState)("");
	const [atcCode, setAtc] = (0, import_react.useState)("");
	const [dose, setDose] = (0, import_react.useState)("");
	const [route, setRoute] = (0, import_react.useState)("per os");
	const [frequency, setFreq] = (0, import_react.useState)("");
	const [times, setTimes] = (0, import_react.useState)("");
	const [startDate, setStart] = (0, import_react.useState)(todayISO());
	const [endDate, setEnd] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	const [editing, setEditing] = (0, import_react.useState)(null);
	const [errors, setErrors] = (0, import_react.useState)([]);
	const [dirty, setDirty] = (0, import_react.useState)(false);
	useDirtyFlag(windowId, dirty);
	const rows = db.therapies.filter((t) => (!patientId || t.patientId === patientId) && (!params.hospitalizationId || !t.hospitalizationId || t.hospitalizationId === params.hospitalizationId));
	const patient = db.patients.find((p) => p.id === patientId);
	function load(t) {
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				primary: true,
				onClick: () => void run(setErrors, async () => {
					useBis.getState().saveTherapy({
						id: editing ?? void 0,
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
						note
					});
					setDirty(false);
					await saved("Terapija je spremljena.");
					blank();
				}),
				children: "Spremi"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: blank,
				children: "Nova"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: !sel,
				onClick: () => void run(setErrors, async () => {
					if (!sel) return;
					useBis.getState().setTherapyStatus(sel, "prekinuta");
					await saved("Terapija je prekinuta.");
				}),
				children: "Prekini"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => dismiss(windowId),
				children: "Zatvori"
			})
		] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Pacijent",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "num",
					style: { width: "100%" },
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
						value: patient ? `${patient.lastName} ${patient.firstName}` : "",
						readOnly: true
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => void run(setErrors, async () => {
							const id = await useWm.getState().openModal("frmSelectPatient");
							if (id) {
								setPatientId(id);
								setDirty(true);
							}
						}),
						children: "Odaberi"
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grow",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
					columns: [
						{
							key: "l",
							title: "Lijek",
							value: (r) => r.drugName
						},
						{
							key: "d",
							title: "Doza",
							value: (r) => r.dose
						},
						{
							key: "p",
							title: "Put",
							value: (r) => r.route
						},
						{
							key: "u",
							title: "Učestalost",
							value: (r) => r.frequency
						},
						{
							key: "s",
							title: "Od",
							value: (r) => fmtDate(r.startDate)
						},
						{
							key: "st",
							title: "Status",
							value: (r) => r.status
						}
					],
					rows,
					selected: sel,
					onSelect: (r) => load(r)
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GB, {
				title: editing ? "Uređivanje" : "Nova terapija",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "cols",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Lijek",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
									value: drugName,
									onChange: (v) => {
										setDrug(v);
										setDirty(true);
									}
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Doza",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
									value: dose,
									onChange: (v) => {
										setDose(v);
										setDirty(true);
									}
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Put",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
									value: route,
									onChange: (v) => {
										setRoute(v);
										setDirty(true);
									},
									options: ROUTES.map((r) => ({
										value: r,
										label: r
									}))
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Učestalost",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
									value: frequency,
									onChange: (v) => {
										setFreq(v);
										setDirty(true);
									}
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Termini",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
									value: times,
									onChange: (v) => {
										setTimes(v);
										setDirty(true);
									},
									placeholder: "08:00, 20:00"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "ATC",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
									value: atcCode,
									onChange: (v) => {
										setAtc(v);
										setDirty(true);
									}
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Početak",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
									type: "date",
									value: startDate,
									onChange: (v) => {
										setStart(v);
										setDirty(true);
									}
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Kraj",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
									type: "date",
									value: endDate,
									onChange: (v) => {
										setEnd(v);
										setDirty(true);
									}
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => void run(setErrors, async () => {
							const code = await useWm.getState().openModal("frmSelectMedication");
							if (!code) return;
							const atc = useBis.getState().db.atc.find((a) => a.code === code);
							if (atc) {
								setAtc(atc.code);
								setDrug(atc.name);
								setDirty(true);
							}
						}),
						children: "Odaberi iz ATC"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Napomena",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
							value: note,
							onChange: (v) => {
								setNote(v);
								setDirty(true);
							},
							rows: 2
						})
					})
				]
			})
		]
	});
}
function FrmTherapyAdministration({ windowId, params }) {
	const db = useDb();
	const rows = db.therapies.filter((t) => t.status === "aktivna" && (!params.hospitalizationId || t.hospitalizationId === params.hospitalizationId));
	const [sel, setSel] = (0, import_react.useState)(rows[0]?.id ?? null);
	const [at, setAt] = (0, import_react.useState)(localStamp());
	const [note, setNote] = (0, import_react.useState)("");
	const [given, setGiven] = (0, import_react.useState)(true);
	const [errors, setErrors] = (0, import_react.useState)([]);
	const recent = db.therapyAdmins.filter((a) => !sel || a.therapyId === sel).slice(0, 12);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			primary: true,
			disabled: !sel,
			onClick: () => void run(setErrors, async () => {
				if (!sel) return;
				useBis.getState().administerTherapy({
					therapyId: sel,
					at,
					note,
					given
				});
				setNote("");
				await saved(given ? "Primjena je evidentirana." : "Zabilježeno je da terapija nije dana.");
			}),
			children: "Evidentiraj"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => dismiss(windowId),
			children: "Zatvori"
		})] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grow",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
					columns: [
						{
							key: "p",
							title: "Pacijent",
							value: (r) => patName(db, r.patientId)
						},
						{
							key: "l",
							title: "Lijek",
							value: (r) => r.drugName
						},
						{
							key: "d",
							title: "Doza",
							value: (r) => `${r.dose} ${r.route}`
						},
						{
							key: "u",
							title: "Učestalost",
							value: (r) => r.frequency
						},
						{
							key: "t",
							title: "Termini",
							value: (r) => r.times
						}
					],
					rows,
					selected: sel,
					onSelect: (r) => setSel(r.id)
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cols",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Vrijeme",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
						type: "datetime-local",
						value: at,
						onChange: setAt
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Napomena",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
						value: note,
						onChange: setNote
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "check",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "checkbox",
					checked: given,
					onChange: (e) => setGiven(e.target.checked)
				}), " Terapija je dana"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GB, {
				title: "Zadnje evidencije",
				children: recent.length ? recent.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					fmtDateTime(a.at),
					" · ",
					a.given ? "dano" : "nije dano",
					" · ",
					empName(db, a.employeeId),
					" ",
					a.note ? `· ${a.note}` : ""
				] }, a.id)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Nema evidencije." })
			})
		]
	});
}
function FrmDailyReport({ windowId, params }) {
	const db = useDb();
	const existing = db.dailyReports.find((d) => d.id === params.reportId);
	const active = db.hospitalizations.filter((h) => h.status === "aktivna" || h.id === params.hospitalizationId || h.id === existing?.hospitalizationId);
	const [hid, setHid] = (0, import_react.useState)(existing?.hospitalizationId || params.hospitalizationId || active[0]?.id || "");
	const [date, setDate] = (0, import_react.useState)(existing?.date || todayISO());
	const [subjective, setSub] = (0, import_react.useState)(existing?.subjective ?? "");
	const [objective, setObj] = (0, import_react.useState)(existing?.objective ?? "");
	const [course, setCourse] = (0, import_react.useState)(existing?.course ?? "");
	const [plan, setPlan] = (0, import_react.useState)(existing?.plan ?? "");
	const [note, setNote] = (0, import_react.useState)(existing?.note ?? "");
	const [errors, setErrors] = (0, import_react.useState)([]);
	const [dirty, setDirty] = (0, import_react.useState)(false);
	useDirtyFlag(windowId, dirty);
	const mark = (set) => (v) => {
		set(v);
		setDirty(true);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			primary: true,
			onClick: () => void run(setErrors, async () => {
				const id = useBis.getState().saveDaily({
					id: existing?.id,
					hospitalizationId: hid,
					patientId: db.hospitalizations.find((h) => h.id === hid)?.patientId ?? "",
					date,
					subjective,
					objective,
					course,
					plan,
					note
				});
				setDirty(false);
				await saved("Dnevno izvješće je spremljeno.");
				useWm.getState().open("frmPrintPreview", {
					kind: "daily",
					id
				});
				dismiss(windowId);
			}),
			children: "Spremi"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => dismiss(windowId),
			children: "Odustani"
		})] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Boravak",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
					value: hid,
					onChange: mark(setHid),
					disabled: !!existing,
					options: active.map((h) => ({
						value: h.id,
						label: `${patName(db, h.patientId)} · ${deptName(db, h.departmentId)}`
					}))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Datum",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					type: "date",
					value: date,
					onChange: mark(setDate)
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Subjektivno",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
					value: subjective,
					onChange: mark(setSub),
					rows: 3
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Objektivno",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
					value: objective,
					onChange: mark(setObj),
					rows: 3
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Tijek",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
					value: course,
					onChange: mark(setCourse),
					rows: 3
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Plan",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
					value: plan,
					onChange: mark(setPlan),
					rows: 2
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Napomena",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
					value: note,
					onChange: mark(setNote),
					rows: 2
				})
			})
		]
	});
}
function FrmDischargeSummary({ windowId, params }) {
	const db = useDb();
	const session = useSession();
	const byStay = db.discharges.find((d) => d.hospitalizationId === params.hospitalizationId);
	const existing = db.discharges.find((d) => d.id === params.dischargeId) ?? byStay;
	const active = db.hospitalizations.filter((h) => h.status === "aktivna" || h.id === params.hospitalizationId || h.id === existing?.hospitalizationId);
	const [hid, setHid] = (0, import_react.useState)(existing?.hospitalizationId || params.hospitalizationId || active[0]?.id || "");
	const hosp = db.hospitalizations.find((h) => h.id === hid);
	const [reason, setReason] = (0, import_react.useState)(existing?.reason || hosp?.reason || "");
	const [anamnesis, setAn] = (0, import_react.useState)(existing?.anamnesis ?? "");
	const [admissionFinding, setAf] = (0, import_react.useState)(existing?.admissionFinding ?? "");
	const [course, setCourse] = (0, import_react.useState)(existing?.course ?? "");
	const [diagnostics, setDx] = (0, import_react.useState)(existing?.diagnostics ?? "");
	const [labSummary, setLab] = (0, import_react.useState)(existing?.labSummary ?? "");
	const [diagnosesText, setDg] = (0, import_react.useState)(existing?.diagnosesText || (hosp ? `${hosp.diagnosisCode} ${hosp.diagnosisName}` : ""));
	const [therapyText, setTh] = (0, import_react.useState)(existing?.therapyText ?? "");
	const [condition, setCond] = (0, import_react.useState)(existing?.condition ?? "");
	const [recommendations, setRec] = (0, import_react.useState)(existing?.recommendations ?? "");
	const [errors, setErrors] = (0, import_react.useState)([]);
	const [dirty, setDirty] = (0, import_react.useState)(false);
	const [unlocked, setUnlocked] = (0, import_react.useState)(!existing);
	const [pwd, setPwd] = (0, import_react.useState)("");
	const [pick, setPick] = (0, import_react.useState)([]);
	useDirtyFlag(windowId, dirty);
	const locked = !!existing?.confirmed || !!existing && !unlocked;
	const mark = (set) => (v) => {
		set(v);
		setDirty(true);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				primary: true,
				disabled: locked,
				onClick: () => void run(setErrors, async () => {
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
						recommendations
					});
					setDirty(false);
					await saved(locked ? "Pismo je zaključano." : "Otpusno pismo je spremljeno.");
					useWm.getState().open("frmPrintPreview", {
						kind: "discharge",
						id
					});
				}),
				children: "Spremi"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: !existing,
				onClick: () => existing && useWm.getState().open("frmPrintPreview", {
					kind: "discharge",
					id: existing.id
				}),
				children: "Ispis"
			}),
			existing && !existing.confirmed && !unlocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
				type: "password",
				value: pwd,
				onChange: setPwd,
				placeholder: "Lozinka"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => void run(setErrors, async () => {
					const user = db.users.find((u) => u.id === session?.userId);
					if (!user) return;
					if (await hashPassword(pwd, user.salt) !== user.passwordHash) throw new Error("Lozinka nije ispravna.");
					setUnlocked(true);
					setPwd("");
				}),
				children: "Otključaj"
			})] }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => dismiss(windowId),
				children: "Zatvori"
			})
		] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			existing && !unlocked && !existing.confirmed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Pismo je spremljeno. Za nastavak unesite lozinku i kliknite Otključaj." }) : null,
			existing?.confirmed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Potvrđeno otpusno pismo je zaključano." }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Boravak",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
					value: hid,
					onChange: mark(setHid),
					disabled: !!existing,
					options: active.map((h) => ({
						value: h.id,
						label: `${patName(db, h.patientId)} · ${fmtDate(h.admittedAt)}`
					}))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Razlog prijema",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
					value: reason,
					disabled: locked,
					onChange: mark(setReason),
					rows: 2
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Anamneza",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
					value: anamnesis,
					disabled: locked,
					onChange: mark(setAn),
					rows: 2
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Nalaz pri prijemu",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
					value: admissionFinding,
					disabled: locked,
					onChange: mark(setAf),
					rows: 2
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Tijek",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
					value: course,
					disabled: locked,
					onChange: mark(setCourse),
					rows: 4
				})
			}),
			hosp ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GB, {
				title: "Uvrsti konzilijarni pregled u tijek",
				children: [db.consults.filter((c) => c.hospitalizationId === hosp.id && c.status === "završen").length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Nema završenog konzilijarnog pregleda." }) : null, db.consults.filter((c) => c.hospitalizationId === hosp.id && c.status === "završen").map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: ["Konzilijarni pregled ", c.specialty] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
						label: "Anamneza",
						checked: pick.includes(c.id + "anamnesis"),
						disabled: locked,
						onChange: (v) => setPick((xs) => v ? [...xs, c.id + "anamnesis"] : xs.filter((x) => x !== c.id + "anamnesis"))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
						label: "Status i klinički pregled",
						checked: pick.includes(c.id + "clinical"),
						disabled: locked,
						onChange: (v) => setPick((xs) => v ? [...xs, c.id + "clinical"] : xs.filter((x) => x !== c.id + "clinical"))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
						label: "Mišljenje",
						checked: pick.includes(c.id + "opinion"),
						disabled: locked,
						onChange: (v) => setPick((xs) => v ? [...xs, c.id + "opinion"] : xs.filter((x) => x !== c.id + "opinion"))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
						label: "Preporuka",
						checked: pick.includes(c.id + "recommendation"),
						disabled: locked,
						onChange: (v) => setPick((xs) => v ? [...xs, c.id + "recommendation"] : xs.filter((x) => x !== c.id + "recommendation"))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
						label: "Tretman",
						checked: pick.includes(c.id + "therapy"),
						disabled: locked,
						onChange: (v) => setPick((xs) => v ? [...xs, c.id + "therapy"] : xs.filter((x) => x !== c.id + "therapy"))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						disabled: locked,
						onClick: () => {
							const parts = [
								pick.includes(c.id + "anamnesis") ? c.anamnesis : "",
								pick.includes(c.id + "clinical") ? c.clinical : "",
								pick.includes(c.id + "opinion") ? c.opinion : "",
								pick.includes(c.id + "recommendation") ? c.recommendation : "",
								pick.includes(c.id + "therapy") ? c.therapy : ""
							].filter((x) => x.trim());
							if (!parts.length) return;
							const block = `Iz statusa konzilijarnog pregleda (${c.specialty}):\n${parts.join("\n")}`;
							setCourse((prev) => prev.trim() ? `${prev.trim()}\n\n${block}` : block);
							setDirty(true);
						},
						children: "Uvrsti u tijek"
					})
				] }, c.id))]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Dijagnostika",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
					value: diagnostics,
					disabled: locked,
					onChange: mark(setDx),
					rows: 2
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Laboratorij",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
					value: labSummary,
					onChange: mark(setLab),
					rows: 2
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Dijagnoze",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
					value: diagnosesText,
					onChange: mark(setDg),
					rows: 2
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Terapija",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
					value: therapyText,
					onChange: mark(setTh),
					rows: 2
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Stanje pri otpustu",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
					value: condition,
					onChange: mark(setCond),
					rows: 2
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Preporuke",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
					value: recommendations,
					onChange: mark(setRec),
					rows: 2
				})
			})
		]
	});
}
function FrmPatientDischarge({ windowId, params }) {
	const db = useDb();
	const active = db.hospitalizations.filter((h) => h.status === "aktivna");
	const [hid, setHid] = (0, import_react.useState)(params.hospitalizationId || active[0]?.id || "");
	const [refNo, setRefNo] = (0, import_react.useState)("");
	const [errors, setErrors] = (0, import_react.useState)([]);
	const hosp = db.hospitalizations.find((h) => h.id === hid);
	const letter = db.discharges.find((d) => d.hospitalizationId === hid);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				primary: true,
				disabled: !hosp,
				onClick: () => void run(setErrors, async () => {
					if (!hosp) return;
					if (!await confirm("Potvrditi otpust? Krevet će se osloboditi, a aktivne terapije završiti.")) return;
					useBis.getState().confirmDischarge(hosp.id);
					await saved("Pacijent je otpušten. Dokumentacija ostaje u kartonu.");
					dismiss(windowId);
				}),
				children: "Potvrdi otpust"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => hosp && useWm.getState().open("frmDischargeSummary", { hospitalizationId: hosp.id }),
				children: "Otpusno pismo"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => dismiss(windowId),
				children: "Zatvori"
			})
		] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Boravak",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
					value: hid,
					onChange: setHid,
					options: active.map((h) => ({
						value: h.id,
						label: `${patName(db, h.patientId)} · ${deptName(db, h.departmentId)}`
					}))
				})
			}),
			hosp && !hosp.referralId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "REF uputnice",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "num",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
						value: refNo,
						onChange: setRefNo
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => void run(setErrors, async () => {
							useBis.getState().linkHospitalReferral(hosp.id, refNo);
							setRefNo("");
							await saved("Uputnica za hospitalizaciju je upisana.");
						}),
						children: "Upiši"
					})]
				})
			}) : hosp?.referralId ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Uputnica: ", db.referrals.find((r) => r.id === hosp.referralId)?.refNo || hosp.referralId] }) : null,
			hosp && !hosp.referralId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Otpust nije moguć dok se ne upiše REF uputnice za hospitalizaciju." }) : null,
			hosp ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GB, {
				title: "Provjera",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Pacijent: ", patName(db, hosp.patientId)] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						"Krevet: ",
						roomName(db, hosp.roomId),
						"/",
						bedName(db, hosp.bedId)
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Otpusno pismo: ", letter ? letter.confirmed ? "potvrđeno" : "spremljeno, nije potvrđeno" : "nije spremljeno"] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Otpust nije moguć dok otpusno pismo nije spremljeno." })
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Nema aktivne hospitalizacije." })
		]
	});
}
function FrmConsult({ windowId, params }) {
	const db = useDb();
	const session = useSession();
	const hosp = db.hospitalizations.find((h) => h.id === params.hospitalizationId);
	const list = db.consults.filter((c) => c.hospitalizationId === params.hospitalizationId);
	const [sel, setSel] = (0, import_react.useState)(list.find((c) => c.status === "zatražen" && c.toDoctorId === session?.employeeId)?.id ?? "");
	const current = list.find((c) => c.id === sel);
	const mine = assignedClinics(db, session);
	const myClinics = db.clinics.filter((c) => c.active && inScope(mine, c.id));
	const [clinicId, setClinicId] = (0, import_react.useState)(myClinics[0]?.id ?? "");
	const [anamnesis, setAn] = (0, import_react.useState)("");
	const [clinical, setCl] = (0, import_react.useState)("");
	const [opinion, setOp] = (0, import_react.useState)("");
	const [recommendation, setRec] = (0, import_react.useState)("");
	const [therapy, setTh] = (0, import_react.useState)("");
	const [diagnosisCode, setCode] = (0, import_react.useState)("");
	const [diagnosisName, setName] = (0, import_react.useState)("");
	const [errors, setErrors] = (0, import_react.useState)([]);
	const openReq = !!current && current.status === "zatražen" && (session?.role !== "lijecnik" || current.toDoctorId === session.employeeId);
	if (!hosp) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Hospitalizacija nije pronađena." }) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => void run(setErrors, async () => {
					const clinic = await useWm.getState().openModal("frmSelectClinic");
					if (!clinic) return;
					const doctor = await useWm.getState().openModal("frmSelectDoctor", { clinicId: clinic });
					if (!doctor) return;
					useBis.getState().requestConsult({
						hospitalizationId: hosp.id,
						toClinicId: clinic,
						toDoctorId: doctor
					});
					await saved("Zahtjev za konzilijarni pregled je poslan.");
				}),
				children: "Pošalji zahtjev"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				primary: true,
				disabled: !openReq,
				onClick: () => void run(setErrors, async () => {
					if (!current) return;
					useBis.getState().saveConsult({
						id: current.id,
						hospitalizationId: current.hospitalizationId,
						toDoctorId: current.toDoctorId,
						toClinicId: clinicId,
						anamnesis,
						clinical,
						opinion,
						recommendation,
						therapy,
						diagnosisCode,
						diagnosisName
					});
					await saved("Konzilijarni pregled je spremljen.");
					dismiss(windowId);
				}),
				children: "Spremi nalaz"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => dismiss(windowId),
				children: "Zatvori"
			})
		] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				patName(db, hosp.patientId),
				" · ",
				deptName(db, hosp.departmentId)
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
				columns: [
					{
						key: "s",
						title: "Status",
						value: (r) => r.status
					},
					{
						key: "k",
						title: "Kome",
						value: (r) => empName(db, r.toDoctorId)
					},
					{
						key: "a",
						title: "Ambulanta",
						value: (r) => db.clinics.find((c) => c.id === r.toClinicId)?.name ?? ""
					},
					{
						key: "n",
						title: "Naziv",
						value: (r) => r.status === "završen" ? `Konzilijarni pregled ${r.specialty}` : "zahtjev"
					}
				],
				rows: list,
				selected: sel,
				onSelect: (r) => {
					setSel(r.id);
					setAn(r.anamnesis);
					setCl(r.clinical);
					setOp(r.opinion);
					setRec(r.recommendation);
					setTh(r.therapy);
					setCode(r.diagnosisCode);
					setName(r.diagnosisName);
				}
			}),
			openReq ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Moja ambulanta",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "num",
						style: { width: "100%" },
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
							readOnly: true,
							value: db.clinics.find((c) => c.id === clinicId)?.name ?? ""
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
							onClick: () => void useWm.getState().openModal("frmSelectClinic", { ids: myClinics.map((c) => c.id).join(",") }).then((id) => id && setClinicId(id)),
							children: "Odaberi"
						})]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Anamneza",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
						value: anamnesis,
						onChange: setAn,
						rows: 3
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Status i klinički pregled",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
						value: clinical,
						onChange: setCl,
						rows: 3
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Dijagnoza",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "num",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
							readOnly: true,
							value: diagnosisCode ? `${diagnosisCode} ${diagnosisName}` : ""
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
							onClick: () => void useWm.getState().openModal("frmSelectDiagnosis").then((code) => {
								const m = useBis.getState().db.mkb.find((x) => x.code === code);
								if (m) {
									setCode(m.code);
									setName(m.name);
								}
							}),
							children: "MKB"
						})]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Mišljenje",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
						value: opinion,
						onChange: setOp,
						rows: 2
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Preporuka",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
						value: recommendation,
						onChange: setRec,
						rows: 2
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Tretman",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
						value: therapy,
						onChange: setTh,
						rows: 2
					})
				})
			] }) : current?.status === "završen" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GB, {
				title: `Konzilijarni pregled ${current.specialty}`,
				children: [
					current.anamnesis ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Anamneza: ", current.anamnesis] }) : null,
					current.clinical ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Status: ", current.clinical] }) : null,
					current.opinion ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Mišljenje: ", current.opinion] }) : null,
					current.recommendation ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Preporuka: ", current.recommendation] }) : null,
					current.therapy ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Tretman: ", current.therapy] }) : null
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Pošaljite zahtjev ili odaberite zahtjev upućen vama i napišite pregled." })
		]
	});
}
function head(db, title, subtitle) {
	return {
		title,
		subtitle: `${db.settings.hospitalName} — ${subtitle}`
	};
}
function emptyDoc(title) {
	return {
		title,
		subtitle: "",
		meta: [],
		blocks: [],
		tables: []
	};
}
function buildPrint(db, kind, id) {
	if (kind === "exam") return examDoc(db, id);
	if (kind === "referral") return refDoc(db, id);
	if (kind === "lab") return labDoc(db, id);
	if (kind === "discharge") return disDoc(db, id);
	if (kind === "daily") return dailyDoc(db, id);
	if (kind === "vitals") return vitalDoc(db, id);
	if (kind === "patient") return patientDoc(db, id);
	if (kind === "mkb") return mkbDoc(db);
	return emptyDoc("Ispis");
}
function patientDoc(db, id) {
	const p = patById(db, id);
	if (!p) return emptyDoc("Karton");
	const dx = db.diagnoses.filter((d) => d.patientId === id);
	return {
		...head(db, `Karton ${p.lastName} ${p.firstName}`, p.id),
		meta: [
			{
				label: "JMBG",
				value: p.jmbg
			},
			{
				label: "Rođenje",
				value: `${fmtDate(p.birthDate)} ${p.birthPlace}`
			},
			{
				label: "Spol",
				value: p.sex
			},
			{
				label: "Adresa",
				value: `${p.street} ${p.houseNo}, ${p.postal} ${p.city}`
			},
			{
				label: "Telefon",
				value: p.phone
			},
			{
				label: "Osiguranje",
				value: `${p.insurance} ${p.insuranceNo}`
			}
		],
		blocks: [{
			title: "Napomene",
			text: p.notes
		}],
		tables: [{
			title: "Dijagnoze",
			headers: [
				"Šifra",
				"Naziv",
				"Vrsta",
				"Datum"
			],
			rows: dx.map((d) => [
				d.mkbCode,
				d.name,
				d.type,
				fmtDateTime(d.at)
			])
		}, {
			title: "Terapije",
			headers: [
				"Lijek",
				"Doza",
				"Put",
				"Učestalost",
				"Status"
			],
			rows: db.therapies.filter((t) => t.patientId === id).map((t) => [
				t.drugName,
				t.dose,
				t.route,
				t.frequency,
				t.status
			])
		}],
		signer: ""
	};
}
function patientPrint(db, id, flags) {
	const base = patientDoc(db, id);
	const tables = [];
	if (flags.dx !== false) tables.push(...base.tables.filter((t) => t.title === "Dijagnoze"));
	if (flags.th !== false) tables.push(...base.tables.filter((t) => t.title === "Terapije"));
	if (flags.hosp) tables.push({
		title: "Hospitalizacije",
		headers: [
			"Prijem",
			"Odjel",
			"Dijagnoza",
			"Status"
		],
		rows: db.hospitalizations.filter((h) => h.patientId === id).map((h) => [
			fmtDateTime(h.admittedAt),
			deptName(db, h.departmentId),
			`${h.diagnosisCode} ${h.diagnosisName}`,
			h.status
		])
	});
	if (flags.lab) tables.push({
		title: "Laboratorij",
		headers: [
			"Broj",
			"Datum",
			"Status"
		],
		rows: db.labRequests.filter((r) => r.patientId === id).map((r) => [
			r.id,
			fmtDateTime(r.at),
			r.status
		])
	});
	if (flags.ref) tables.push({
		title: "Uputnice",
		headers: [
			"REF",
			"Datum",
			"Vrsta",
			"Status",
			"Razlog"
		],
		rows: db.referrals.filter((r) => r.patientId === id).map((r) => [
			r.refNo || r.id,
			fmtDateTime(r.issuedAt),
			r.kind || "ambulanta",
			r.status,
			r.reason
		])
	});
	if (flags.vit) tables.push({
		title: "Vitalni znakovi",
		headers: [
			"Vrijeme",
			"Temp.",
			"Tlak",
			"Puls"
		],
		rows: db.vitals.filter((v) => v.patientId === id).map((v) => [
			fmtDateTime(v.at),
			v.temperature,
			`${v.systolic}/${v.diastolic}`,
			v.pulse
		])
	});
	return {
		...base,
		tables
	};
}
function examDoc(db, id) {
	const e = db.examinations.find((x) => x.id === id);
	if (!e) return emptyDoc("Nalaz");
	const p = patById(db, e.patientId);
	const dx = db.diagnoses.filter((d) => d.examinationId === id);
	return {
		...head(db, `Ambulantni nalaz ${e.number}`, patName(db, e.patientId)),
		meta: [
			{
				label: "Pacijent",
				value: p ? `${p.lastName} ${p.firstName}, JMBG ${p.jmbg}` : "—"
			},
			{
				label: "Datum",
				value: fmtDateTime(e.at)
			},
			{
				label: "Ambulanta",
				value: clinicName(db, e.clinicId)
			}
		],
		blocks: [
			{
				title: "Sadašnja bolest",
				text: e.presentIllness
			},
			{
				title: "Ranije bolesti",
				text: e.pastIllness
			},
			{
				title: "Alergije",
				text: e.allergies
			},
			{
				title: "Obiteljska anamneza",
				text: e.familyHistory
			},
			{
				title: "Klinički nalaz",
				text: e.clinicalFinding
			},
			{
				title: "Napomene",
				text: e.clinicalNotes
			},
			{
				title: "Terapija",
				text: e.therapyText
			},
			{
				title: "Preporuka",
				text: e.recommendation
			}
		],
		tables: [{
			title: "Dijagnoze",
			headers: [
				"MKB",
				"Naziv",
				"Vrsta"
			],
			rows: dx.map((d) => [
				d.mkbCode,
				d.name,
				d.type
			])
		}],
		signer: empName(db, e.doctorId)
	};
}
function refDoc(db, id) {
	const r = db.referrals.find((x) => x.id === id);
	if (!r) return emptyDoc("Uputnica");
	const p = patById(db, r.patientId);
	return {
		...head(db, `Uputnica ${r.id}`, patName(db, r.patientId)),
		meta: [
			{
				label: "Pacijent",
				value: p ? `${p.lastName} ${p.firstName}, ${fmtDate(p.birthDate)}, JMBG ${p.jmbg}` : "—"
			},
			{
				label: "Izdana",
				value: fmtDateTime(r.issuedAt)
			},
			{
				label: "Upućuje",
				value: empName(db, r.fromDoctorId)
			},
			{
				label: "Iz ambulante",
				value: clinicName(db, r.fromClinicId)
			},
			{
				label: "Prema odjelu",
				value: deptName(db, r.toDepartmentId)
			},
			{
				label: "Liječniku",
				value: r.toDoctorId ? empName(db, r.toDoctorId) : "—"
			},
			{
				label: "Dijagnoza",
				value: `${r.diagnosisCode} ${r.diagnosisName}`
			},
			{
				label: "Status",
				value: r.status
			}
		],
		blocks: [{
			title: "Razlog upućivanja",
			text: r.reason
		}, {
			title: "Napomena",
			text: r.note
		}],
		tables: [],
		signer: empName(db, r.fromDoctorId)
	};
}
function labDoc(db, id) {
	const r = db.labRequests.find((x) => x.id === id);
	if (!r) return emptyDoc("Laboratorij");
	const p = patById(db, r.patientId);
	const rows = r.paramIds.map((pid) => {
		const param = db.labParams.find((x) => x.id === pid);
		const res = db.labResults.find((x) => x.requestId === id && x.paramId === pid);
		return [
			param?.name ?? pid,
			res?.value ?? "",
			param?.unit ?? "",
			param?.refRange ?? "",
			res ? rangeFlag(param?.refRange ?? "", res.value) : "",
			res?.note ?? ""
		];
	});
	return {
		...head(db, `Laboratorijski nalaz ${r.id}`, patName(db, r.patientId)),
		meta: [
			{
				label: "Pacijent",
				value: p ? `${p.lastName} ${p.firstName}` : "—"
			},
			{
				label: "JMBG",
				value: p?.jmbg ?? ""
			},
			{
				label: "Rođen",
				value: fmtDate(p?.birthDate)
			},
			{
				label: "Zahtjev",
				value: fmtDateTime(r.at)
			},
			{
				label: "Status",
				value: r.status
			}
		],
		blocks: [{
			title: "Napomena uz zahtjev",
			text: r.note || "—"
		}],
		tables: [{
			title: "Rezultati",
			headers: [
				"Parametar",
				"Rezultat",
				"Jedinica",
				"Referentno",
				"Ocjena",
				"Napomena"
			],
			rows
		}],
		signer: empName(db, r.acceptedBy || r.doctorId)
	};
}
function disDoc(db, id) {
	const d = db.discharges.find((x) => x.id === id || x.hospitalizationId === id);
	if (!d) return emptyDoc("Otpusno pismo");
	const h = db.hospitalizations.find((x) => x.id === d.hospitalizationId);
	return {
		...head(db, "Otpusno pismo", patName(db, d.patientId)),
		meta: [
			{
				label: "Pacijent",
				value: patName(db, d.patientId)
			},
			{
				label: "Odjel",
				value: h ? deptName(db, h.departmentId) : "—"
			},
			{
				label: "Soba / krevet",
				value: h ? `${roomName(db, h.roomId)} / ${bedName(db, h.bedId)}` : "—"
			},
			{
				label: "Prijem",
				value: h ? fmtDateTime(h.admittedAt) : "—"
			},
			{
				label: "Otpust",
				value: h?.dischargedAt ? fmtDateTime(h.dischargedAt) : "nije potvrđen"
			}
		],
		blocks: [
			{
				title: "Razlog prijema",
				text: d.reason
			},
			{
				title: "Anamneza",
				text: d.anamnesis
			},
			{
				title: "Nalaz pri prijemu",
				text: d.admissionFinding
			},
			{
				title: "Tijek hospitalizacije",
				text: d.course
			},
			{
				title: "Dijagnostika",
				text: d.diagnostics
			},
			{
				title: "Laboratorij",
				text: d.labSummary
			},
			{
				title: "Dijagnoze",
				text: d.diagnosesText
			},
			{
				title: "Terapija",
				text: d.therapyText
			},
			{
				title: "Stanje pri otpustu",
				text: d.condition
			},
			{
				title: "Preporuke",
				text: d.recommendations
			}
		],
		tables: [],
		signer: empName(db, d.doctorId)
	};
}
function dailyDoc(db, id) {
	const d = db.dailyReports.find((x) => x.id === id);
	if (!d) return emptyDoc("Dnevno izvješće");
	return {
		...head(db, "Dnevno izvješće", patName(db, d.patientId)),
		meta: [{
			label: "Pacijent",
			value: patName(db, d.patientId)
		}, {
			label: "Datum",
			value: fmtDate(d.date)
		}],
		blocks: [
			{
				title: "Subjektivno",
				text: d.subjective
			},
			{
				title: "Objektivno",
				text: d.objective
			},
			{
				title: "Tijek",
				text: d.course
			},
			{
				title: "Plan",
				text: d.plan
			},
			{
				title: "Napomena",
				text: d.note
			}
		],
		tables: [],
		signer: empName(db, d.doctorId)
	};
}
function vitalDoc(db, hospId) {
	const h = db.hospitalizations.find((x) => x.id === hospId);
	const rows = db.vitals.filter((v) => v.hospitalizationId === hospId).sort((a, b) => a.at.localeCompare(b.at)).map((v) => [
		fmtDateTime(v.at),
		v.temperature,
		`${v.systolic}/${v.diastolic}`,
		v.pulse,
		v.respiration,
		v.spo2,
		v.note,
		empName(db, v.employeeId)
	]);
	return {
		...head(db, "Temperaturna lista", h ? patName(db, h.patientId) : ""),
		meta: h ? [
			{
				label: "Odjel",
				value: deptName(db, h.departmentId)
			},
			{
				label: "Soba / krevet",
				value: `${roomName(db, h.roomId)} / ${bedName(db, h.bedId)}`
			},
			{
				label: "Prijem",
				value: fmtDateTime(h.admittedAt)
			}
		] : [],
		blocks: [],
		tables: [{
			title: "Vitalni znakovi",
			headers: [
				"Vrijeme",
				"Temp.",
				"Tlak",
				"Puls",
				"Disanje",
				"SpO2",
				"Napomena",
				"Zaposlenik"
			],
			rows
		}]
	};
}
function mkbDoc(db) {
	return {
		...head(db, "Šifrarnik MKB-10", `${db.mkb.length} šifri`),
		meta: [],
		blocks: [],
		tables: [{
			title: "MKB-10",
			headers: [
				"Šifra",
				"Naziv",
				"Kategorija"
			],
			rows: db.mkb.map((m) => [
				m.code,
				m.name,
				m.category
			])
		}]
	};
}
/** Ispis samo bijelog papira. Ostatak Win98 prozora ne ide na pisač. */
function printCurrentPaper() {
	const wins = [...document.querySelectorAll("section.win")].filter((w) => {
		const el = w;
		return el.style.display !== "none" && !!el.querySelector("article.paper");
	});
	wins.sort((a, b) => Number(b.style.zIndex || 0) - Number(a.style.zIndex || 0));
	const src = wins[0]?.querySelector("article.paper") ?? document.querySelector("article.paper");
	if (!src) {
		window.print();
		return;
	}
	let root = document.getElementById("bis-print-root");
	if (!root) {
		root = document.createElement("div");
		root.id = "bis-print-root";
		document.body.appendChild(root);
	}
	const clone = src.cloneNode(true);
	clone.style.background = "#ffffff";
	clone.style.color = "#000000";
	clone.style.position = "static";
	clone.style.minHeight = "0";
	clone.style.height = "auto";
	clone.style.overflow = "visible";
	clone.style.width = "100%";
	clone.style.maxWidth = "100%";
	clone.style.border = "0";
	clone.style.boxShadow = "none";
	clone.style.margin = "0";
	root.replaceChildren(clone);
	const cleanup = () => {
		root?.replaceChildren();
	};
	const done = () => {
		cleanup();
		window.removeEventListener("afterprint", done);
	};
	window.addEventListener("afterprint", done);
	window.setTimeout(() => {
		window.print();
		window.setTimeout(cleanup, 2500);
	}, 60);
}
function FrmConfirmation({ windowId, params }) {
	const yesno = params.mode === "yesno";
	const okRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		okRef.current?.focus();
		const onKey = (e) => {
			if (e.key !== "Enter") return;
			e.preventDefault();
			dismiss(windowId, yesno ? "yes" : "ok");
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [windowId, yesno]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormShell, {
		commands: yesno ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			ref: okRef,
			type: "button",
			className: "btn primary",
			onClick: () => dismiss(windowId, "yes"),
			children: "Da"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => dismiss(windowId, "no"),
			children: "Ne"
		})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			ref: okRef,
			type: "button",
			className: "btn primary",
			onClick: () => dismiss(windowId, "ok"),
			children: "U redu"
		}),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: params.message })
	});
}
function FrmError({ windowId, params }) {
	const okRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		okRef.current?.focus();
		const onKey = (e) => {
			if (e.key !== "Enter") return;
			e.preventDefault();
			dismiss(windowId, "ok");
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [windowId]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			ref: okRef,
			type: "button",
			className: "btn primary",
			onClick: () => dismiss(windowId, "ok"),
			children: "U redu"
		}),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: params.message || "Dogodila se pogreška." })
	});
}
function FrmChangePassword({ windowId }) {
	const [oldP, setOld] = (0, import_react.useState)("");
	const [neu, setNeu] = (0, import_react.useState)("");
	const [again, setAgain] = (0, import_react.useState)("");
	const [errors, setErrors] = (0, import_react.useState)([]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			primary: true,
			onClick: () => void run(setErrors, async () => {
				if (neu !== again) throw new Error("Ponovljena lozinka nije ista.");
				await useBis.getState().changePassword(oldP, neu);
				await saved("Lozinka je promijenjena.");
				dismiss(windowId, "ok");
			}),
			children: "Spremi"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => dismiss(windowId, null),
			children: "Odustani"
		})] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Stara lozinka",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					type: "password",
					value: oldP,
					onChange: setOld
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Nova lozinka",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					type: "password",
					value: neu,
					onChange: setNeu
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Ponovi lozinku",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					type: "password",
					value: again,
					onChange: setAgain
				})
			})
		]
	});
}
function FrmAbout({ windowId }) {
	const db = useDb();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => dismiss(windowId),
			children: "Zatvori"
		}),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				style: { margin: "4px 0" },
				children: "BIS 98"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: db.settings.hospitalName }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				db.settings.hospitalAddress,
				", ",
				db.settings.hospitalCity
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Tel. ", db.settings.hospitalPhone] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Inačica ",
				db.settings.version,
				". Podaci ostaju u ovom pregledniku."
			] })
		]
	});
}
function FrmHelp({ windowId }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => dismiss(windowId),
			children: "Zatvori"
		}),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GB, {
			title: "Rad u sustavu",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Pacijent se upisuje u ambulantu odabirom ambulante i liječnika koji u njoj radi. Na listi tog liječnika ostaje dok se nalaz ne završi ili dok se ne otpusti." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Datumi se upisuju kao dd/mm/gggg. JMBG se sam računa iz datuma rođenja i spola, a može se i ručno ispraviti." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Administrator arhivira pacijenta. Nakon dva mjeseca arhivirani zapis se briše. Do tada se može vratiti." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Završen laboratorijski nalaz ostaje na radnom popisu tri minute, a u kartonu i povijesti ostaje." })
			]
		})
	});
}
function FrmBackup({ windowId }) {
	const [errors, setErrors] = (0, import_react.useState)([]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			primary: true,
			onClick: () => void run(setErrors, async () => {
				const json = useBis.getState().exportBackup();
				const blob = new Blob([json], { type: "application/json" });
				const a = document.createElement("a");
				a.href = URL.createObjectURL(blob);
				a.download = `bis98-${todayISO()}.json`;
				a.click();
				URL.revokeObjectURL(a.href);
				await saved("Sigurnosna kopija je preuzeta.");
				dismiss(windowId, "ok");
			}),
			children: "Preuzmi"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => dismiss(windowId, null),
			children: "Zatvori"
		})] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Kopija sadrži šifrarnike, pacijente, nalaze, hospitalizacije i korisničke račune." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Meter, { value: 100 })
		]
	});
}
function FrmRestore({ windowId }) {
	const [name, setName] = (0, import_react.useState)("");
	const [text, setText] = (0, import_react.useState)("");
	const [errors, setErrors] = (0, import_react.useState)([]);
	useDirtyFlag(windowId, !!text);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			primary: true,
			disabled: !text,
			onClick: () => void run(setErrors, async () => {
				useBis.getState().restoreBackup(text);
				await saved("Sigurnosna kopija je vraćena.");
				dismiss(windowId, "ok");
			}),
			children: "Vrati"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => dismiss(windowId, null),
			children: "Odustani"
		})] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Datoteka",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "inp",
					type: "file",
					accept: "application/json",
					onChange: async (e) => {
						const file = e.target.files?.[0];
						if (!file) return;
						setName(file.name);
						setText(await file.text());
					}
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: name ? `Učitano: ${name}` : "Odaberite JSON kopiju BIS 98." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Meter, { value: text ? 100 : 0 })
		]
	});
}
function Paper({ doc }) {
	const db = useDb();
	const meta = doc.meta.filter((m) => filled(m.value));
	const blocks = doc.blocks.filter((b) => filled(b.text));
	const tables = doc.tables.filter((t) => t.rows.some((r) => r.some((c) => filled(String(c)))));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "paper",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "hd",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: db.settings.hospitalName.toUpperCase() }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						db.settings.hospitalAddress,
						", ",
						db.settings.hospitalCity
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Tel. ", db.settings.hospitalPhone] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: doc.title }),
			doc.subtitle ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				style: {
					textAlign: "center",
					marginBottom: 8
				},
				children: doc.subtitle
			}) : null,
			meta.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "kv",
				children: meta.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					style: { display: "contents" },
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: m.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: m.value })]
				}, m.label))
			}) : null,
			blocks.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: b.title }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				style: { whiteSpace: "pre-wrap" },
				children: b.text
			})] }, b.title)),
			tables.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: t.title }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: t.headers.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: h }, h)) }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: t.rows.filter((r) => r.some((c) => filled(String(c)))).map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: r.map((c, j) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: filled(String(c)) ? c : "" }, j)) }, i)) })] })] }, t.title)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sign",
				children: doc.signer ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: doc.signer }) : null
			})
		]
	});
}
function FrmPrintPreview({ windowId, params }) {
	const db = useDb();
	const doc = (0, import_react.useMemo)(() => {
		const slot = useWm.getState().printDoc;
		if (slot && params.slot === "1") return slot;
		return buildPrint(db, params.kind ?? "", params.id ?? "");
	}, [
		db,
		params.kind,
		params.id,
		params.slot
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			primary: true,
			onClick: () => printCurrentPaper(),
			children: "Ispis"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => dismiss(windowId),
			children: "Zatvori"
		})] }),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "form-scroll",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Paper, { doc })
		})
	});
}
function Choose({ windowId, columns, rows, multi }) {
	const [q, setQ] = (0, import_react.useState)("");
	const [sel, setSel] = (0, import_react.useState)([]);
	const view = rows.filter((r) => !q.trim() || r.cells.join(" ").toLowerCase().includes(q.trim().toLowerCase()));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			primary: true,
			disabled: !sel.length,
			onClick: () => dismiss(windowId, multi ? sel.join(",") : sel[0] ?? null),
			children: "U redu"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => dismiss(windowId, null),
			children: "Odustani"
		})] }),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
			label: "Pretraga",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
				value: q,
				onChange: setQ,
				placeholder: "Upišite dio naziva"
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
			columns: columns.map((c, i) => ({
				key: c.key,
				title: c.title,
				value: (r) => r.cells[i] ?? ""
			})),
			rows: view,
			selected: sel[0] ?? null,
			onSelect: (r) => setSel(multi ? sel.includes(r.id) ? sel.filter((x) => x !== r.id) : [...sel, r.id] : [r.id]),
			onOpen: (r) => dismiss(windowId, multi ? r.id : r.id)
		})]
	});
}
function FrmSearchDialog(props) {
	const db = useDb();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Choose, {
		...props,
		columns: [
			{
				key: "p",
				title: "Prezime"
			},
			{
				key: "i",
				title: "Ime"
			},
			{
				key: "j",
				title: "JMBG"
			}
		],
		rows: db.patients.filter((p) => !p.archived).map((p) => ({
			id: p.id,
			cells: [
				p.lastName,
				p.firstName,
				p.jmbg
			]
		}))
	});
}
function FrmSelectPatient(props) {
	const db = useDb();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Choose, {
		...props,
		columns: [
			{
				key: "p",
				title: "Prezime"
			},
			{
				key: "i",
				title: "Ime"
			},
			{
				key: "j",
				title: "JMBG"
			},
			{
				key: "g",
				title: "Grad"
			}
		],
		rows: db.patients.filter((p) => !p.archived).map((p) => ({
			id: p.id,
			cells: [
				p.lastName,
				p.firstName,
				p.jmbg,
				p.city
			]
		}))
	});
}
function FrmSelectDoctor(props) {
	const db = useDb();
	const byClinic = props.params.clinicId ? doctorsInClinic(db, props.params.clinicId) : null;
	const byDept = props.params.departmentId ? doctorsInDept(db, props.params.departmentId) : null;
	const list = byClinic ?? byDept ?? db.employees.filter((e) => e.active && e.profession === "liječnik");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Choose, {
		...props,
		columns: [
			{
				key: "p",
				title: "Prezime"
			},
			{
				key: "i",
				title: "Ime"
			},
			{
				key: "t",
				title: "Titula"
			}
		],
		rows: list.map((e) => ({
			id: e.id,
			cells: [
				e.lastName,
				e.firstName,
				e.title
			]
		}))
	});
}
function FrmSelectKlinika(props) {
	const db = useDb();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Choose, {
		...props,
		columns: [{
			key: "c",
			title: "Oznaka"
		}, {
			key: "n",
			title: "Naziv"
		}],
		rows: db.klinike.filter((k) => k.active).map((k) => ({
			id: k.id,
			cells: [k.code, k.name]
		}))
	});
}
function FrmSelectDepartment(props) {
	const db = useDb();
	const rows = db.departments.filter((d) => d.active && (!props.params.klinikaId || d.klinikaId === props.params.klinikaId));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Choose, {
		...props,
		columns: [
			{
				key: "c",
				title: "Oznaka"
			},
			{
				key: "n",
				title: "Naziv"
			},
			{
				key: "k",
				title: "Klinika"
			}
		],
		rows: rows.map((d) => ({
			id: d.id,
			cells: [
				d.code,
				d.name,
				db.klinike.find((k) => k.id === d.klinikaId)?.name ?? ""
			]
		}))
	});
}
function FrmSelectClinic(props) {
	const db = useDb();
	const allow = props.params.ids ? new Set(props.params.ids.split(",").filter(Boolean)) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Choose, {
		...props,
		columns: [{
			key: "n",
			title: "Ambulanta"
		}, {
			key: "l",
			title: "Lokacija"
		}],
		rows: db.clinics.filter((c) => c.active && (!allow || allow.has(c.id))).map((c) => ({
			id: c.id,
			cells: [c.name, c.location]
		}))
	});
}
function FrmSelectDiagnosis(props) {
	const db = useDb();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Choose, {
		...props,
		columns: [{
			key: "c",
			title: "Šifra"
		}, {
			key: "n",
			title: "Naziv"
		}],
		rows: db.mkb.map((m) => ({
			id: m.code,
			cells: [m.code, m.name]
		}))
	});
}
function FrmDiagnosisSelection(props) {
	const db = useDb();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Choose, {
		...props,
		multi: true,
		columns: [{
			key: "c",
			title: "Šifra"
		}, {
			key: "n",
			title: "Naziv"
		}],
		rows: db.mkb.map((m) => ({
			id: m.code,
			cells: [m.code, m.name]
		}))
	});
}
function FrmSelectMedication(props) {
	const db = useDb();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Choose, {
		...props,
		columns: [
			{
				key: "c",
				title: "ATC"
			},
			{
				key: "n",
				title: "Naziv"
			},
			{
				key: "f",
				title: "Oblik"
			}
		],
		rows: db.atc.map((a) => ({
			id: a.code,
			cells: [
				a.code,
				a.name,
				a.form
			]
		}))
	});
}
function FrmSelectLaboratoryGroup(props) {
	const db = useDb();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Choose, {
		...props,
		columns: [{
			key: "c",
			title: "Oznaka"
		}, {
			key: "n",
			title: "Naziv"
		}],
		rows: db.labGroups.map((g) => ({
			id: g.id,
			cells: [g.code, g.name]
		}))
	});
}
function FrmSelectRoom(props) {
	const rows = useDb().rooms.filter((r) => !props.params.departmentId || r.departmentId === props.params.departmentId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Choose, {
		...props,
		columns: [{
			key: "c",
			title: "Soba"
		}, {
			key: "o",
			title: "Opis"
		}],
		rows: rows.map((r) => ({
			id: r.id,
			cells: [r.code, r.description]
		}))
	});
}
function FrmSelectBed(props) {
	const rows = useDb().beds.filter((b) => (!props.params.roomId || b.roomId === props.params.roomId) && b.status !== "izvan uporabe");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Choose, {
		...props,
		columns: [{
			key: "c",
			title: "Krevet"
		}, {
			key: "s",
			title: "Status"
		}],
		rows: rows.map((b) => ({
			id: b.id,
			cells: [b.code, b.status]
		}))
	});
}
function FrmReportTemplates({ windowId }) {
	const db = useDb();
	const session = useSession();
	const [sel, setSel] = (0, import_react.useState)(null);
	const [name, setName] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("Općenito");
	const [body, setBody] = (0, import_react.useState)("");
	const [shared, setShared] = (0, import_react.useState)(true);
	const [errors, setErrors] = (0, import_react.useState)([]);
	const mine = db.templates.filter((t) => t.shared || t.ownerId === session?.employeeId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				primary: true,
				onClick: () => void run(setErrors, async () => {
					const id = useBis.getState().saveTemplate({
						id: sel ?? void 0,
						name,
						category,
						body,
						shared
					});
					setSel(id);
					await saved();
				}),
				children: "Spremi"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: !sel,
				onClick: () => void run(setErrors, async () => {
					if (!sel) return;
					useBis.getState().deleteTemplate(sel);
					setSel(null);
					setName("");
					setBody("");
					await saved("Predložak je obrisan.");
				}),
				children: "Obriši"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => dismiss(windowId),
				children: "Zatvori"
			})
		] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cols",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Naziv",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
						value: name,
						onChange: setName
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Kategorija",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
						value: category,
						onChange: setCategory
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
				label: "Zajednički predložak",
				checked: shared,
				onChange: setShared
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Tekst",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
					value: body,
					onChange: setBody,
					rows: 6
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
				columns: [{
					key: "n",
					title: "Naziv",
					value: (r) => r.name
				}, {
					key: "k",
					title: "Kategorija",
					value: (r) => r.category
				}],
				rows: mine,
				selected: sel,
				onSelect: (r) => {
					setSel(r.id);
					setName(r.name);
					setCategory(r.category);
					setBody(r.body);
					setShared(r.shared);
				}
			})
		]
	});
}
var STATUSES = [
	"novi",
	"prihvaćen",
	"u obradi",
	"završen",
	"poslan"
];
function FrmLaboratoryMain({ windowId }) {
	const db = useDb();
	const visible = db.labRequests.filter((r) => labStillListed(r.releasedAt));
	const counts = STATUSES.map((s) => ({
		id: s,
		n: visible.filter((r) => r.status === s).length
	}));
	const recent = visible.slice(0, 40);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				primary: true,
				onClick: () => useWm.getState().open("frmLaboratoryRequests"),
				children: "Zahtjevi"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => useWm.getState().open("frmLaboratoryRequestDetails"),
				children: "Novi zahtjev"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => useWm.getState().open("frmReportLab"),
				children: "Izvješće"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => dismiss(windowId),
				children: "Zatvori"
			})
		] }),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GB, {
			title: "Stanje",
			children: counts.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				c.id,
				": ",
				c.n
			] }, c.id))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grow",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
				columns: [
					{
						key: "i",
						title: "Broj",
						value: (r) => r.id
					},
					{
						key: "p",
						title: "Pacijent",
						value: (r) => patName(db, r.patientId)
					},
					{
						key: "d",
						title: "Datum",
						value: (r) => fmtDateTime(r.at)
					},
					{
						key: "s",
						title: "Status",
						value: (r) => r.status
					},
					{
						key: "n",
						title: "Parametri",
						value: (r) => r.paramIds.length
					}
				],
				rows: recent,
				onOpen: (r) => useWm.getState().open(r.status === "poslan" ? "frmLaboratoryResults" : "frmLaboratoryProcessing", { requestId: r.id })
			})
		})]
	});
}
function FrmLaboratoryRequests({ windowId }) {
	const db = useDb();
	const [status, setStatus] = (0, import_react.useState)("");
	const [sel, setSel] = (0, import_react.useState)(null);
	const [errors, setErrors] = (0, import_react.useState)([]);
	const rows = db.labRequests.filter((r) => labStillListed(r.releasedAt) && (!status || r.status === status));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => useWm.getState().open("frmLaboratoryRequestDetails"),
				children: "Novi"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: !sel,
				onClick: () => void run(setErrors, async () => {
					if (!sel) return;
					useBis.getState().acceptLabRequest(sel);
					await saved("Zahtjev je prihvaćen.");
				}),
				children: "Prihvati"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: !sel,
				onClick: () => sel && useWm.getState().open("frmLaboratoryProcessing", { requestId: sel }),
				children: "Obradi"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: !sel,
				onClick: () => sel && useWm.getState().open("frmLaboratoryResults", { requestId: sel }),
				children: "Rezultati"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: !sel,
				onClick: () => sel && useWm.getState().open("frmLaboratoryPrint", { requestId: sel }),
				children: "Ispis"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: !sel || !db.labRequests.some((r) => r.id === sel && (r.status === "poslan" || r.status === "završen")),
				onClick: () => void run(setErrors, async () => {
					if (!sel) return;
					useBis.getState().releaseLab(sel);
					setSel(null);
					await saved("Pacijent je otpušten s liste tekućih zahtjeva.");
				}),
				children: "Otpusti"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => dismiss(windowId),
				children: "Zatvori"
			})
		] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Status",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
					value: status,
					onChange: setStatus,
					options: [{
						value: "",
						label: "Svi"
					}, ...STATUSES.map((s) => ({
						value: s,
						label: s
					}))]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grow",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
					columns: [
						{
							key: "i",
							title: "Broj",
							value: (r) => r.id
						},
						{
							key: "p",
							title: "Pacijent",
							value: (r) => patName(db, r.patientId)
						},
						{
							key: "l",
							title: "Liječnik",
							value: (r) => empName(db, r.doctorId)
						},
						{
							key: "d",
							title: "Datum",
							value: (r) => fmtDateTime(r.at)
						},
						{
							key: "s",
							title: "Status",
							value: (r) => r.status
						},
						{
							key: "n",
							title: "Parametri",
							value: (r) => r.paramIds.length
						},
						{
							key: "o",
							title: "Napomena",
							value: (r) => r.note
						}
					],
					rows,
					selected: sel,
					onSelect: (r) => setSel(r.id),
					onOpen: (r) => useWm.getState().open("frmLaboratoryRequestDetails", { requestId: r.id })
				})
			})
		]
	});
}
function FrmLaboratoryRequestDetails({ windowId, params }) {
	const db = useDb();
	const session = useSession();
	const existing = db.labRequests.find((r) => r.id === params.requestId);
	const [patientId, setPatientId] = (0, import_react.useState)(params.patientId ?? "");
	const [doctorId, setDoctorId] = (0, import_react.useState)(params.doctorId || (session?.role === "lijecnik" ? session.employeeId : ""));
	const [note, setNote] = (0, import_react.useState)("");
	const [picked, setPicked] = (0, import_react.useState)([]);
	const [errors, setErrors] = (0, import_react.useState)([]);
	const patient = db.patients.find((p) => p.id === (existing?.patientId ?? patientId));
	const doctors = db.employees.filter((e) => e.active && e.profession === "liječnik");
	if (existing) {
		const paramsOf = existing.paramIds.map((id) => db.labParams.find((p) => p.id === id)).filter((p) => !!p);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
			commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
					disabled: existing.status !== "novi" && existing.status !== "prihvaćen",
					onClick: () => void run(setErrors, async () => {
						useBis.getState().acceptLabRequest(existing.id);
						await saved("Zahtjev je prihvaćen.");
					}),
					children: "Prihvati"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
					onClick: () => useWm.getState().open("frmLaboratoryProcessing", { requestId: existing.id }),
					children: "Obradi"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
					onClick: () => useWm.getState().open("frmLaboratoryResults", { requestId: existing.id }),
					children: "Rezultati"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
					onClick: () => useWm.getState().open("frmLaboratoryPrint", { requestId: existing.id }),
					children: "Ispis"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
					onClick: () => dismiss(windowId),
					children: "Zatvori"
				})
			] }),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "idbar",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: existing.id }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						patName(db, existing.patientId),
						" · ",
						existing.status
					] })] })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Liječnik: ", empName(db, existing.doctorId)] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Vrijeme: ", fmtDateTime(existing.at)] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Napomena: ", existing.note || "—"] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GB, {
					title: "Traženi parametri",
					children: paramsOf.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						p.name,
						" · ",
						p.unit || p.resultType,
						" · ref. ",
						p.refRange || "—"
					] }, p.id))
				})
			]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			primary: true,
			onClick: () => void run(setErrors, async () => {
				const id = useBis.getState().createLabRequest({
					patientId,
					doctorId,
					note,
					paramIds: picked
				});
				await saved("Laboratorijski zahtjev je kreiran.");
				dismiss(windowId);
				useWm.getState().open("frmLaboratoryRequestDetails", { requestId: id });
			}),
			children: "Spremi"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => dismiss(windowId),
			children: "Odustani"
		})] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Pacijent",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "num",
					style: { width: "100%" },
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
						value: patient ? `${patient.lastName} ${patient.firstName}` : "",
						readOnly: true
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => void run(setErrors, async () => {
							const id = await useWm.getState().openModal("frmSelectPatient");
							if (id) setPatientId(id);
						}),
						children: "Odaberi"
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Liječnik",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
					value: doctorId,
					onChange: setDoctorId,
					options: [{
						value: "",
						label: "— odaberite —"
					}, ...doctors.map((e) => ({
						value: e.id,
						label: `${e.title} ${e.lastName} ${e.firstName}`.trim()
					}))]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Napomena",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
					value: note,
					onChange: setNote,
					rows: 2
				})
			}),
			db.labGroups.map((g) => {
				const list = db.labParams.filter((p) => p.groupId === g.id && p.active);
				if (!list.length) return null;
				const all = list.every((p) => picked.includes(p.id));
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GB, {
					title: `${g.code} ${g.name}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
						checked: all,
						label: "Cijela grupa",
						onChange: (on) => {
							setPicked((cur) => {
								const ids = list.map((p) => p.id);
								return on ? [.../* @__PURE__ */ new Set([...cur, ...ids])] : cur.filter((id) => !ids.includes(id));
							});
						}
					}), list.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
						checked: picked.includes(p.id),
						label: `${p.name}${p.unit ? ` (${p.unit})` : ""}`,
						onChange: (on) => setPicked((cur) => on ? [...cur, p.id] : cur.filter((id) => id !== p.id))
					}, p.id))]
				}, g.id);
			})
		]
	});
}
function FrmLaboratoryProcessing({ windowId, params }) {
	const db = useDb();
	const req = db.labRequests.find((r) => r.id === params.requestId);
	const initial = (0, import_react.useMemo)(() => {
		if (!req) return [];
		return req.paramIds.map((paramId) => {
			const hit = db.labResults.find((r) => r.requestId === req.id && r.paramId === paramId);
			return {
				paramId,
				value: hit?.value ?? "",
				note: hit?.note ?? ""
			};
		});
	}, [req?.id]);
	const [rows, setRows] = (0, import_react.useState)(initial);
	const [errors, setErrors] = (0, import_react.useState)([]);
	if (!req) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => dismiss(windowId),
			children: "Zatvori"
		}),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Zahtjev nije odabran." }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => useWm.getState().open("frmLaboratoryRequests"),
			children: "Popis zahtjeva"
		})]
	});
	const locked = req.status === "poslan";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				primary: true,
				disabled: locked,
				onClick: () => void run(setErrors, async () => {
					useBis.getState().saveLabResults(req.id, rows);
					await saved("Rezultati su spremljeni.");
				}),
				children: "Spremi"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: locked || req.status === "završen",
				onClick: () => void run(setErrors, async () => {
					useBis.getState().saveLabResults(req.id, rows);
					useBis.getState().setLabStatus(req.id, "završen");
					await saved("Nalaz je označen završenim.");
				}),
				children: "Završi"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: locked,
				onClick: () => void run(setErrors, async () => {
					useBis.getState().saveLabResults(req.id, rows);
					useBis.getState().sendLabToDoctor(req.id);
					await saved("Nalaz je poslan liječniku.");
				}),
				children: "Pošalji liječniku"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: req.status !== "poslan" && req.status !== "završen",
				onClick: () => void run(setErrors, async () => {
					useBis.getState().releaseLab(req.id);
					await saved("Pacijent je otpušten s liste tekućih zahtjeva.");
					dismiss(windowId);
				}),
				children: "Otpusti"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => useWm.getState().open("frmLaboratoryPrint", { requestId: req.id }),
				children: "Ispis"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => dismiss(windowId),
				children: "Zatvori"
			})
		] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "idbar",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: req.id }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					patName(db, req.patientId),
					" · ",
					req.status,
					" · ",
					empName(db, req.doctorId)
				] })] })
			}),
			locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Nalaz je poslan i zaključan." }) : null,
			rows.map((row, i) => {
				const param = db.labParams.find((p) => p.id === row.paramId);
				const flag = param ? rangeFlag(param.refRange, row.value) : "";
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GB, {
					title: param?.name ?? row.paramId,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "hint",
							children: [
								"Ref. ",
								param?.refRange || "—",
								" ",
								param?.unit ? `· ${param.unit}` : "",
								" ",
								flag ? `· ${flag}` : ""
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Rezultat",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
								value: row.value,
								disabled: locked,
								onChange: (v) => setRows((list) => list.map((x, n) => n === i ? {
									...x,
									value: v
								} : x))
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Napomena",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
								value: row.note,
								disabled: locked,
								onChange: (v) => setRows((list) => list.map((x, n) => n === i ? {
									...x,
									note: v
								} : x))
							})
						})
					]
				}, row.paramId);
			})
		]
	});
}
function FrmLaboratoryResults({ windowId, params }) {
	const db = useDb();
	const req = db.labRequests.find((r) => r.id === params.requestId);
	if (!req) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Nalaz nije pronađen." }) });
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
			note: hit?.note ?? ""
		};
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => useWm.getState().open("frmLaboratoryPrint", { requestId: req.id }),
				children: "Ispis"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => useWm.getState().open("frmPatientCard", { patientId: req.patientId }),
				children: "Karton"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => dismiss(windowId),
				children: "Zatvori"
			})
		] }),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "idbar",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: patName(db, req.patientId) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				req.id,
				" · ",
				req.status,
				" · ",
				fmtDateTime(req.at)
			] })] })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grow",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
				columns: [
					{
						key: "n",
						title: "Parametar",
						value: (r) => r.name
					},
					{
						key: "v",
						title: "Rezultat",
						value: (r) => r.value || "—"
					},
					{
						key: "u",
						title: "Jedinica",
						value: (r) => r.unit
					},
					{
						key: "r",
						title: "Raspon",
						value: (r) => r.ref
					},
					{
						key: "f",
						title: "Oznaka",
						value: (r) => r.flag
					},
					{
						key: "o",
						title: "Napomena",
						value: (r) => r.note
					}
				],
				rows
			})
		})]
	});
}
function FrmLaboratoryHistory({ windowId, params }) {
	const db = useDb();
	const [patientId, setPatientId] = (0, import_react.useState)(params.patientId ?? "");
	const [errors, setErrors] = (0, import_react.useState)([]);
	const rows = db.labRequests.filter((r) => !patientId || r.patientId === patientId);
	const patient = db.patients.find((p) => p.id === patientId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => dismiss(windowId),
			children: "Zatvori"
		}),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Pacijent",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "num",
					style: { width: "100%" },
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
							value: patient ? `${patient.lastName} ${patient.firstName}` : "Svi pacijenti",
							readOnly: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
							onClick: () => void run(setErrors, async () => {
								const id = await useWm.getState().openModal("frmSelectPatient");
								if (id) setPatientId(id);
							}),
							children: "Odaberi"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
							onClick: () => setPatientId(""),
							children: "Svi"
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grow",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
					columns: [
						{
							key: "i",
							title: "Broj",
							value: (r) => r.id
						},
						{
							key: "p",
							title: "Pacijent",
							value: (r) => patName(db, r.patientId)
						},
						{
							key: "d",
							title: "Datum",
							value: (r) => fmtDateTime(r.at)
						},
						{
							key: "s",
							title: "Status",
							value: (r) => r.status
						},
						{
							key: "n",
							title: "Uneseno",
							value: (r) => db.labResults.filter((x) => x.requestId === r.id && x.value).length + "/" + r.paramIds.length
						}
					],
					rows,
					onOpen: (r) => useWm.getState().open("frmLaboratoryResults", { requestId: r.id })
				})
			})
		]
	});
}
function FrmLaboratoryPrint({ params }) {
	const doc = buildPrint(useDb(), "lab", params.requestId ?? "");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			primary: true,
			onClick: () => printCurrentPaper(),
			children: "Ispiši"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => useWm.getState().open("frmPrintPreview", {
				kind: "lab",
				id: params.requestId ?? ""
			}),
			children: "Pregled"
		})] }),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Paper, { doc })
	});
}
function blankPatient() {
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
		notes: ""
	};
}
function PatientEditor({ windowId, params, mode }) {
	const db = useDb();
	const existing = mode === "edit" ? db.patients.find((p) => p.id === params.patientId) : void 0;
	const [form, setForm] = (0, import_react.useState)(() => existing ? { ...existing } : blankPatient());
	const [tab, setTab] = (0, import_react.useState)("osn");
	const [errors, setErrors] = (0, import_react.useState)([]);
	const [dirty, setDirty] = (0, import_react.useState)(false);
	const [jmbgLock, setJmbgLock] = (0, import_react.useState)(mode === "edit");
	useDirtyFlag(windowId, dirty);
	function set(k, v) {
		setForm((f) => ({
			...f,
			[k]: v
		}));
		setDirty(true);
	}
	function identity(next) {
		setForm((f) => {
			const birthDate = next.birthDate ?? f.birthDate;
			const sex = next.sex ?? f.sex;
			let jmbg = f.jmbg;
			if (!jmbgLock && birthDate && (sex === "M" || sex === "Ž")) try {
				jmbg = makeJmbg(birthDate, sex === "Ž", "41", 20 + Math.floor(Math.random() * 300));
			} catch {}
			return {
				...f,
				birthDate,
				sex,
				jmbg
			};
		});
		setDirty(true);
	}
	async function save(andNew) {
		await run(setErrors, async () => {
			const id = useBis.getState().savePatient({
				...form,
				id: mode === "edit" ? params.patientId : void 0
			});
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
	if (mode === "edit" && !existing) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Pacijent nije pronađen." }) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "form",
		onSubmit: (e) => {
			e.preventDefault();
			save(false);
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "form-scroll",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tabs, {
					value: tab,
					onChange: setTab,
					tabs: [
						{
							id: "osn",
							label: "Osnovni podaci"
						},
						{
							id: "kon",
							label: "Kontakt"
						},
						{
							id: "skr",
							label: "Roditelj / skrbnik"
						},
						{
							id: "zdr",
							label: "Zdravstveni podaci"
						}
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "tabbody",
					children: [
						tab === "osn" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Ime",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
									value: form.firstName,
									onChange: (v) => set("firstName", v)
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Prezime",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
									value: form.lastName,
									onChange: (v) => set("lastName", v)
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "JMBG",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "num",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
										value: form.jmbg,
										maxLength: 13,
										onChange: (v) => {
											setJmbgLock(true);
											set("jmbg", v.replace(/\D/g, "").slice(0, 13));
										}
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
										onClick: () => {
											setJmbgLock(false);
											identity({});
										},
										children: "Generiraj"
									})]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Datum rođenja",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
									type: "date",
									value: form.birthDate,
									onChange: (v) => identity({ birthDate: v })
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Spol",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radios, {
									name: "sex" + windowId,
									value: form.sex,
									onChange: (v) => identity({ sex: v }),
									options: [
										{
											value: "M",
											label: "Muški"
										},
										{
											value: "Ž",
											label: "Ženski"
										},
										{
											value: "N",
											label: "Nepoznato"
										}
									]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Mjesto rođenja",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
									value: form.birthPlace,
									onChange: (v) => set("birthPlace", v)
								})
							})
						] }) : null,
						tab === "kon" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Ulica",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
									value: form.street,
									onChange: (v) => set("street", v)
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Kućni broj",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
									value: form.houseNo,
									onChange: (v) => set("houseNo", v)
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Grad",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CityBox, {
									city: form.city,
									places: allPlaces(db),
									onChange: (v) => set("city", v),
									onPick: (city, postal) => {
										setForm((f) => ({
											...f,
											city,
											postal
										}));
										setDirty(true);
									}
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Poštanski broj",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
									value: form.postal,
									onChange: (v) => set("postal", v)
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Telefon",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
									value: form.phone,
									onChange: (v) => set("phone", v)
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "E-mail",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
									value: form.email,
									onChange: (v) => set("email", v)
								})
							})
						] }) : null,
						tab === "skr" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Ime",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
									value: form.guardianFirst,
									onChange: (v) => set("guardianFirst", v)
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Prezime",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
									value: form.guardianLast,
									onChange: (v) => set("guardianLast", v)
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Telefon",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
									value: form.guardianPhone,
									onChange: (v) => set("guardianPhone", v)
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Odnos",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
									value: form.guardianRelation,
									onChange: (v) => set("guardianRelation", v),
									options: [
										"",
										"majka",
										"otac",
										"skrbnik",
										"supružnik",
										"drugo"
									].map((v) => ({
										value: v,
										label: v || "—"
									}))
								})
							})
						] }) : null,
						tab === "zdr" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Osiguranje",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
									allowCustom: true,
									value: form.insurance,
									onChange: (v) => set("insurance", v),
									options: INSURERS.map((v) => ({
										value: v,
										label: v
									}))
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Broj osiguranika",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
									value: form.insuranceNo,
									placeholder: "prazno = 038-5XX-XXX",
									onChange: (v) => set("insuranceNo", v)
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Napomene",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
									value: form.notes,
									onChange: (v) => set("notes", v)
								})
							})
						] }) : null
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cmdbar",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
					type: "submit",
					primary: true,
					children: "Spremi"
				}),
				mode === "new" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
					onClick: () => void save(true),
					children: "Spremi i novi"
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
					onClick: () => {
						setForm(existing ? { ...existing } : blankPatient());
						setDirty(false);
						setErrors([]);
					},
					children: "Poništi"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
					onClick: () => dismiss(windowId),
					children: "Odustani"
				})
			]
		})]
	});
}
function FrmPatientRegistration(props) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatientEditor, {
		...props,
		mode: "new"
	});
}
function FrmPatientEdit(props) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatientEditor, {
		...props,
		mode: "edit"
	});
}
function FrmPatientSearch({ windowId }) {
	const db = useDb();
	const [first, setFirst] = (0, import_react.useState)("");
	const [last, setLast] = (0, import_react.useState)("");
	const [jmbg, setJmbg] = (0, import_react.useState)("");
	const [birth, setBirth] = (0, import_react.useState)("");
	const [applied, setApplied] = (0, import_react.useState)({
		first: "",
		last: "",
		jmbg: "",
		birth: ""
	});
	const [showArch, setShowArch] = (0, import_react.useState)(false);
	const [sel, setSel] = (0, import_react.useState)(null);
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
	function openCard(id) {
		const p = db.patients.find((x) => x.id === id);
		if (!p) return;
		useWm.getState().open("frmPatientCard", { patientId: id }, `Karton — ${p.lastName} ${p.firstName}`);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: !sel,
				onClick: () => sel && openCard(sel),
				children: "Otvori karton"
			}),
			role && can(role, "patient.write") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => useWm.getState().open("frmPatientRegistration"),
				children: "Novi pacijent"
			}) : null,
			role && can(role, "clinic.work") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: !sel,
				onClick: () => sel && useWm.getState().open("frmPatientAdmission", { patientId: sel }),
				children: "Upiši u ambulantu"
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: !sel,
				onClick: () => sel && useWm.getState().open("frmPrintPreview", {
					kind: "patient",
					id: sel
				}),
				children: "Ispis"
			}),
			admin && sel && !db.patients.find((p) => p.id === sel)?.archived ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => void (async () => {
					if (!sel || !await confirm("Arhivirati pacijenta? Nakon dva mjeseca zapis se briše.")) return;
					try {
						useBis.getState().archivePatient(sel);
						await saved("Pacijent je arhiviran.");
					} catch (e) {
						await useWm.getState().openModal("frmError", {
							title: "Greška",
							message: e instanceof Error ? e.message : "Greška"
						});
					}
				})(),
				children: "Arhiviraj"
			}) : null,
			admin && sel && db.patients.find((p) => p.id === sel)?.archived ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => void (async () => {
					if (!sel) return;
					try {
						useBis.getState().restorePatient(sel);
						await saved("Pacijent je vraćen iz arhive.");
					} catch (e) {
						await useWm.getState().openModal("frmError", {
							title: "Greška",
							message: e instanceof Error ? e.message : "Greška"
						});
					}
				})(),
				children: "Vrati iz arhive"
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => dismiss(windowId),
				children: "Zatvori"
			})
		] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cols",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Ime",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
							value: first,
							onChange: setFirst
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Prezime",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
							value: last,
							onChange: setLast
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "JMBG",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
							value: jmbg,
							onChange: setJmbg
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Datum rođenja",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
							type: "date",
							value: birth,
							onChange: setBirth
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cmdbar",
				style: {
					border: "none",
					padding: "4px 0"
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						primary: true,
						onClick: () => setApplied({
							first,
							last,
							jmbg,
							birth
						}),
						children: "Pretraži"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
						onClick: () => {
							setFirst("");
							setLast("");
							setJmbg("");
							setBirth("");
							setApplied({
								first: "",
								last: "",
								jmbg: "",
								birth: ""
							});
						},
						children: "Očisti"
					}),
					admin ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "check",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: showArch,
							onChange: (e) => setShowArch(e.target.checked)
						}), " Prikaži arhivirane"]
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grow",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
					columns: [
						{
							key: "id",
							title: "ID pacijenta",
							value: (r) => r.id
						},
						{
							key: "i",
							title: "Ime",
							value: (r) => r.firstName
						},
						{
							key: "p",
							title: "Prezime",
							value: (r) => r.lastName
						},
						{
							key: "j",
							title: "JMBG",
							value: (r) => r.jmbg
						},
						{
							key: "d",
							title: "Datum rođenja",
							value: (r) => fmtDate(r.birthDate)
						},
						{
							key: "s",
							title: "Spol",
							value: (r) => r.sex
						},
						{
							key: "g",
							title: "Grad",
							value: (r) => r.city
						},
						{
							key: "t",
							title: "Telefon",
							value: (r) => r.phone
						}
					],
					rows,
					selected: sel,
					onSelect: (r) => setSel(r.id),
					onOpen: (r) => openCard(r.id)
				})
			})
		]
	});
}
function FrmPatientCard({ windowId, params }) {
	const db = useDb();
	const p = db.patients.find((x) => x.id === params.patientId);
	const [tab, setTab] = (0, import_react.useState)("osn");
	const [printOn, setPrintOn] = (0, import_react.useState)({
		dx: true,
		th: true,
		hosp: false,
		lab: false,
		ref: false,
		vit: false
	});
	const [refPick, setRefPick] = (0, import_react.useState)(null);
	const [refNoIn, setRefNoIn] = (0, import_react.useState)("");
	const [refErr, setRefErr] = (0, import_react.useState)([]);
	const role = useSession()?.role;
	const open = useWm.getState().open;
	if (!p) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Pacijent nije pronađen." }) });
	const id = p.id;
	const exams = db.examinations.filter((e) => e.patientId === id);
	const visits = db.visits.filter((v) => v.patientId === id);
	const dx = db.diagnoses.filter((d) => d.patientId === id);
	const labs = db.labRequests.filter((r) => r.patientId === id);
	const th = db.therapies.filter((t) => t.patientId === id);
	const refs = db.referrals.filter((r) => r.patientId === id);
	const hosps = db.hospitalizations.filter((h) => h.patientId === id);
	const canLink = !!role && (can(role, "clinic.work") || can(role, "patient.write") || can(role, "hosp.admit") || can(role, "hosp.doctor"));
	const used = [...visits.map((v) => {
		const pending = !!(v.referralLater && !v.referralId);
		const ref = v.referralId ? db.referrals.find((r) => r.id === v.referralId) : void 0;
		const exam = exams.find((e) => e.id === v.examinationId);
		return {
			id: "V-" + v.id,
			source: "visit",
			sourceId: v.id,
			pending,
			datum: `${fmtDate(v.date)} ${v.time}`,
			vrsta: "Ambulantni pregled",
			mjesto: db.clinics.find((c) => c.id === v.clinicId)?.name ?? "",
			uputnica: pending ? "" : v.noReferral ? "bez uputnice" : ref?.refNo || "",
			status: pending ? "čeka se uputnica" : v.noReferral ? "bez uputnice" : ref ? "iskorištena" : v.status,
			detalj: exam ? `${exam.number} · ${exam.status}` : v.reason,
			sort: `${v.date}T${v.time || "00:00"}`
		};
	}), ...hosps.map((h) => {
		const pending = !!(h.referralLater && !h.referralId);
		const ref = h.referralId ? db.referrals.find((r) => r.id === h.referralId) : void 0;
		return {
			id: "H-" + h.id,
			source: "hosp",
			sourceId: h.id,
			pending,
			datum: fmtDateTime(h.admittedAt),
			vrsta: "Hospitalizacija",
			mjesto: db.departments.find((d) => d.id === h.departmentId)?.name ?? "",
			uputnica: pending ? "" : h.noReferral ? "bez uputnice" : ref?.refNo || "",
			status: pending ? "čeka se uputnica" : h.noReferral ? "bez uputnice" : ref ? "iskorištena" : h.status,
			detalj: h.diagnosisCode ? `${h.diagnosisCode} ${h.diagnosisName}` : h.reason,
			sort: h.admittedAt
		};
	})].sort((a, b) => a.pending === b.pending ? b.sort.localeCompare(a.sort) : a.pending ? -1 : 1);
	const pickedUsed = used.find((r) => r.id === refPick) ?? used.find((r) => r.pending) ?? null;
	const vitals = db.vitals.filter((v) => v.patientId === id);
	const daily = db.dailyReports.filter((d) => d.patientId === id);
	const discs = db.discharges.filter((d) => d.patientId === id);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			role && can(role, "clinic.exam") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => open("frmMedicalExamination", { patientId: id }),
				children: "Novi pregled"
			}) : null,
			role && can(role, "clinic.exam") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => open("frmReferralCreate", { patientId: id }),
				children: "Nova uputnica"
			}) : null,
			role && can(role, "lab.order") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => open("frmLaboratoryRequestDetails", { patientId: id }),
				children: "Novi laboratorijski zahtjev"
			}) : null,
			role && can(role, "hosp.admit") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => open("frmHospitalAdmission", { patientId: id }),
				children: "Hospitalizacija"
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => {
					useWm.getState().setPrint(patientPrint(db, id, printOn));
					open("frmPrintPreview", {
						slot: "1",
						kind: "patient",
						id
					});
				},
				children: "Ispis kartona"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => useWm.getState().setStatus("Karton je osvježen."),
				children: "Osvježi"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => dismiss(windowId),
				children: "Zatvori"
			})
		] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "idbar",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
						p.lastName,
						" ",
						p.firstName
					] }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["JMBG: ", p.jmbg] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						"Rođen: ",
						fmtDate(p.birthDate),
						" (",
						ageOf(p.birthDate),
						" god.)"
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Spol: ", p.sex] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Interni broj: ", p.id] }),
					p.archived ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: "ARHIVIRAN" }) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cmdbar",
				style: {
					border: "none",
					flexWrap: "wrap"
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Na ispisu kartona:" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
						label: "Dijagnoze",
						checked: printOn.dx,
						onChange: (v) => setPrintOn({
							...printOn,
							dx: v
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
						label: "Terapije",
						checked: printOn.th,
						onChange: (v) => setPrintOn({
							...printOn,
							th: v
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
						label: "Hospitalizacije",
						checked: printOn.hosp,
						onChange: (v) => setPrintOn({
							...printOn,
							hosp: v
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
						label: "Laboratorij",
						checked: printOn.lab,
						onChange: (v) => setPrintOn({
							...printOn,
							lab: v
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
						label: "Uputnice",
						checked: printOn.ref,
						onChange: (v) => setPrintOn({
							...printOn,
							ref: v
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
						label: "Vitalni znakovi",
						checked: printOn.vit,
						onChange: (v) => setPrintOn({
							...printOn,
							vit: v
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tabs, {
				value: tab,
				onChange: setTab,
				tabs: [
					{
						id: "osn",
						label: "Osnovni podaci"
					},
					{
						id: "amb",
						label: "Ambulantni pregledi"
					},
					{
						id: "nal",
						label: "Liječnički nalazi"
					},
					{
						id: "dij",
						label: "Dijagnoze"
					},
					{
						id: "lab",
						label: "Laboratorijski nalazi"
					},
					{
						id: "ter",
						label: "Terapije"
					},
					{
						id: "upu",
						label: "Uputnice"
					},
					{
						id: "hos",
						label: "Hospitalizacije"
					},
					{
						id: "vit",
						label: "Vitalni znakovi"
					},
					{
						id: "dn",
						label: "Dnevna izvješća"
					},
					{
						id: "otp",
						label: "Otpusna pisma"
					},
					{
						id: "dok",
						label: "Iskorištene uputnice"
					}
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "tabbody grow",
				children: [
					tab === "osn" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GB, {
						title: "Identitet",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								p.street,
								" ",
								p.houseNo,
								", ",
								p.postal,
								" ",
								p.city
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								"Tel. ",
								p.phone,
								" ",
								p.email
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Rođen u: ", p.birthPlace] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								"Osiguranje: ",
								p.insurance,
								" ",
								p.insuranceNo
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								"Skrbnik: ",
								p.guardianLast,
								" ",
								p.guardianFirst,
								" ",
								p.guardianRelation,
								" ",
								p.guardianPhone
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Napomene: ", p.notes || "—"] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "cmdbar",
								style: { border: "none" },
								children: role && can(role, "patient.write") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
									onClick: () => open("frmPatientEdit", { patientId: id }),
									children: "Uredi podatke"
								}) : null
							})
						]
					}) : null,
					tab === "amb" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
						columns: [
							{
								key: "d",
								title: "Datum",
								value: (r) => `${fmtDate(r.date)} ${r.time}`
							},
							{
								key: "a",
								title: "Ambulanta",
								value: (r) => db.clinics.find((c) => c.id === r.clinicId)?.name ?? ""
							},
							{
								key: "l",
								title: "Liječnik",
								value: (r) => empName(db, r.doctorId)
							},
							{
								key: "r",
								title: "Razlog",
								value: (r) => r.reason
							},
							{
								key: "s",
								title: "Status",
								value: (r) => r.status
							}
						],
						rows: visits,
						onOpen: (r) => r.examinationId && open("frmMedicalReport", { examinationId: r.examinationId })
					}) : null,
					tab === "nal" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
						columns: [
							{
								key: "n",
								title: "Broj",
								value: (r) => r.number
							},
							{
								key: "d",
								title: "Datum",
								value: (r) => fmtDateTime(r.at)
							},
							{
								key: "l",
								title: "Liječnik",
								value: (r) => empName(db, r.doctorId)
							},
							{
								key: "s",
								title: "Status",
								value: (r) => r.status
							}
						],
						rows: exams,
						onOpen: (r) => open("frmMedicalReport", { examinationId: r.id })
					}) : null,
					tab === "dij" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
						columns: [
							{
								key: "c",
								title: "MKB",
								value: (r) => r.mkbCode
							},
							{
								key: "n",
								title: "Naziv",
								value: (r) => r.name
							},
							{
								key: "t",
								title: "Vrsta",
								value: (r) => r.type
							},
							{
								key: "d",
								title: "Datum",
								value: (r) => fmtDateTime(r.at)
							},
							{
								key: "l",
								title: "Liječnik",
								value: (r) => empName(db, r.doctorId)
							}
						],
						rows: dx
					}) : null,
					tab === "lab" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
						columns: [
							{
								key: "i",
								title: "Broj",
								value: (r) => r.id
							},
							{
								key: "d",
								title: "Datum",
								value: (r) => fmtDateTime(r.at)
							},
							{
								key: "l",
								title: "Liječnik",
								value: (r) => empName(db, r.doctorId)
							},
							{
								key: "s",
								title: "Status",
								value: (r) => r.status
							},
							{
								key: "n",
								title: "Rezultata",
								value: (r) => db.labResults.filter((x) => x.requestId === r.id && x.value).length + "/" + r.paramIds.length
							}
						],
						rows: labs,
						onOpen: (r) => open(r.status === "poslan" || r.status === "završen" ? "frmLaboratoryResults" : "frmLaboratoryProcessing", { requestId: r.id })
					}) : null,
					tab === "ter" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
						columns: [
							{
								key: "l",
								title: "Lijek",
								value: (r) => r.drugName
							},
							{
								key: "d",
								title: "Doza",
								value: (r) => r.dose
							},
							{
								key: "p",
								title: "Put",
								value: (r) => r.route
							},
							{
								key: "u",
								title: "Učestalost",
								value: (r) => r.frequency
							},
							{
								key: "s",
								title: "Status",
								value: (r) => r.status
							}
						],
						rows: th,
						onOpen: () => open("frmTherapyManagement", { patientId: id })
					}) : null,
					tab === "upu" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
						columns: [
							{
								key: "i",
								title: "Broj",
								value: (r) => r.id
							},
							{
								key: "d",
								title: "Datum",
								value: (r) => fmtDateTime(r.issuedAt)
							},
							{
								key: "o",
								title: "Odjel",
								value: (r) => db.departments.find((d) => d.id === r.toDepartmentId)?.name ?? ""
							},
							{
								key: "s",
								title: "Status",
								value: (r) => r.status
							},
							{
								key: "r",
								title: "Razlog",
								value: (r) => r.reason
							}
						],
						rows: refs,
						onOpen: (r) => open("frmReferralDetails", { referralId: r.id })
					}) : null,
					tab === "hos" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
						columns: [
							{
								key: "d",
								title: "Prijem",
								value: (r) => fmtDateTime(r.admittedAt)
							},
							{
								key: "o",
								title: "Odjel",
								value: (r) => db.departments.find((d) => d.id === r.departmentId)?.name ?? ""
							},
							{
								key: "s",
								title: "Soba",
								value: (r) => db.rooms.find((x) => x.id === r.roomId)?.code ?? ""
							},
							{
								key: "k",
								title: "Krevet",
								value: (r) => db.beds.find((x) => x.id === r.bedId)?.code ?? ""
							},
							{
								key: "dg",
								title: "Dijagnoza",
								value: (r) => r.diagnosisCode
							},
							{
								key: "st",
								title: "Status",
								value: (r) => r.status
							}
						],
						rows: hosps,
						onOpen: (r) => open("frmHospitalizationMain", { hospitalizationId: r.id })
					}) : null,
					tab === "vit" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
						columns: [
							{
								key: "t",
								title: "Vrijeme",
								value: (r) => fmtDateTime(r.at)
							},
							{
								key: "c",
								title: "Temp.",
								value: (r) => r.temperature
							},
							{
								key: "tl",
								title: "Tlak",
								value: (r) => `${r.systolic}/${r.diastolic}`
							},
							{
								key: "p",
								title: "Puls",
								value: (r) => r.pulse
							},
							{
								key: "o",
								title: "SpO2",
								value: (r) => r.spo2
							}
						],
						rows: vitals
					}) : null,
					tab === "dn" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
						columns: [
							{
								key: "d",
								title: "Datum",
								value: (r) => fmtDate(r.date)
							},
							{
								key: "l",
								title: "Liječnik",
								value: (r) => empName(db, r.doctorId)
							},
							{
								key: "s",
								title: "Subjektivno",
								value: (r) => r.subjective.slice(0, 80)
							}
						],
						rows: daily,
						onOpen: (r) => open("frmDailyReport", {
							reportId: r.id,
							hospitalizationId: r.hospitalizationId
						})
					}) : null,
					tab === "otp" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
						columns: [
							{
								key: "d",
								title: "Datum",
								value: (r) => fmtDateTime(r.at)
							},
							{
								key: "l",
								title: "Liječnik",
								value: (r) => empName(db, r.doctorId)
							},
							{
								key: "s",
								title: "Stanje",
								value: (r) => r.condition.slice(0, 80)
							},
							{
								key: "p",
								title: "Potvrđeno",
								value: (r) => r.confirmed ? "da" : "ne"
							}
						],
						rows: discs,
						onOpen: (r) => open("frmPrintPreview", {
							kind: "discharge",
							id: r.id
						})
					}) : null,
					tab === "dok" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors: refErr }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Popis ambulantnih pregleda i hospitalizacija. Ako je uputnica označena da će se donijeti naknadno, red je na vrhu i status je „čeka se uputnica“. Upišite REF na taj postojeći pregled — pacijent se ne upisuje ponovno. Tek tada ga se može otpustiti iz čekaonice." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "cmdbar",
							style: {
								border: "none",
								flexWrap: "wrap"
							},
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "REF uputnice",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "num",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
										value: refNoIn,
										onChange: setRefNoIn,
										disabled: !canLink || !pickedUsed?.pending
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
										primary: true,
										disabled: !canLink || !pickedUsed?.pending || !refNoIn.trim(),
										onClick: () => void run(setRefErr, async () => {
											if (!pickedUsed?.pending) return;
											if (pickedUsed.source === "visit") useBis.getState().linkVisitReferral(pickedUsed.sourceId, refNoIn);
											else useBis.getState().linkHospitalReferral(pickedUsed.sourceId, refNoIn);
											setRefNoIn("");
											await saved("Uputnica je vezana uz postojeći pregled. Sada se pacijent može otpustiti iz čekaonice.");
										}),
										children: "Upiši REF"
									})]
								})
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
							columns: [
								{
									key: "d",
									title: "Datum",
									value: (r) => r.datum
								},
								{
									key: "v",
									title: "Vrsta",
									value: (r) => r.vrsta
								},
								{
									key: "m",
									title: "Ambulanta / odjel",
									value: (r) => r.mjesto
								},
								{
									key: "u",
									title: "Uputnica",
									value: (r) => r.uputnica
								},
								{
									key: "s",
									title: "Status",
									value: (r) => r.status
								},
								{
									key: "n",
									title: "Nalaz / razlog",
									value: (r) => r.detalj
								}
							],
							rows: used,
							selected: refPick ?? pickedUsed?.id ?? null,
							onSelect: (r) => setRefPick(r.id),
							onOpen: (r) => {
								if (r.source === "visit") {
									const v = db.visits.find((x) => x.id === r.sourceId);
									if (v?.examinationId) open("frmMedicalReport", { examinationId: v.examinationId });
								} else open("frmHospitalizationMain", { hospitalizationId: r.sourceId });
							}
						})
					] }) : null
				]
			})
		]
	});
}
function FrmPatientHistory({ windowId, params }) {
	const db = useDb();
	const rows = db.examinations.filter((e) => !params.patientId || e.patientId === params.patientId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => dismiss(windowId),
			children: "Zatvori"
		}),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: params.patientId ? patName(db, params.patientId) : "Svi pregledi" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
			columns: [
				{
					key: "p",
					title: "Pacijent",
					value: (r) => patName(db, r.patientId)
				},
				{
					key: "n",
					title: "Broj",
					value: (r) => r.number
				},
				{
					key: "d",
					title: "Datum",
					value: (r) => fmtDateTime(r.at)
				},
				{
					key: "l",
					title: "Liječnik",
					value: (r) => empName(db, r.doctorId)
				},
				{
					key: "s",
					title: "Status",
					value: (r) => r.status
				}
			],
			rows,
			onOpen: (r) => useWm.getState().open("frmMedicalReport", { examinationId: r.id })
		})]
	});
}
function FrmPatientVisits({ windowId, params }) {
	const db = useDb();
	const rows = db.visits.filter((v) => !params.patientId || v.patientId === params.patientId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => dismiss(windowId),
			children: "Zatvori"
		}),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
			columns: [
				{
					key: "p",
					title: "Pacijent",
					value: (r) => patName(db, r.patientId)
				},
				{
					key: "d",
					title: "Datum",
					value: (r) => `${fmtDate(r.date)} ${r.time}`
				},
				{
					key: "a",
					title: "Ambulanta",
					value: (r) => db.clinics.find((c) => c.id === r.clinicId)?.name ?? ""
				},
				{
					key: "s",
					title: "Status",
					value: (r) => r.status
				},
				{
					key: "r",
					title: "Razlog",
					value: (r) => r.reason
				}
			],
			rows
		})
	});
}
function FrmPatientDocuments({ windowId, params }) {
	const db = useDb();
	const [title, setTitle] = (0, import_react.useState)("");
	const [kind, setKind] = (0, import_react.useState)("bilješka");
	const [body, setBody] = (0, import_react.useState)("");
	const [sel, setSel] = (0, import_react.useState)(null);
	const [errors, setErrors] = (0, import_react.useState)([]);
	const [dirty, setDirty] = (0, import_react.useState)(false);
	useDirtyFlag(windowId, dirty);
	const rows = db.documents.filter((d) => d.patientId === params.patientId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				primary: true,
				onClick: () => void run(setErrors, async () => {
					useBis.getState().saveDocument({
						id: sel ?? void 0,
						patientId: params.patientId ?? "",
						title,
						kind,
						body
					});
					setDirty(false);
					setTitle("");
					setBody("");
					setSel(null);
					await saved();
				}),
				children: "Spremi"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				disabled: !sel,
				onClick: () => void run(setErrors, async () => {
					if (!sel) return;
					useBis.getState().deleteDocument(sel);
					setSel(null);
				}),
				children: "Obriši"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
				onClick: () => dismiss(windowId),
				children: "Zatvori"
			})
		] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: patName(db, params.patientId) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Naslov",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
					value: title,
					onChange: (v) => {
						setTitle(v);
						setDirty(true);
					}
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Vrsta",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
					value: kind,
					onChange: setKind,
					options: [
						"bilješka",
						"privola",
						"otpusnica",
						"ostalo"
					].map((v) => ({
						value: v,
						label: v
					}))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
				value: body,
				onChange: (v) => {
					setBody(v);
					setDirty(true);
				},
				rows: 6
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
				columns: [
					{
						key: "t",
						title: "Naslov",
						value: (r) => r.title
					},
					{
						key: "k",
						title: "Vrsta",
						value: (r) => r.kind
					},
					{
						key: "d",
						title: "Datum",
						value: (r) => fmtDateTime(r.at)
					}
				],
				rows,
				selected: sel,
				onSelect: (r) => {
					setSel(r.id);
					setTitle(r.title);
					setKind(r.kind);
					setBody(r.body);
					setDirty(false);
				}
			})
		]
	});
}
function FrmPatientReferral({ windowId, params }) {
	const db = useDb();
	const rows = db.referrals.filter((r) => !params.patientId || r.patientId === params.patientId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => useWm.getState().open("frmReferralCreate", { patientId: params.patientId ?? "" }),
			children: "Nova uputnica"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => dismiss(windowId),
			children: "Zatvori"
		})] }),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
			columns: [
				{
					key: "p",
					title: "Pacijent",
					value: (r) => patName(db, r.patientId)
				},
				{
					key: "d",
					title: "Datum",
					value: (r) => fmtDateTime(r.issuedAt)
				},
				{
					key: "s",
					title: "Status",
					value: (r) => r.status
				},
				{
					key: "r",
					title: "Razlog",
					value: (r) => r.reason
				}
			],
			rows,
			onOpen: (r) => useWm.getState().open("frmReferralDetails", { referralId: r.id })
		})
	});
}
function daysAgo(n) {
	const d = /* @__PURE__ */ new Date();
	d.setDate(d.getDate() - n);
	return todayISO(d);
}
function inRange(iso, from, to) {
	const day = iso.slice(0, 10);
	if (from && day < from) return false;
	if (to && day > to) return false;
	return true;
}
function printGrid(title, headers, rows) {
	const db = useBis.getState().db;
	const doc = {
		title,
		subtitle: db.settings.hospitalName,
		meta: [{
			label: "Ustanova",
			value: `${db.settings.hospitalName}, ${db.settings.hospitalCity}`
		}],
		blocks: [],
		tables: [{
			title,
			headers,
			rows
		}]
	};
	useWm.getState().setPrint(doc);
	useWm.getState().open("frmPrintPreview", {
		kind: "slot",
		id: "report"
	});
}
function Range({ from, to, setFrom, setTo }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cols",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
			label: "Od",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
				type: "date",
				value: from,
				onChange: setFrom
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
			label: "Do",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
				type: "date",
				value: to,
				onChange: setTo
			})
		})]
	});
}
function FrmReportAmbulatory({ windowId }) {
	const db = useDb();
	const [from, setFrom] = (0, import_react.useState)(daysAgo(30));
	const [to, setTo] = (0, import_react.useState)(todayISO());
	const [clinic, setClinic] = (0, import_react.useState)("");
	const rows = db.visits.filter((v) => inRange(v.date, from, to) && (!clinic || v.clinicId === clinic));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			primary: true,
			onClick: () => printGrid("Ambulantna izvješća", [
				"Datum",
				"Vrijeme",
				"Pacijent",
				"Ambulanta",
				"Liječnik",
				"Status",
				"Razlog"
			], rows.map((r) => [
				fmtDate(r.date),
				r.time,
				patName(db, r.patientId),
				db.clinics.find((c) => c.id === r.clinicId)?.name ?? "",
				empName(db, r.doctorId),
				r.status,
				r.reason
			])),
			children: "Ispis"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => dismiss(windowId),
			children: "Zatvori"
		})] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Range, {
				from,
				to,
				setFrom,
				setTo
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Ambulanta",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
					value: clinic,
					onChange: setClinic,
					options: [{
						value: "",
						label: "Sve"
					}, ...db.clinics.map((c) => ({
						value: c.id,
						label: c.name
					}))]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Zapisa: ", rows.length] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grow",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
					columns: [
						{
							key: "d",
							title: "Datum",
							value: (r) => `${fmtDate(r.date)} ${r.time}`
						},
						{
							key: "p",
							title: "Pacijent",
							value: (r) => patName(db, r.patientId)
						},
						{
							key: "a",
							title: "Ambulanta",
							value: (r) => db.clinics.find((c) => c.id === r.clinicId)?.name ?? ""
						},
						{
							key: "l",
							title: "Liječnik",
							value: (r) => empName(db, r.doctorId)
						},
						{
							key: "s",
							title: "Status",
							value: (r) => r.status
						}
					],
					rows,
					onOpen: (r) => useWm.getState().open("frmPatientCard", { patientId: r.patientId })
				})
			})
		]
	});
}
function FrmReportHospital({ windowId }) {
	const db = useDb();
	const [from, setFrom] = (0, import_react.useState)(daysAgo(90));
	const [to, setTo] = (0, import_react.useState)(todayISO());
	const [dept, setDept] = (0, import_react.useState)("");
	const rows = db.hospitalizations.filter((h) => inRange(h.admittedAt, from, to) && (!dept || h.departmentId === dept));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			primary: true,
			onClick: () => printGrid("Izvješće hospitalizacija", [
				"Prijem",
				"Pacijent",
				"Odjel",
				"Dijagnoza",
				"Status",
				"Otpust"
			], rows.map((r) => [
				fmtDateTime(r.admittedAt),
				patName(db, r.patientId),
				deptName(db, r.departmentId),
				`${r.diagnosisCode} ${r.diagnosisName}`,
				r.status,
				r.dischargedAt ? fmtDateTime(r.dischargedAt) : "—"
			])),
			children: "Ispis"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => dismiss(windowId),
			children: "Zatvori"
		})] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Range, {
				from,
				to,
				setFrom,
				setTo
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Odjel",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
					value: dept,
					onChange: setDept,
					options: [{
						value: "",
						label: "Svi"
					}, ...db.departments.map((d) => ({
						value: d.id,
						label: d.name
					}))]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Boravaka: ",
				rows.length,
				" · aktivnih ",
				rows.filter((r) => r.status === "aktivna").length
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grow",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
					columns: [
						{
							key: "d",
							title: "Prijem",
							value: (r) => fmtDateTime(r.admittedAt)
						},
						{
							key: "p",
							title: "Pacijent",
							value: (r) => patName(db, r.patientId)
						},
						{
							key: "o",
							title: "Odjel",
							value: (r) => deptName(db, r.departmentId)
						},
						{
							key: "dg",
							title: "Dijagnoza",
							value: (r) => r.diagnosisCode
						},
						{
							key: "s",
							title: "Status",
							value: (r) => r.status
						}
					],
					rows,
					onOpen: (r) => useWm.getState().open("frmHospitalizationMain", { hospitalizationId: r.id })
				})
			})
		]
	});
}
function FrmReportLab({ windowId }) {
	const db = useDb();
	const [from, setFrom] = (0, import_react.useState)(daysAgo(30));
	const [to, setTo] = (0, import_react.useState)(todayISO());
	const [status, setStatus] = (0, import_react.useState)("");
	const rows = db.labRequests.filter((r) => inRange(r.at, from, to) && (!status || r.status === status));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			primary: true,
			onClick: () => printGrid("Laboratorijska izvješća", [
				"Broj",
				"Datum",
				"Pacijent",
				"Liječnik",
				"Status",
				"Parametri"
			], rows.map((r) => [
				r.id,
				fmtDateTime(r.at),
				patName(db, r.patientId),
				empName(db, r.doctorId),
				r.status,
				String(r.paramIds.length)
			])),
			children: "Ispis"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => dismiss(windowId),
			children: "Zatvori"
		})] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Range, {
				from,
				to,
				setFrom,
				setTo
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Status",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
					value: status,
					onChange: setStatus,
					options: [{
						value: "",
						label: "Svi"
					}, ...[
						"novi",
						"prihvaćen",
						"u obradi",
						"završen",
						"poslan"
					].map((s) => ({
						value: s,
						label: s
					}))]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Zahtjeva: ", rows.length] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grow",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
					columns: [
						{
							key: "i",
							title: "Broj",
							value: (r) => r.id
						},
						{
							key: "d",
							title: "Datum",
							value: (r) => fmtDateTime(r.at)
						},
						{
							key: "p",
							title: "Pacijent",
							value: (r) => patName(db, r.patientId)
						},
						{
							key: "s",
							title: "Status",
							value: (r) => r.status
						}
					],
					rows,
					onOpen: (r) => useWm.getState().open("frmLaboratoryResults", { requestId: r.id })
				})
			})
		]
	});
}
function FrmReportEmployees({ windowId }) {
	const db = useDb();
	const [dept, setDept] = (0, import_react.useState)("");
	const rows = db.employees.filter((e) => !dept || e.departmentId === dept);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			primary: true,
			onClick: () => printGrid("Evidencija zaposlenika", [
				"Ime",
				"Zanimanje",
				"Odjel",
				"Telefon",
				"Aktivan"
			], rows.map((e) => [
				`${e.title} ${e.lastName} ${e.firstName}`.trim(),
				e.profession,
				deptName(db, e.departmentId),
				e.phone,
				e.active ? "da" : "ne"
			])),
			children: "Ispis"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => dismiss(windowId),
			children: "Zatvori"
		})] }),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
			label: "Odjel",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmb, {
				value: dept,
				onChange: setDept,
				options: [{
					value: "",
					label: "Svi"
				}, ...db.departments.map((d) => ({
					value: d.id,
					label: d.name
				}))]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grow",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
				columns: [
					{
						key: "n",
						title: "Ime",
						value: (r) => `${r.title} ${r.lastName} ${r.firstName}`.trim()
					},
					{
						key: "p",
						title: "Zanimanje",
						value: (r) => r.profession
					},
					{
						key: "o",
						title: "Odjel",
						value: (r) => deptName(db, r.departmentId)
					},
					{
						key: "t",
						title: "Telefon",
						value: (r) => r.phone
					},
					{
						key: "a",
						title: "Aktivan",
						value: (r) => r.active ? "da" : "ne"
					}
				],
				rows
			})
		})]
	});
}
function FrmReportPatients({ windowId }) {
	const db = useDb();
	const alive = db.patients.filter((p) => !p.archived);
	const bySex = [
		"M",
		"Ž",
		"N"
	].map((s) => ({
		id: s,
		label: s,
		n: alive.filter((p) => p.sex === s).length
	}));
	const cities = [...new Set(alive.map((p) => p.city || "—"))].map((c) => ({
		id: c,
		city: c,
		n: alive.filter((p) => (p.city || "—") === c).length
	}));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FormShell, {
		commands: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			primary: true,
			onClick: () => printGrid("Statistika pacijenata", ["Skupina", "Broj"], [...bySex.map((s) => [`Spol ${s.label}`, String(s.n)]), ...cities.map((c) => [c.city, String(c.n)])]),
			children: "Ispis"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
			onClick: () => dismiss(windowId),
			children: "Zatvori"
		})] }),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GBStat, {
				title: "Ukupno aktivnih",
				value: String(alive.length),
				extra: `Arhiviranih: ${db.patients.length - alive.length}`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cols",
				children: bySex.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					"Spol ",
					s.label,
					": ",
					s.n
				] }, s.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grow",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataGrid, {
					columns: [{
						key: "g",
						title: "Grad",
						value: (r) => r.city
					}, {
						key: "n",
						title: "Pacijenata",
						value: (r) => r.n
					}],
					rows: cities
				})
			})
		]
	});
}
function GBStat({ title, value, extra }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "idbar",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: value }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: title }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: extra })
		] })
	});
}
var FORMS = {
	frmChangePassword: FrmChangePassword,
	frmUserManagement: FrmUserManagement,
	frmAdminMain: FrmAdminMain,
	frmDepartmentManagement: FrmDepartmentManagement,
	frmKlinikaManagement: FrmKlinikaManagement,
	frmClinicManagement: FrmClinicManagement,
	frmEmployeeManagement: FrmEmployeeManagement,
	frmLaboratoryGroupManagement: FrmLaboratoryGroupManagement,
	frmLaboratoryParameterManagement: FrmLaboratoryParameterManagement,
	frmMKBManagement: FrmMKBManagement,
	frmATCManagement: FrmATCManagement,
	frmRoomManagement: FrmRoomManagement,
	frmBedManagement: FrmBedManagement,
	frmSystemSettings: FrmSystemSettings,
	frmAuditLog: FrmAuditLog,
	frmPatientSearch: FrmPatientSearch,
	frmPatientRegistration: FrmPatientRegistration,
	frmPatientEdit: FrmPatientEdit,
	frmPatientCard: FrmPatientCard,
	frmPatientHistory: FrmPatientHistory,
	frmPatientVisits: FrmPatientVisits,
	frmPatientDocuments: FrmPatientDocuments,
	frmPatientReferral: FrmPatientReferral,
	frmClinicMain: FrmClinicMain,
	frmWaitingRoom: FrmWaitingRoom,
	frmPatientAdmission: FrmPatientAdmission,
	frmAppointmentList: FrmAppointmentList,
	frmDoctorWorkspace: FrmDoctorWorkspace,
	frmMedicalExamination: FrmMedicalExamination,
	frmMedicalReport: FrmMedicalReport,
	frmDiagnosisSelection: FrmDiagnosisSelection,
	frmReportTemplates: FrmReportTemplates,
	frmReferralManagement: FrmReferralManagement,
	frmReferralList: FrmReferralList,
	frmReferralCreate: FrmReferralCreate,
	frmReferralDetails: FrmReferralDetails,
	frmReferralPrint: FrmReferralPrint,
	frmHospitalizationMain: FrmHospitalizationMain,
	frmHospitalAdmission: FrmHospitalAdmission,
	frmHospitalizedPatients: FrmHospitalizedPatients,
	frmWardOverview: FrmWardOverview,
	frmRoomOverview: FrmRoomOverview,
	frmBedAssignment: FrmBedAssignment,
	frmTemperatureChart: FrmTemperatureChart,
	frmVitalSignsEntry: FrmVitalSignsEntry,
	frmTherapyManagement: FrmTherapyManagement,
	frmTherapyAdministration: FrmTherapyAdministration,
	frmDailyReport: FrmDailyReport,
	frmConsult: FrmConsult,
	frmDischargeSummary: FrmDischargeSummary,
	frmPatientDischarge: FrmPatientDischarge,
	frmLaboratoryMain: FrmLaboratoryMain,
	frmLaboratoryRequests: FrmLaboratoryRequests,
	frmLaboratoryRequestDetails: FrmLaboratoryRequestDetails,
	frmLaboratoryProcessing: FrmLaboratoryProcessing,
	frmLaboratoryResults: FrmLaboratoryResults,
	frmLaboratoryHistory: FrmLaboratoryHistory,
	frmLaboratoryPrint: FrmLaboratoryPrint,
	frmSearchDialog: FrmSearchDialog,
	frmSelectPatient: FrmSelectPatient,
	frmSelectDoctor: FrmSelectDoctor,
	frmSelectDepartment: FrmSelectDepartment,
	frmSelectClinic: FrmSelectClinic,
	frmSelectKlinika: FrmSelectKlinika,
	frmSelectDiagnosis: FrmSelectDiagnosis,
	frmSelectMedication: FrmSelectMedication,
	frmSelectLaboratoryGroup: FrmSelectLaboratoryGroup,
	frmSelectRoom: FrmSelectRoom,
	frmSelectBed: FrmSelectBed,
	frmPrintPreview: FrmPrintPreview,
	frmConfirmation: FrmConfirmation,
	frmError: FrmError,
	frmAbout: FrmAbout,
	frmBackup: FrmBackup,
	frmRestore: FrmRestore,
	frmHelp: FrmHelp,
	frmReportAmbulatory: FrmReportAmbulatory,
	frmReportHospital: FrmReportHospital,
	frmReportLab: FrmReportLab,
	frmReportEmployees: FrmReportEmployees,
	frmReportPatients: FrmReportPatients
};
var DEMOS = [
	{
		username: "admin",
		password: "Admin98",
		role: "Administrator"
	},
	{
		username: "mkovac",
		password: "Lijecnik98",
		role: "Liječnica pedijatrije"
	},
	{
		username: "ababic",
		password: "Sestra98",
		role: "Medicinska sestra"
	},
	{
		username: "ihorvat",
		password: "Laborant98",
		role: "Laboratorij"
	},
	{
		username: "jtomic",
		password: "Prijem98",
		role: "Prijemni ured"
	}
];
var MENUS = [
	{
		label: "Datoteka",
		entries: [
			{
				label: "Promjena lozinke",
				form: "frmChangePassword"
			},
			{ sep: true },
			{
				label: "Sigurnosna kopija",
				form: "frmBackup",
				perm: "admin.backup"
			},
			{
				label: "Vraćanje kopije",
				form: "frmRestore",
				perm: "admin.backup"
			},
			{
				label: "Uvoz pacijenata (Excel)",
				perm: "admin.org",
				run: () => {
					importPatientsFile().then((msg) => {
						if (msg) useWm.getState().openModal("frmConfirmation", {
							title: "Uvoz",
							message: msg,
							mode: "ok"
						});
					}).catch((e) => {
						useWm.getState().openModal("frmError", {
							title: "Uvoz",
							message: e instanceof Error ? e.message : "Uvoz nije uspio."
						});
					});
				}
			},
			{ sep: true },
			{
				label: "Odjava",
				run: () => void signOut()
			}
		]
	},
	{
		label: "Pacijenti",
		entries: [{
			label: "Pretraživanje",
			form: "frmPatientSearch",
			perm: "patient.read"
		}, {
			label: "Novi pacijent",
			form: "frmPatientRegistration",
			perm: "patient.write"
		}]
	},
	{
		label: "Ambulante",
		entries: [
			{
				label: "Pregled ambulanti",
				form: "frmClinicMain",
				perm: "clinic.work"
			},
			{
				label: "Čekaonica",
				form: "frmWaitingRoom",
				perm: "clinic.work"
			},
			{
				label: "Prijem u ambulantu",
				form: "frmPatientAdmission",
				perm: "clinic.work"
			},
			{
				label: "Dnevni raspored",
				form: "frmAppointmentList",
				perm: "clinic.work"
			},
			{
				label: "Radno mjesto liječnika",
				form: "frmDoctorWorkspace",
				perm: "clinic.work"
			}
		]
	},
	{
		label: "Dokumentacija",
		entries: [
			{
				label: "Uputnice",
				form: "frmReferralManagement",
				perm: "patient.read"
			},
			{
				label: "Popis uputnica",
				form: "frmReferralList",
				perm: "patient.read"
			},
			{
				label: "Nova uputnica",
				form: "frmReferralCreate",
				perm: "clinic.exam"
			},
			{
				label: "Predlošci nalaza",
				form: "frmReportTemplates",
				perm: "templates"
			}
		]
	},
	{
		label: "Hospitalizacija",
		entries: [
			{
				label: "Hospitalizacija",
				form: "frmHospitalizationMain",
				perm: "hosp.read"
			},
			{
				label: "Prijem na odjel",
				form: "frmHospitalAdmission",
				perm: "hosp.admit"
			},
			{
				label: "Trenutačno hospitalizirani",
				form: "frmHospitalizedPatients",
				perm: "hosp.read"
			},
			{
				label: "Raspored kreveta",
				form: "frmWardOverview",
				perm: "hosp.read"
			},
			{
				label: "Pregled soba",
				form: "frmRoomOverview",
				perm: "hosp.read"
			},
			{
				label: "Premještaj kreveta",
				form: "frmBedAssignment",
				perm: "hosp.read"
			},
			{
				label: "Terapije",
				form: "frmTherapyManagement",
				perm: "hosp.read"
			},
			{
				label: "Primjena terapije",
				form: "frmTherapyAdministration",
				perm: "hosp.read"
			}
		]
	},
	{
		label: "Laboratorij",
		entries: [
			{
				label: "Laboratorij",
				form: "frmLaboratoryMain",
				perm: "lab.view"
			},
			{
				label: "Zahtjevi",
				form: "frmLaboratoryRequests",
				perm: "lab.view"
			},
			{
				label: "Novi zahtjev",
				form: "frmLaboratoryRequestDetails",
				perm: "lab.order"
			},
			{
				label: "Povijest nalaza",
				form: "frmLaboratoryHistory",
				perm: "lab.view"
			}
		]
	},
	{
		label: "Šifrarnici",
		entries: [
			{
				label: "MKB-10",
				form: "frmMKBManagement",
				perm: "codes.read"
			},
			{
				label: "ATC",
				form: "frmATCManagement",
				perm: "codes.read"
			},
			{
				label: "Laboratorijske grupe",
				form: "frmLaboratoryGroupManagement",
				perm: "codes.read"
			},
			{
				label: "Laboratorijski parametri",
				form: "frmLaboratoryParameterManagement",
				perm: "codes.read"
			}
		]
	},
	{
		label: "Administracija",
		entries: [
			{
				label: "Administracija",
				form: "frmAdminMain",
				perm: "admin.org"
			},
			{
				label: "Korisnički računi",
				form: "frmUserManagement",
				perm: "admin.users"
			},
			{
				label: "Klinike",
				form: "frmKlinikaManagement",
				perm: "admin.org"
			},
			{
				label: "Odjeli",
				form: "frmDepartmentManagement",
				perm: "admin.org"
			},
			{
				label: "Ambulante",
				form: "frmClinicManagement",
				perm: "admin.org"
			},
			{
				label: "Zaposlenici",
				form: "frmEmployeeManagement",
				perm: "admin.org"
			},
			{
				label: "Sobe",
				form: "frmRoomManagement",
				perm: "admin.org"
			},
			{
				label: "Kreveti",
				form: "frmBedManagement",
				perm: "admin.org"
			},
			{
				label: "Postavke",
				form: "frmSystemSettings",
				perm: "admin.settings"
			},
			{
				label: "Evidencija aktivnosti",
				form: "frmAuditLog",
				perm: "admin.audit"
			}
		]
	},
	{
		label: "Izvješća",
		entries: [
			{
				label: "Ambulante",
				form: "frmReportAmbulatory",
				perm: "reports"
			},
			{
				label: "Hospitalizacije",
				form: "frmReportHospital",
				perm: "reports"
			},
			{
				label: "Laboratorij",
				form: "frmReportLab",
				perm: "reports"
			},
			{
				label: "Zaposlenici",
				form: "frmReportEmployees",
				perm: "reports"
			},
			{
				label: "Pacijenti",
				form: "frmReportPatients",
				perm: "reports"
			}
		]
	},
	{
		label: "Prozor",
		entries: [
			{
				label: "Kaskadno",
				run: () => useWm.getState().cascade()
			},
			{
				label: "Poploči vodoravno",
				run: () => useWm.getState().tile("h")
			},
			{
				label: "Poploči okomito",
				run: () => useWm.getState().tile("v")
			},
			{ sep: true },
			{
				label: "Zatvori sve",
				run: () => void useWm.getState().closeAll()
			}
		]
	},
	{
		label: "Pomoć",
		entries: [{
			label: "Korisničke upute",
			form: "frmHelp"
		}, {
			label: "O aplikaciji",
			form: "frmAbout"
		}]
	}
];
async function signOut() {
	if (!await confirm("Odjaviti se iz CIBIS?")) return;
	await useWm.getState().closeAll();
	if (useWm.getState().windows.length) return;
	useBis.getState().logout();
}
function Crest() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "crest",
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			width: "22",
			height: "22",
			viewBox: "0 0 16 16",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "6",
				y: "1",
				width: "4",
				height: "14",
				fill: "#000"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "1",
				y: "6",
				width: "14",
				height: "4",
				fill: "#000"
			})]
		})
	});
}
function BisApp() {
	if (!useSession()) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Login, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Desktop, {});
}
function Login() {
	const db = useDb();
	const [username, setUsername] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [errors, setErrors] = (0, import_react.useState)([]);
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function submit(user = username, pass = password) {
		setBusy(true);
		setErrors([]);
		try {
			const session = await useBis.getState().login(user.trim(), pass);
			if (useBis.getState().db.users.find((u) => u.id === session.userId)?.mustChangePassword) useWm.getState().open("frmChangePassword");
		} catch (e) {
			setErrors([e instanceof Error ? e.message : "Prijava nije uspjela."]);
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "login-wrap",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "login",
			onSubmit: (e) => {
				e.preventDefault();
				submit();
			},
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "titlebar",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crest, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "caption",
					children: "CIBIS — Prijava"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				style: { padding: 10 },
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "idbar",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crest, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: db.settings.systemName }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: db.settings.hospitalName }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: db.settings.hospitalCity })
						] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrBox, { errors }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Korisničko ime",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
							value: username,
							onChange: setUsername
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Lozinka",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Txt, {
							type: "password",
							value: password,
							onChange: setPassword
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "cmdbar",
						style: {
							border: "none",
							paddingLeft: 0
						},
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Btn, {
							primary: true,
							type: "submit",
							disabled: busy,
							children: "Prijava"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "hint",
						children: "Klik na redak ispunjava probni račun. Lozinke nisu pohranjene kao čitki tekst."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "gridwrap demo",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "grid",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Korisnik" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Uloga" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Lozinka" })
							] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: DEMOS.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								onClick: () => {
									setUsername(d.username);
									setPassword(d.password);
								},
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: d.username }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: d.role }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: d.password })
								]
							}, d.username)) })]
						})
					})
				]
			})]
		})
	});
}
function Desktop() {
	const db = useDb();
	const session = useSession();
	const wm = useWm();
	const desk = (0, import_react.useRef)(null);
	const [menu, setMenu] = (0, import_react.useState)(null);
	const [clock, setClock] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		const el = desk.current;
		if (!el) return;
		const apply = () => useWm.getState().setDesk(el.clientWidth, el.clientHeight);
		apply();
		const ro = new ResizeObserver(apply);
		ro.observe(el);
		return () => ro.disconnect();
	}, []);
	(0, import_react.useEffect)(() => {
		const tick = () => setClock((/* @__PURE__ */ new Date()).toLocaleString("hr-HR", {
			day: "2-digit",
			month: "2-digit",
			year: "numeric",
			hour: "2-digit",
			minute: "2-digit"
		}));
		tick();
		const id = window.setInterval(tick, 3e4);
		return () => window.clearInterval(id);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!menu) return;
		const close = () => setMenu(null);
		const onKey = (e) => {
			if (e.key === "Escape") setMenu(null);
		};
		window.addEventListener("pointerdown", close);
		window.addEventListener("keydown", onKey);
		return () => {
			window.removeEventListener("pointerdown", close);
			window.removeEventListener("keydown", onKey);
		};
	}, [menu]);
	function allowed(perm) {
		if (!perm || !session) return true;
		return can(session.role, perm);
	}
	function menuEntries(entries) {
		const kept = entries.filter((entry) => entry.sep || allowed(entry.perm));
		const trimmed = [];
		for (const entry of kept) if (entry.sep) {
			if (trimmed.length && !trimmed[trimmed.length - 1]?.sep) trimmed.push(entry);
		} else trimmed.push(entry);
		while (trimmed.at(-1)?.sep) trimmed.pop();
		return trimmed;
	}
	const menus = MENUS.map((m) => ({
		...m,
		entries: menuEntries(m.entries)
	})).filter((m) => m.entries.some((e) => !e.sep));
	const tools = [
		{
			label: "Pacijenti",
			form: "frmPatientSearch",
			perm: "patient.read"
		},
		{
			label: "Čekaonica",
			form: "frmWaitingRoom",
			perm: "clinic.work"
		},
		{
			label: "Odjel",
			form: "frmHospitalizedPatients",
			perm: "hosp.read"
		},
		{
			label: "Laboratorij",
			form: "frmLaboratoryMain",
			perm: "lab.view"
		},
		{
			label: "Pomoć",
			form: "frmHelp",
			perm: "patient.read"
		}
	];
	function activate(entry) {
		setMenu(null);
		if (entry.run) entry.run();
		else if (entry.form) useWm.getState().open(entry.form);
	}
	const role = session ? ROLE_LABEL[session.role] : "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "app",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "titlebar",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crest, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "caption",
					children: [
						db.settings.systemName,
						" — ",
						db.settings.hospitalName,
						session ? ` — ${session.displayName}` : ""
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "menubar",
				onPointerDown: (e) => e.stopPropagation(),
				children: menus.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "menu",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: menu === m.label ? "mi on" : "mi",
						onClick: () => setMenu((cur) => cur === m.label ? null : m.label),
						children: m.label
					}), menu === m.label ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "popup",
						onPointerDown: (e) => e.stopPropagation(),
						children: m.entries.map((entry, i) => entry.sep ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "sep" }, `s${i}`) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "item",
							onClick: () => activate(entry),
							children: entry.label
						}, entry.label))
					}) : null]
				}, m.label))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "toolbar",
				children: tools.filter((t) => t.form === "frmHelp" || allowed(t.perm)).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "tb",
					onClick: () => useWm.getState().open(t.form),
					children: t.label
				}, t.form))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "desktop",
				ref: desk,
				children: [
					wm.windows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						style: {
							position: "absolute",
							inset: 0,
							display: "grid",
							placeItems: "center",
							pointerEvents: "none"
						},
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "paper",
							style: {
								width: "min(420px, calc(100% - 24px))",
								minHeight: 0,
								textAlign: "center"
							},
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "CIBIS" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: db.settings.hospitalName }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Odaberite naredbu s izbornika. Podaci ostaju u ovoj radnoj evidenciji." })
							]
						})
					}) : null,
					wm.windows.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WindowView, {
						win: w,
						active: wm.activeId === w.id
					}, w.id)),
					wm.modals.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModalView, {
						id: m.id,
						type: m.type,
						title: m.title,
						params: m.params,
						z: 1e6 + i
					}, m.id))
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "taskbar",
				children: wm.windows.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: wm.activeId === w.id && !w.minimized ? "tb task on" : "tb task",
					onClick: () => w.minimized || wm.activeId !== w.id ? useWm.getState().restore(w.id) : useWm.getState().minimize(w.id),
					children: w.title
				}, w.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "statusbar",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "stat msg",
						children: wm.status
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "stat",
						title: session?.displayName,
						children: session?.displayName
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "stat",
						children: role
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "stat",
						children: clock || " "
					})
				]
			})
		]
	});
}
var GROW = /* @__PURE__ */ new Set([
	"frmPatientCard",
	"frmMedicalExamination",
	"frmDailyReport",
	"frmDischargeSummary"
]);
function ModalView({ id, type, title, params, z }) {
	const Cmp = FORMS[type];
	const [pos, setPos] = (0, import_react.useState)(null);
	function drag(e) {
		if (e.button !== 0) return;
		if (e.target.closest("button")) return;
		const host = e.currentTarget.parentElement;
		const back = host.parentElement;
		const rect = host.getBoundingClientRect();
		const base = back.getBoundingClientRect();
		const start = pos ?? {
			x: rect.left - base.left,
			y: rect.top - base.top
		};
		const sx = e.clientX;
		const sy = e.clientY;
		const el = e.currentTarget;
		el.setPointerCapture(e.pointerId);
		const move = (ev) => {
			const nx = Math.max(0, Math.min(base.width - 80, start.x + ev.clientX - sx));
			const ny = Math.max(0, Math.min(base.height - 40, start.y + ev.clientY - sy));
			setPos({
				x: nx,
				y: ny
			});
		};
		const up = () => {
			el.removeEventListener("pointermove", move);
			el.removeEventListener("pointerup", up);
		};
		el.addEventListener("pointermove", move);
		el.addEventListener("pointerup", up);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "modal-back",
		style: { zIndex: z },
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "modal",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": title,
			style: pos ? {
				position: "absolute",
				left: pos.x,
				top: pos.y,
				margin: 0
			} : void 0,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "titlebar",
				onPointerDown: drag,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "caption",
					children: title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "winbtns",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "wbtn",
						"aria-label": "Zatvori",
						onClick: () => useWm.getState().closeModal(id, null),
						children: "×"
					})
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "body",
				style: {
					minHeight: 220,
					maxHeight: "70dvh",
					overflow: "auto"
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmp, {
					windowId: id,
					params
				})
			})]
		})
	});
}
function WindowView({ win, active }) {
	const Cmp = FORMS[win.type];
	function drag(e) {
		if (e.button !== 0 || win.maximized) return;
		useWm.getState().focus(win.id);
		const sx = e.clientX;
		const sy = e.clientY;
		const ox = win.x;
		const oy = win.y;
		const el = e.currentTarget;
		el.setPointerCapture(e.pointerId);
		const move = (ev) => useWm.getState().move(win.id, ox + ev.clientX - sx, oy + ev.clientY - sy);
		const up = () => {
			el.removeEventListener("pointermove", move);
			el.removeEventListener("pointerup", up);
		};
		el.addEventListener("pointermove", move);
		el.addEventListener("pointerup", up);
	}
	function resize(e) {
		e.stopPropagation();
		if (e.button !== 0 || win.maximized) return;
		const sx = e.clientX;
		const sy = e.clientY;
		const ow = win.w;
		const oh = win.h;
		const el = e.currentTarget;
		el.setPointerCapture(e.pointerId);
		const move = (ev) => useWm.getState().resize(win.id, ow + ev.clientX - sx, oh + ev.clientY - sy);
		const up = () => {
			el.removeEventListener("pointermove", move);
			el.removeEventListener("pointerup", up);
		};
		el.addEventListener("pointermove", move);
		el.addEventListener("pointerup", up);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: win.maximized ? "win max" : "win",
		style: win.minimized ? { display: "none" } : win.maximized ? { zIndex: win.z } : {
			left: win.x,
			top: win.y,
			width: win.w,
			height: win.h,
			zIndex: win.z
		},
		onPointerDown: () => useWm.getState().focus(win.id),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: active ? "titlebar" : "titlebar off",
				onPointerDown: drag,
				onDoubleClick: () => useWm.getState().toggleMax(win.id),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "caption",
					children: win.title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "winbtns",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "wbtn",
							"aria-label": "Smanji",
							onPointerDown: (e) => e.stopPropagation(),
							onClick: () => useWm.getState().minimize(win.id),
							children: "_"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "wbtn",
							"aria-label": "Povećaj",
							onPointerDown: (e) => e.stopPropagation(),
							onClick: () => useWm.getState().toggleMax(win.id),
							children: "□"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "wbtn",
							"aria-label": "Zatvori",
							onPointerDown: (e) => e.stopPropagation(),
							onClick: () => void useWm.getState().close(win.id),
							children: "×"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: GROW.has(win.type) ? "body fill" : "body",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cmp, {
					windowId: win.id,
					params: win.params
				})
			}),
			win.maximized ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grip",
				onPointerDown: resize
			})
		]
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BisApp, {});
}
//#endregion
export { Home as component };
