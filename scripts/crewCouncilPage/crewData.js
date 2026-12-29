/* ==========================================================================
   Crew Council — SAMPLE DATA. Every name is made up.
   The seats, duties and term rule are a suggestion based on how Rover crews
   commonly work. Change them to match your group. Later the admin page
   will edit this.

   A seat with no `holder` is shown as an empty chair.
   holder: { name, subunit, photo (optional) }
   ========================================================================== */
export const TERM = { months: 12, maxTerms: 2, from: "2026-07-01" };

/* One person may lead only ONE team, and be in at most this many teams in all. */
export const MAX_TEAMS = 3;

/* Everyone on the council, written once. Add photo: "path" if you have one. */
const person = (name, subunit, photo) => ({ name, subunit, photo });
const P = {
  rafiqul: person("Md. Rafiqul Karim", "Adult leader"),
  arif: person("Arif Hasan", "Subunit A"),
  nusrat: person("Nusrat Jahan", "Subunit B"),
  sadia: person("Sadia Islam", "Subunit C"),
  tanvir: person("Tanvir Ahmed", "Subunit A"),
  mehedi: person("Mehedi Rahman", "Subunit D"),
  farzana: person("Farzana Akter", "Subunit B"),
  sakib: person("Sakib Chowdhury", "Subunit C"),
  tasnim: person("Tasnim Sultana", "Subunit D"),
  rakib: person("Rakib Hossain", "Subunit A"),
  jannatul: person("Jannatul Ferdous", "Subunit C"),
  imran: person("Imran Kabir", "Subunit B"),
  shuvo: person("Shuvo Das", "Subunit D"),
  nayeem: person("Nayeem Islam", "Subunit A"),
  mim: person("Mim Akter", "Subunit B"),
  rumi: person("Rumi Das", "Subunit C"),
  hasib: person("Hasib Khan", "Subunit D"),
};

/* holder = team leader. assistants = 1 or 2 places; null is an empty place. */
export const SEATS = [
  {
    id: "rsl",
    post: "Rover Scout Leader",
    kind: "Advisor",
    holder: P.rafiqul,
    appointed: true,
    duties: [
      "Guide the council without voting",
      "See that the election is held on time",
      "Link the crew with the institute and Scout district",
    ],
  },
  {
    id: "srm",
    post: "Senior Rover Mate",
    kind: "Officer",
    holder: P.arif,
    assistantPost: "Assistant Senior Rover Mate",
    assistants: [P.nusrat],
    duties: [
      "Chair crew and council meetings",
      "Speak for the crew",
      "See that decisions are carried out",
    ],
  },
  {
    id: "sec",
    post: "Secretary",
    kind: "Officer",
    holder: P.sadia,
    assistantPost: "Assistant Secretary",
    assistants: [P.tanvir],
    duties: [
      "Prepare the agenda and write the minutes",
      "Keep the member register",
      "Write letters and applications",
    ],
  },
  {
    id: "finance",
    post: "Treasurer",
    kind: "Department",
    holder: P.mehedi,
    assistants: [P.tanvir, null],
  },
  {
    id: "food",
    post: "Food In-charge",
    kind: "Department",
    holder: P.farzana,
    assistants: [P.nusrat, P.rakib],
  },
  {
    id: "media",
    post: "Media Secretary",
    kind: "Department",
    holder: P.sakib,
    assistants: [P.tasnim, P.mim],
  },
  {
    id: "cultural",
    post: "Cultural Secretary",
    kind: "Department",
    holder: P.tasnim,
    assistants: [P.sakib, P.rumi],
  },
  {
    id: "sports",
    post: "Sports Secretary",
    kind: "Department",
    holder: P.rakib,
    assistants: [P.shuvo, P.hasib],
  },
  {
    id: "training",
    post: "Programme and Training Secretary",
    kind: "Department",
    holder: P.jannatul,
    assistants: [P.arif, P.nusrat],
  },
  {
    id: "service",
    post: "Service Secretary",
    kind: "Department",
    holder: P.imran,
    assistants: [P.farzana, P.tanvir],
  },
  {
    id: "camp",
    post: "Camp and Adventure Secretary",
    kind: "Department",
    holder: P.shuvo,
    assistants: [P.imran, P.rakib],
  },
  {
    id: "stores",
    post: "Quartermaster",
    kind: "Department",
    holder: P.nayeem,
    assistants: [P.mehedi, null],
  },
  {
    id: "health",
    post: "First Aid In-charge",
    kind: "Department",
    holder: null,
    assistants: [P.mim, null],
  },
  {
    id: "m1",
    post: "Council Member",
    kind: "Member",
    holder: null,
    duties: [
      "Bring members' opinions to the council",
      "Help where a department needs hands",
    ],
  },
  {
    id: "m2",
    post: "Council Member",
    kind: "Member",
    holder: null,
    duties: [
      "Bring members' opinions to the council",
      "Help where a department needs hands",
    ],
  },
];

