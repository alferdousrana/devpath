// ---------------------------------------------------------------------------
// Study language. "en" is the source content in /data; "bn" lays the Bangla
// text in /data/bn over it (see content.js). Commands, code and technical
// terms stay in English in both. tr() covers the labels around the content;
// anything without an entry here is shown in English.
// ---------------------------------------------------------------------------
const KEY = "devpath:lang";
export const LANGS = [["en", "English"], ["bn", "বাংলা"]];

const read = () => { try { return localStorage.getItem(KEY) === "bn" ? "bn" : "en"; } catch { return "en"; } };
let lang = read();
document.documentElement.lang = lang;

export const getLang = () => lang;
export function storeLang(l) {
  lang = l === "bn" ? "bn" : "en";
  document.documentElement.lang = lang;
  try { localStorage.setItem(KEY, lang); } catch {}
}

const BN = {
  // lesson
  "Simple explanation": "সহজ ব্যাখ্যা",
  "Technical explanation": "টেকনিক্যাল ব্যাখ্যা",
  "Real-world analogy": "বাস্তব জীবনের উদাহরণ",
  "Example": "কোড উদাহরণ",
  "Important terms": "গুরুত্বপূর্ণ term",
  "What you must remember": "যা মনে রাখতেই হবে",
  "Common mistakes": "সাধারণ ভুল",
  "Interview questions": "Interview প্রশ্ন",
  "Practice questions": "অনুশীলনের প্রশ্ন",
  "Answer out loud or in your notes before checking the lesson again. Explaining is the test.": "আবার lesson দেখার আগে মুখে বলে বা note-এ লিখে উত্তর দাও। অন্যকে বোঝাতে পারাটাই আসল পরীক্ষা।",
  "Answer {n} MCQs on this lesson": "এই lesson-এর {n}টি MCQ-এর উত্তর দাও",
  "On this page": "এই পেজে আছে",
  "Personal note": "নিজের note",
  "Write it in your own words. Notes save on this device instantly and sync when online.": "নিজের ভাষায় লেখো। Note সঙ্গে সঙ্গে এই device-এ save হয়, online হলে sync হয়।",
  "After this lesson": "এই lesson-এর পরে",
  "Take a 5-question mini quiz": "৫ প্রশ্নের mini quiz দাও",
  "Mark as complete": "শেষ হয়েছে",
  "Completed": "সম্পন্ন",
  "Previous": "আগের",
  "Next": "পরের",
  "Next module": "পরের module",
  // module
  "Overview": "সংক্ষেপে",
  "Learning objectives": "যা শিখবে",
  "Important notes": "গুরুত্বপূর্ণ কথা",
  "Key concepts": "মূল ধারণা",
  "Engineering checkpoints": "নিজেকে যাচাই করো",
  "Before you call this module done, you should be able to answer yes to each of these.": "Module শেষ ধরে নেওয়ার আগে নিচের প্রতিটির উত্তর \"হ্যাঁ\" হওয়া চাই।",
  "Can you explain this?": "বোঝাতে পারবে?",
  "Can you use this?": "ব্যবহার করতে পারবে?",
  "Can you debug this?": "Debug করতে পারবে?",
  "Can you build with this?": "এটা দিয়ে বানাতে পারবে?",
  "Hands-on tasks": "হাতে-কলমে কাজ",
  "Do these in a real terminal or editor. They are where the understanding sticks.": "এগুলো সত্যিকারের terminal বা editor-এ করো। হাতে করলেই শেখাটা পাকা হয়।",
  // quiz and exam
  "Question {n} of {total}": "প্রশ্ন {n} / {total}",
  "Correct.": "সঠিক।",
  "Not quite. The answer is {x}.": "হয়নি। সঠিক উত্তর {x}।",
  "Explain your reasoning (optional, saved with your attempt)": "কেন এই উত্তর, লেখো (optional, উত্তরের সঙ্গে save থাকবে)",
  "Next question": "পরের প্রশ্ন",
  "See results": "ফলাফল দেখো",
  "End quiz": "Quiz শেষ করো",
  "Keys: A–D to answer, Enter for next.": "Keyboard: A–D চেপে উত্তর, Enter চেপে পরের প্রশ্ন।",
  "Question review": "প্রশ্নগুলো আবার দেখো",
  "Your answer:": "তোমার উত্তর:",
  "Correct answer:": "সঠিক উত্তর:",
  "Your reasoning:": "তোমার যুক্তি:",
  "Unanswered": "উত্তর দাওনি",
  "Correct": "সঠিক",
  "Wrong": "ভুল",
  "Review lesson": "Lesson আবার পড়ো",
  "Submit exam": "Exam জমা দাও",
  "Flag for review": "পরে দেখার জন্য flag করো",
  "Flagged": "Flag করা",
  "Clear answer": "উত্তর মুছো",
  // coding lab
  "Problem": "সমস্যা",
  "Examples": "উদাহরণ",
  "Expected behavior": "যেমন কাজ করা উচিত",
  "Test cases": "Test case",
  "Hints": "Hint",
  "Show a hint": "একটা hint দেখাও",
  "Show next hint": "পরের hint দেখাও",
  "Self-check": "নিজে যাচাই করো",
  "Walk through every test case by hand (or run it locally). Mark solved only when all of them pass, including the edge cases.": "প্রতিটি test case হাতে মিলিয়ে দেখো (বা নিজের computer-এ চালাও)। Edge case সহ সবগুলো pass করলে তবেই solved দাও।",
  "Mark as solved": "Solved করো",
  "Show solution": "সমাধান দেখাও",
  "Hide solution": "সমাধান লুকাও"
};

export function tr(s, vars = {}) {
  const text = (lang === "bn" && BN[s]) || s;
  return text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m);
}
