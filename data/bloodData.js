/* ==========================================================================
   Blood Donors page: DEMO DATA ONLY. Every donor and number here is made up.
   Do not put real names or numbers in this file: anyone can read it.
   Real donors must come from the server (phase 3), which also has to check
   that a person is logged in before it sends a phone number.
   ========================================================================== */
export const COORDINATOR = {
  name: "Demo Blood Coordinator", // change to your coordinator's name
  phone: "01000-000000", // change only when the real site protects it
  note: "Call if you cannot find a donor or the matter is urgent.",
};

export const GROUPS = ["O+", "O−", "A+", "A−", "B+", "B−", "AB+", "AB−"];
export const AREAS = [
  "Tejgaon",
  "Farmgate",
  "Mohammadpur",
  "Mirpur",
  "Dhanmondi",
  "Uttara",
  "Badda",
  "Motijheel",
  "Jatrabari",
];

/* red cell matching: a group on the left can give to the groups on the right */
export const GIVES_TO = {
  "O−": ["O−", "O+", "A−", "A+", "B−", "B+", "AB−", "AB+"],
  "O+": ["O+", "A+", "B+", "AB+"],
  "A−": ["A−", "A+", "AB−", "AB+"],
  "A+": ["A+", "AB+"],
  "B−": ["B−", "B+", "AB−", "AB+"],
  "B+": ["B+", "AB+"],
  "AB−": ["AB−", "AB+"],
  "AB+": ["AB+"],
};

/* [name, group, area, department, days since last donation (null = never), waiting days] */
const rows = [
  ["Arif", "O+", "Tejgaon", "Computer", 200, 120],
  ["Nadia", "A+", "Farmgate", "Civil", 45, 180],
  ["Sakib", "B+", "Mirpur", "Electrical", 310, 120],
  ["Mim", "O−", "Mohammadpur", "Architecture", 240, 180],
  ["Rafi", "AB+", "Tejgaon", "Mechanical", null, 120],
  ["Tania", "B+", "Dhanmondi", "Food", 190, 180],
  ["Hasan", "A+", "Uttara", "Power", 130, 120],
  ["Joy", "O+", "Badda", "Electronics", 60, 120],
  ["Sumi", "O+", "Tejgaon", "Chemical", null, 180],
  ["Nayeem", "A−", "Motijheel", "Automobile", 400, 120],
  ["Farhan", "B−", "Jatrabari", "Civil", 20, 120],
  ["Priya", "AB−", "Farmgate", "Computer", 220, 180],
  ["Imran", "O+", "Mirpur", "Mechanical", 150, 120],
  ["Lamia", "A+", "Mohammadpur", "Environmental", 260, 180],
  ["Tanvir", "B+", "Tejgaon", "Refrigeration and Air Conditioning", 95, 120],
  ["Ruhul", "AB+", "Uttara", "Electrical", 500, 120],
  ["Sadia", "O−", "Dhanmondi", "Electronics", 70, 180],
  ["Mehedi", "A+", "Badda", "Computer", null, 120],
  ["Shuvo", "O+", "Farmgate", "Power", 125, 120],
  ["Anika", "B+", "Motijheel", "Architecture", 30, 180],
];

export const DONORS = rows.map(([name, group, area, dept, ago, rest], i) => ({
  id: `d${i + 1}`,
  name,
  group,
  area,
  dept,
  ago,
  rest,
  phone: `01000-0000${String(i + 1).padStart(2, "0")}`,
}));

/* quick check before listing yourself. ok = the answer that lets you carry on.
   kind: "stop" = please do not list yourself, "wait" = not right now */
export const CHECKS = [
  { q: "Are you between 18 and 60 years old?", ok: "yes", kind: "wait" },
  { q: "Do you weigh 45 kg or more?", ok: "yes", kind: "wait" },
  {
    q: "Have you ever tested positive for HIV, hepatitis B or hepatitis C, or injected drugs?",
    ok: "no",
    kind: "stop",
  },
  {
    q: "Do you have heart disease, or another serious long term illness?",
    ok: "no",
    kind: "stop",
  },
  {
    q: "Do you have a fever, cold or infection today?",
    ok: "no",
    kind: "wait",
  },
  {
    q: "Have you had a tattoo or piercing in the last 6 months?",
    ok: "no",
    kind: "wait",
  },
  {
    q: "Are you pregnant, breastfeeding, or did you give birth or miscarry recently?",
    ok: "no",
    kind: "wait",
  },
];

export const CARE = {
  before: [
    ["🍛", "Eat a proper meal", "Do not give blood on an empty stomach."],
    ["💧", "Drink water", "Have at least two glasses in the hours before."],
    ["😴", "Sleep well", "Come rested."],
    ["💊", "Mention medicines", "Tell the doctor about anything you take."],
  ],
  after: [
    [
      "🪑",
      "Rest 10 to 15 minutes",
      "Have a drink and a snack before you stand up.",
    ],
    [
      "🥤",
      "Drink extra water",
      "Take several extra glasses over the next day.",
    ],
    ["🏋️", "Go easy", "No heavy lifting or hard exercise that day."],
    [
      "🩹",
      "Keep the plaster on",
      "Press on it if it bleeds. Feeling faint? Lie down and tell someone.",
    ],
  ],
};

export const MYTHS = [
  [
    "Giving blood makes you weak for a long time.",
    "False. A healthy adult's body replaces the fluid within about a day and the red cells over some weeks.",
  ],
  [
    "You can catch a disease by giving blood.",
    "False, when a new sterile needle is used for each donor. Always check that it is.",
  ],
  [
    "Thin people can never donate.",
    "It depends on weight and health. In Bangladesh the usual minimum is 45 kg.",
  ],
  [
    "Family blood is always the safest.",
    "Not necessarily. Close relatives are often advised against giving to each other. Ask the doctor.",
  ],
];

export const SAFETY = [
  "Never pay for blood, and never ask to be paid. Blood should be a gift.",
  "Meet at the hospital or blood bank, not at a private place.",
  "Every bag must be screened and cross matched by the hospital before use.",
  "Check the request is real before you travel: ask for the hospital and patient details.",
  "Never share another donor's number without asking them.",
];