/* Each department: `seat` is the id above; `scene` picks its picture. */
export const DEPARTMENTS = [
  {
    seat: "finance",
    name: "Finance",
    scene: "finance",
    line: "Every taka counted and written down.",
    duties: [
      "Collect member fees",
      "Make a budget before each programme",
      "Keep receipts and the cash book",
      "Report the balance at meetings",
    ],
  },
  {
    seat: "food",
    name: "Food Management",
    scene: "food",
    line: "A crew marches on its stomach.",
    duties: [
      "Plan camp and programme menus",
      "Buy food within the budget",
      "Arrange cooking teams",
      "Keep water and kitchen clean",
    ],
  },
  {
    seat: "media",
    name: "Media and Publicity",
    scene: "media",
    line: "If we did it, people should see it.",
    duties: [
      "Take photos and videos",
      "Run the social pages and website",
      "Write news and notices",
      "Keep the gallery tidy",
    ],
  },
  {
    seat: "cultural",
    name: "Cultural",
    scene: "cultural",
    line: "Songs and stories around the fire.",
    duties: [
      "Run campfire performances",
      "Prepare national day programmes",
      "Practise songs and drama",
      "Find new talent",
    ],
  },
  {
    seat: "sports",
    name: "Sports",
    scene: "sports",
    line: "Fit bodies, fair play.",
    duties: [
      "Arrange games and tournaments",
      "Lead morning exercise at camps",
      "Look after sports gear",
      "Form teams for competitions",
    ],
  },
  {
    seat: "training",
    name: "Programme and Training",
    scene: "training",
    line: "Learn it, practise it, teach it.",
    duties: [
      "Plan the yearly programme",
      "Arrange courses and badge work",
      "Teach knots, maps and drill",
      "Track each member's progress",
    ],
  },
  {
    seat: "service",
    name: "Community Service",
    scene: "service",
    line: "Service is why we are here.",
    duties: [
      "Plan blood, tree and relief drives",
      "Arrange volunteers for events",
      "Work with local organisations",
      "Record service hours",
    ],
  },
  {
    seat: "camp",
    name: "Camp and Adventure",
    scene: "camp",
    line: "Out where the map begins.",
    duties: [
      "Choose and check camp sites",
      "Plan hikes and routes",
      "Prepare safety rules",
      "Lead the advance party",
    ],
  },
  {
    seat: "stores",
    name: "Stores and Equipment",
    scene: "stores",
    line: "Nothing lost, nothing broken quietly.",
    duties: [
      "Keep the list of tents, ropes and tools",
      "Lend and take back equipment",
      "Repair or report damage",
      "Say what needs buying",
    ],
  },
  {
    seat: "health",
    name: "First Aid and Health",
    scene: "health",
    line: "Ready before anyone gets hurt.",
    duties: [
      "Keep the first aid box stocked",
      "Attend programmes with a kit",
      "Teach basic first aid",
      "Keep emergency phone numbers",
    ],
  },
];

export const PAST = {
  "2025–26": [
    ["Senior Rover Mate", "Mahmudul Hasan"],
    ["Assistant Senior Rover Mate", "Sumaiya Khatun"],
    ["Secretary", "Rifat Ara"],
    ["Treasurer", "Ashik Mia"],
  ],
  "2024–25": [
    ["Senior Rover Mate", "Sharmin Nahar"],
    ["Assistant Senior Rover Mate", "Fahim Uddin"],
    ["Secretary", "Kamrul Islam"],
    ["Treasurer", "Mitu Roy"],
  ],
  "2023–24": [
    ["Senior Rover Mate", "Sajjad Ali"],
    ["Assistant Senior Rover Mate", "Priya Sen"],
    ["Secretary", "Nazmul Huda"],
    ["Treasurer", "Lamia Haque"],
  ],
};
