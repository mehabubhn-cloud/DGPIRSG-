/* ==========================================================================
   Service Impact data — DEMO. Every number and story here is made up.

   ONE ENTRY = ONE SECTION. Add an entry to SERVICES and the page builds its
   section, theme, menu button, totals, chart and story filter by itself.
   Only id and name are required.

   theme  { sky: [top, bottom], accent, hue }   colours of the section
   art    { background, top, float }            SVG file path or SVG code
   image  header photo path ("" shows the drawings instead)
   ========================================================================== */
import { ART } from "./serviceArt.js";

export const GALLERY_URL = "../../HTML/activityPage/activityGallary.html";
export const NOTICE_URL = "../../HTML/newsAndNoticePage/newsAndNotice.html";

/* [events, volunteer hours, people helped] for 2022, 2023, 2024, 2025, 2026 */
const years = (...rows) =>
  rows.map(([events, hours, people], i) => ({
    year: 2022 + i,
    events,
    hours,
    people,
  }));

export const SERVICES = [
  {
    id: "blood",
    name: "Blood Donation",
    tagline: "A bag of blood, a life carried on",
    summary:
      "We run donation camps and keep a list of willing donors for urgent calls.",
    details:
      "Rovers register donors, help the medical team on camp day and look after donors afterwards. Between camps we answer emergency requests from hospitals and families.",
    tasks: [
      "Campus donation camps",
      "Blood group testing days",
      "Emergency donor calls",
    ],
    highlight: { label: "Blood bags", value: 214 },
    years: years(
      [2, 90, 45],
      [3, 130, 70],
      [3, 150, 82],
      [4, 190, 108],
      [4, 210, 121],
    ),
    image: "",
    theme: { sky: ["#ffd9d6", "#f79a9a"], accent: "#b8293c", hue: 352 },
    art: ART.blood,
    projects: [
      {
        title: "Campus donation camp",
        date: "2026-03-14",
        place: "DPI auditorium",
        did: "A one-day camp with a partner blood bank.",
        result: "58 bags collected.",
      },
      {
        title: "Blood group testing day",
        date: "2025-09-02",
        place: "Main building",
        did: "Free blood group testing for new students.",
        result: "230 students tested.",
      },
    ],
  },
  {
    id: "trees",
    name: "Tree Planting",
    tagline: "Shade for people we will never meet",
    summary:
      "We plant and look after saplings on campus and in nearby schools.",
    details:
      "Planting is only the start. Each sapling is given to a small team that waters it, fences it and replaces it if it dies during its first year.",
    tasks: [
      "Monsoon planting drive",
      "Sapling care rota",
      "School garden help",
    ],
    highlight: { label: "Trees planted", value: 1350 },
    years: years(
      [1, 60, 100],
      [2, 110, 180],
      [2, 140, 260],
      [3, 170, 320],
      [3, 200, 380],
    ),
    image: "",
    theme: { sky: ["#e3f6d9", "#a8dc9a"], accent: "#1f7a3d", hue: 130 },
    art: ART.trees,
    beforeAfter: {
      caption: "Before and after planting (drawn example).",
      before: "",
      after: "",
    },
    projects: [
      {
        title: "Monsoon planting drive",
        date: "2026-07-09",
        place: "Tejgaon area",
        did: "Planted fruit and shade trees with two schools.",
        result: "420 saplings in the ground.",
      },
    ],
  },
  {
    id: "relief",
    name: "Flood and Disaster Relief",
    tagline: "When the water rises, we go",
    summary:
      "We collect, pack and carry food, water and medicine to affected families.",
    details:
      "Relief work starts with a collection point on campus. Teams pack family kits, travel with local volunteers and help set up temporary shelters where they are needed.",
    tasks: [
      "Fund and goods collection",
      "Packing family kits",
      "Distribution and shelter help",
    ],
    highlight: { label: "Family kits", value: 960 },
    years: years(
      [1, 120, 300],
      [1, 100, 240],
      [3, 420, 1500],
      [2, 260, 800],
      [2, 240, 700],
    ),
    image: "",
    theme: { sky: ["#dbeefa", "#93c4e6"], accent: "#1c6597", hue: 205 },
    art: ART.relief,
    projects: [
      {
        title: "Flood relief run",
        date: "2024-08-27",
        place: "Feni",
        did: "Carried dry food, water and saline by truck and boat.",
        result: "600 families reached.",
      },
      {
        title: "Winter clothing drive",
        date: "2025-12-28",
        place: "Northern districts",
        did: "Collected and sorted warm clothes.",
        result: "480 people received clothes.",
      },
    ],
  },
  {
    id: "clean",
    name: "Cleanliness Drives",
    tagline: "Leave the place better than we found it",
    summary:
      "We clean the campus and nearby streets and ask others to keep them so.",
    details:
      "Each drive covers one area. We sort what we collect, place bins where there were none and talk with shop owners and students about keeping it clean.",
    tasks: ["Campus clean-up", "Street and drain clearing", "Bin placement"],
    highlight: { label: "Areas cleaned", value: 38 },
    years: years(
      [4, 100, 400],
      [5, 130, 500],
      [6, 160, 700],
      [6, 180, 800],
      [7, 200, 900],
    ),
    image: "",
    theme: { sky: ["#dcf7f3", "#9fded6"], accent: "#0f766e", hue: 175 },
    art: ART.clean,
    beforeAfter: {
      caption: "Before and after a drive (drawn example).",
      before: "",
      after: "",
    },
    projects: [
      {
        title: "Campus clean-up week",
        date: "2026-01-18",
        place: "DPI campus",
        did: "Cleared litter and set up sorting bins.",
        result: "24 bins placed.",
      },
    ],
  },
  {
    id: "traffic",
    name: "Traffic and Crowd Control",
    tagline: "Calm hands in a busy street",
    summary:
      "We help at festivals, exams and public gatherings so people move safely.",
    details:
      "Rovers work beside the police and organisers: guiding queues, helping people cross, finding lost children and running first aid and information desks.",
    tasks: [
      "Festival and Ijtema duty",
      "Admission test help desks",
      "Road safety week",
    ],
    highlight: { label: "Duty days", value: 74 },
    years: years(
      [3, 240, 2000],
      [4, 320, 2600],
      [4, 300, 2400],
      [5, 390, 3100],
      [5, 410, 3300],
    ),
    image: "",
    theme: { sky: ["#fff1cf", "#ffd37a"], accent: "#9a5b00", hue: 38 },
    art: ART.traffic,
    projects: [
      {
        title: "Admission test help desk",
        date: "2026-05-22",
        place: "DPI gate",
        did: "Guided candidates and guardians to halls.",
        result: "About 3,000 people helped.",
      },
    ],
  },
  {
    id: "awareness",
    name: "Awareness Campaigns",
    tagline: "One conversation can change a habit",
    summary: "We speak up about health, safety and the environment.",
    details:
      "Campaigns use posters, short street plays and door-to-door talks. Topics follow the season, such as dengue in the rainy months and fire safety in winter.",
    tasks: [
      "Dengue prevention",
      "Fire and road safety",
      "Health and hygiene talks",
    ],
    highlight: { label: "Campaigns", value: 31 },
    years: years(
      [4, 80, 600],
      [5, 100, 900],
      [6, 140, 1200],
      [7, 160, 1500],
      [9, 190, 1800],
    ),
    image: "",
    theme: { sky: ["#ece4ff", "#bfaaf0"], accent: "#5b3f9e", hue: 262 },
    art: ART.awareness,
    projects: [
      {
        title: "Dengue awareness walk",
        date: "2026-08-04",
        place: "Tejgaon",
        did: "Showed households how to remove standing water.",
        result: "350 homes visited.",
      },
    ],
  },

  /* EXAMPLE: to add a service later, copy this, fill it in and remove the
     comment marks. File paths are read from the page's folder.
  {
    id: "donation",
    name: "Money Donation",
    tagline: "Small gifts, added together",
    summary: "We collect money for people who need it.",
    details: "How the money is collected and where it goes.",
    tasks: ["Collection boxes", "Help for families"],
    highlight: { label: "Taka raised", value: 50000 },
    years: years([0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], [2, 40, 30]),
    image: "../../assets/service/donation/header.jpg",
    theme: { sky: ["#fff6cc", "#f4cf5a"], accent: "#7a5c00", hue: 48 },
    art: {
      background: "../../assets/service/donation/background.svg",
      top: "../../assets/service/donation/top.svg",
      float: "../../assets/service/donation/float.svg",
    },
    projects: [],
  },
  */
];
