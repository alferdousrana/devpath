// ---------------------------------------------------------------------------
// Content provider. All course material lives in /data as JSON so new
// modules, lessons, questions, exams and challenges can be added without
// touching application code. To add a module: create data/modules/<id>.json
// and data/questions/<id>.json, then add <id> to the track in data/tracks.json.
// ---------------------------------------------------------------------------
import { getLang, storeLang } from "./i18n.js";

const C = {
  tracks: [], track: null, modules: [], moduleMap: new Map(), lessonMap: new Map(),
  questions: [], questionMap: new Map(), logic: [], coding: [], codingMap: new Map(),
  exams: [], achievements: [], loaded: false
};
export default C;

async function json(path) {
  const r = await fetch(path, { cache: "no-cache" }).catch(() => fetch(path));
  if (!r.ok) throw new Error(`Couldn't load ${path} (${r.status})`);
  return r.json();
}

export async function loadContent(trackId) {
  const t = await json("data/tracks.json");
  C.tracks = t.tracks;
  C.track = t.tracks.find((x) => x.id === trackId) || t.tracks.find((x) => x.status === "active");
  const ids = C.track.modules;
  const [mods, qs, logic, coding, exams, ach] = await Promise.all([
    Promise.all(ids.map((id) => json(`data/modules/${id}.json`))),
    Promise.all(ids.map((id) => json(`data/questions/${id}.json`).catch(() => []))),
    json("data/logic.json"), json("data/coding.json"), json("data/exams.json"), json("data/achievements.json")
  ]);
  baseText = new Map();
  bnText = null;
  C.modules = mods.map((m, i) => ({ ...m, order: i + 1 }));
  C.moduleMap = new Map(C.modules.map((m) => [m.id, m]));
  C.lessonMap = new Map();
  for (const m of C.modules) m.lessons.forEach((l, i) => C.lessonMap.set(l.id, { lesson: l, module: m, index: i }));
  C.questions = qs.flat().map((q) => ({ ...q, kind: "mcq" }));
  C.logic = logic.map((q) => ({ ...q, kind: "logic" }));
  C.questionMap = new Map([...C.questions, ...C.logic].map((q) => [q.id, q]));
  C.coding = coding;
  C.codingMap = new Map(coding.map((c) => [c.id, c]));
  C.exams = exams;
  C.achievements = ach;
  for (const o of translatable()) baseText.set(o, structuredClone(o));
  if (getLang() === "bn") {
    try { await loadBangla(); applyText("bn"); }
    catch (e) { console.warn("Bangla content unavailable; showing English", e); storeLang("en"); }
  }
  C.loaded = true;
  return C;
}

// ---------- Study language ----------
// Each /data/bn file mirrors its English file but holds only translated text.
// Missing entries fall back to English. Objects are updated in place, so a
// quiz or exam that is already running picks up the new language too.
let baseText = new Map(); // content object → its English copy
let bnText = null;        // content object → its Bangla overlay

const translatable = () => [...C.modules, ...C.modules.flatMap((m) => m.lessons), ...C.questions, ...C.logic, ...C.coding, ...C.exams];

async function loadBangla() {
  if (bnText) return;
  const ids = C.modules.map((m) => m.id);
  const [mods, qs, logic, coding, exams] = await Promise.all([
    Promise.all(ids.map((id) => json(`data/bn/modules/${id}.json`))),
    Promise.all(ids.map((id) => json(`data/bn/questions/${id}.json`))),
    json("data/bn/logic.json"), json("data/bn/coding.json"), json("data/bn/exams.json")
  ]);
  const map = new Map();
  C.modules.forEach((m, i) => {
    const { lessons, ...rest } = mods[i];
    map.set(m, rest);
    for (const l of m.lessons) if (lessons[l.id]) map.set(l, lessons[l.id]);
  });
  const byId = Object.assign({}, ...qs, logic, coding, exams);
  for (const o of [...C.questions, ...C.logic, ...C.coding, ...C.exams]) if (byId[o.id]) map.set(o, byId[o.id]);
  bnText = map;
}

function overlay(base, over) {
  if (over === undefined || over === null || over === "") return base;
  if (Array.isArray(base)) return base.map((x, i) => overlay(x, over[i]));
  if (base && typeof base === "object") return Object.fromEntries(Object.entries(base).map(([k, v]) => [k, overlay(v, over[k])]));
  return over;
}

function applyText(lang) {
  for (const [o, base] of baseText) {
    const { lessons, ...text } = lang === "bn" ? overlay(base, bnText.get(o)) : base;
    Object.assign(o, text);
  }
}

export async function setContentLang(lang) {
  if (lang === "bn") await loadBangla();
  applyText(lang);
  storeLang(lang);
}
// The English source of a content object, whatever language is showing.
export const english = (o) => baseText.get(o) || o;

export const moduleById = (id) => C.moduleMap.get(id);
export const lessonInfo = (id) => C.lessonMap.get(id);
export const question = (id) => C.questionMap.get(id);
export const questionsFor = (moduleId) => C.questions.filter((q) => q.module === moduleId);
export const allLessons = () => C.modules.flatMap((m) => m.lessons.map((l) => ({ lesson: l, module: m })));
export const topicLesson = (moduleId, topic) => {
  const q = C.questions.find((x) => x.module === moduleId && x.topic === topic && x.lesson);
  return q ? lessonInfo(q.lesson) : null;
};
