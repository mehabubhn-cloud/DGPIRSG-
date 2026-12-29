/* ==========================================================================
   Leaderboard data — DEMO. Names are made up and every number is generated.

   TO USE YOUR REAL MEMBERS
   1. Delete the SAMPLE list below.
   2. Remove the comment marks around the import line under this note.
   Your memberData.js is only read, never changed. The names it may use are
   handled in toPlayer() below. Events, meetings, points and so on stay
   randomly generated until you add them there.
   ========================================================================== */

/* import { members as source } from "./memberData.js"; */

/* SAMPLE: stand-in members (delete when you import yours) */
const NAMES = [
  "Demo Rover",
  "Demo Council Member",
  "Arif Hasan",
  "Nusrat Jahan",
  "Tanvir Ahmed",
  "Sadia Islam",
  "Rakibul Karim",
  "Farzana Akter",
  "Mehedi Hossain",
  "Tasnim Rahman",
  "Shakil Mia",
  "Jannatul Ferdous",
  "Imran Kabir",
  "Sumaiya Haque",
  "Nayeem Uddin",
  "Maliha Chowdhury",
  "Sabbir Alam",
  "Rumana Sultana",
  "Fahim Reza",
  "Ishrat Nahar",
  "Mahmudul Hasan",
  "Afsana Mim",
  "Rifat Sarker",
  "Sharmin Ara",
  "Asif Iqbal",
  "Lamia Tabassum",
  "Zahidul Islam",
  "Nowshin Anjum",
  "Sohel Rana",
  "Puja Das",
];
const source = NAMES.map((name, i) => ({
  id: i === 0 ? "demo-rm" : `demo-${i}`,
  name,
  subunit: "ABCD"[i % 4],
  photo: "",
}));

/* ---------- reading a member, flat or nested ---------- */
function toPlayer(m, i) {
  const personal = m.personalInfo ?? {};
  const rover = m.roverInfo ?? {};
  return {
    id: String(m.id ?? `member-${i}`),
    name: personal.fullName ?? m.name ?? m.fullName ?? "Unnamed member",
    subunit: rover.subunit ?? m.subunit ?? "",
    photo: rover.profileImage ?? m.profileImage ?? m.photo ?? m.image ?? "",
  };
}

/* ---------- demo numbers: random, but the same on every visit ---------- */
function randomFor(text) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

function withStats(player) {
  const r = randomFor(player.id + player.name);
  const n = (max, min = 0) => min + Math.floor(r() * (max - min + 1));
  const events = n(28, 2);
  const meetings = n(24, 4); // out of 24 crew meetings
  const badges = n(9);
  const certificates = n(6);
  const awards = n(3);
  return {
    ...player,
    events,
    meetings,
    active: n(6) + n(6), // events and meetings in the last 3 months
    hours: n(140, 6),
    badges,
    certificates,
    awards,
    points:
      events * 30 +
      meetings * 8 +
      badges * 25 +
      certificates * 15 +
      awards * 50,
  };
}

export const leaderboardMembers = source.map(toPlayer).map(withStats);
