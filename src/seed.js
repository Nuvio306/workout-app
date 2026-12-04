// src/seed.js
import { uid, readJSON, writeJSON, daysAgo, hSet, hEx, tSet, tEx } from "./lib";

export const seedHistory = () => [
  {
    id: uid(), date: daysAgo(1), name: "Push Day", notes: "Felt strong, slept 8 hours.",
    exercises: [
      hEx("Bench Press", [hSet("135", "10", "warmup"), hSet("155", "8"), hSet("165", "6", "grinder")]),
      hEx("Overhead Press", [hSet("85", "10"), hSet("95", "8"), hSet("95", "7")]),
      hEx("Tricep Pushdown", [hSet("50", "12"), hSet("55", "12"), hSet("60", "10")]),
    ],
  },
  {
    id: uid(), date: daysAgo(3), name: "Pull Day", notes: "Back a little tight, kept it controlled.",
    exercises: [
      hEx("Deadlift", [hSet("225", "5"), hSet("245", "5"), hSet("265", "3", "belt on")]),
      hEx("Barbell Row", [hSet("135", "10"), hSet("145", "9"), hSet("145", "8")]),
      hEx("Bicep Curl", [hSet("30", "12"), hSet("35", "10"), hSet("35", "9")]),
    ],
  },
  {
    id: uid(), date: daysAgo(5), name: "Leg Day", notes: "",
    exercises: [
      hEx("Squat", [hSet("185", "8"), hSet("205", "6"), hSet("225", "5")]),
      hEx("Romanian Deadlift", [hSet("155", "10"), hSet("165", "10"), hSet("175", "8")]),
      hEx("Leg Curl", [hSet("70", "12"), hSet("80", "12"), hSet("85", "10")]),
    ],
  },
];

export const seedTemplates = () => [
  {
    id: uid(), name: "Push Day",
    exercises: [
      tEx("Bench Press", [tSet("135", "10", "warmup"), tSet("155", "8"), tSet("165", "6", "grinder")]),
      tEx("Overhead Press", [tSet("85", "10"), tSet("95", "8"), tSet("95", "7")]),
      tEx("Tricep Pushdown", [tSet("50", "12"), tSet("55", "12"), tSet("60", "10")]),
    ],
  },
  {
    id: uid(), name: "Pull Day",
    exercises: [
      tEx("Deadlift", [tSet("225", "5"), tSet("245", "5"), tSet("265", "3", "belt on")]),
      tEx("Barbell Row", [tSet("135", "10"), tSet("145", "9"), tSet("145", "8")]),
      tEx("Bicep Curl", [tSet("30", "12"), tSet("35", "10"), tSet("35", "9")]),
    ],
  },
  {
    id: uid(), name: "Leg Day",
    exercises: [
      tEx("Squat", [tSet("185", "8"), tSet("205", "6"), tSet("225", "5")]),
      tEx("Romanian Deadlift", [tSet("155", "10"), tSet("165", "10"), tSet("175", "8")]),
      tEx("Leg Curl", [tSet("70", "12"), tSet("80", "12"), tSet("85", "10")]),
    ],
  },
];

export function ensureSeed() {
  try {
    if (localStorage.getItem("ironlog-seeded-v1")) return;
    const hasData = ["workout-history", "workout-templates", "workout-log"].some((k) => {
      const v = localStorage.getItem(k);
      return v && v !== "[]" && v !== "";
    });
    if (!hasData) {
      writeJSON("workout-history", seedHistory());
      writeJSON("workout-templates", seedTemplates());
    }
    localStorage.setItem("ironlog-seeded-v1", "1");
  } catch {}
}