/* ==========================================================================
   Words, links and lists for the home page. Change text here, not in the code.
   ========================================================================== */

const P = "../../HTML";
const IMG = "../../assets/homepageImage";

export const LINKS = {
  register: `${P}/authPage/auth.html#register`,
  progress: `${P}/progressPage/progress.html`,
  notices: `${P}/newsAndNoticePage/newsAndNotice.html`,
  notice: `${P}/newsAndNoticePage/noticeDetails.html`,
  activity: `${P}/activityPage/activityGallary.html`,
  subunit: `${P}/subUnitPage/subUnitView.html`,
  profile: `${P}/publicProfilePage/publicProfile.html`,
  about: `${P}/aboutPage/about.html`,
  skill: `${P}/skillCampPage/skillCamp.html`,
  faq: `${P}/faqPage/faq.html`,
  contact: `${P}/contactPage/contact.html`,
};

export const CODES = ["A", "B", "C", "D", "E", "F"];

/* one colour per subunit: main colour and its hue (used to tint the header) */
export const UNIT_COLORS = {
  A: { c: "#1d7a5a", h: 158 },
  B: { c: "#37718f", h: 201 },
  C: { c: "#96643c", h: 27 },
  D: { c: "#735c99", h: 263 },
  E: { c: "#577a4b", h: 105 },
  F: { c: "#a2544a", h: 8 },
};

/* The doorways on the 3D camp.  angle: 0 = front, 90 = right.  dist: 0 = centre */
export const PLACES = [
  {
    id: "activity",
    icon: "🔥",
    spot: "The campfire",
    name: "Activity & Gallery",
    text: "Camps, drives and the photos we brought home.",
    href: LINKS.activity,
    angle: 0,
    dist: 0,
  },
  {
    id: "notices",
    icon: "📣",
    spot: "The flag pole",
    name: "News & Notice",
    text: "Calls for duty, camps and deadlines.",
    href: LINKS.notices,
    angle: 180,
    dist: 3.6,
  },
  {
    id: "resources",
    icon: "📚",
    spot: "The library hut",
    name: "Resource Library",
    text: "Knots, first aid, camp craft and your log book.",
    href: `${P}/resourcePage/resourceLibrary.html`,
    angle: 135,
    dist: 7.3,
  },
  {
    id: "blood",
    icon: "🩸",
    spot: "The first aid tent",
    name: "Blood Donors",
    text: "Find a donor, or add your own name.",
    href: `${P}/bloodPage/blood.html`,
    angle: 82,
    dist: 7,
  },
  {
    id: "skill",
    icon: "🧗",
    spot: "The rope tower",
    name: "Skill Camp",
    text: "Games, codes, puzzles and quizzes.",
    href: LINKS.skill,
    angle: 40,
    dist: 7.3,
  },
  {
    id: "contact",
    icon: "✉️",
    spot: "The signpost",
    name: "Contact Us",
    text: "Find us in Tejgaon or send a postcard.",
    href: LINKS.contact,
    angle: 2,
    dist: 8.3,
  },
  {
    id: "leader",
    icon: "🏆",
    spot: "The podium",
    name: "Leaderboard",
    text: "Points earned by taking part.",
    href: `${P}/leaderboardPage/leaderboard.html`,
    angle: -38,
    dist: 7,
  },
  {
    id: "subunits",
    icon: "⛺",
    spot: "The six tents",
    name: "Subunits",
    text: "Six small crews inside one group.",
    href: LINKS.subunit,
    angle: -82,
    dist: 6.6,
  },
  {
    id: "crew",
    icon: "🪵",
    spot: "The round table",
    name: "Crew Council",
    text: "Who does what, and who to ask.",
    href: `${P}/crewCouncilPage/crewCouncil.html`,
    angle: -122,
    dist: 6.4,
  },
  {
    id: "alumni",
    icon: "🌳",
    spot: "The old tree",
    name: "Alumni Wall",
    text: "Rovers who came before us.",
    href: `${P}/alumniPage/alumni.html`,
    angle: -162,
    dist: 7.6,
  },
  {
    id: "polls",
    icon: "🗳️",
    spot: "The ballot board",
    name: "Polls & Suggestions",
    text: "Vote, and tell us what to change.",
    href: `${P}/pollsPage/polls.html`,
    angle: 155,
    dist: 5,
  },
  {
    id: "impact",
    icon: "🌱",
    spot: "The sapling bed",
    name: "Service Impact",
    text: "What our service adds up to.",
    href: `${P}/serviceImpactPage/serviceImpact.html`,
    angle: 62,
    dist: 4.2,
  },
];

export const KIT = [
  {
    id: "care",
    label: "First aid kit",
    means: "I want to help people",
    go: "blood",
    why: "Start as a blood donor, then learn first aid.",
  },
  {
    id: "wild",
    label: "Compass",
    means: "I want to be outdoors",
    go: "activity",
    why: "See the camps and hikes we have been on.",
  },
  {
    id: "make",
    label: "Rope",
    means: "I like practical skills",
    go: "resources",
    why: "Learn your first knots and lashings.",
  },
  {
    id: "lead",
    label: "Lantern",
    means: "I want to learn to lead",
    go: "crew",
    why: "See how the council and its teams work.",
  },
  {
    id: "play",
    label: "Puzzle box",
    means: "I love games and puzzles",
    go: "skill",
    why: "Try the codes, puzzles and quizzes.",
  },
  {
    id: "voice",
    label: "Whistle",
    means: "I have ideas to share",
    go: "polls",
    why: "Vote in a poll or post a suggestion.",
  },
];

export const STAGES = [
  {
    name: "Rover Companion",
    bn: "রোভার সহচর",
    text: "You arrive. You learn what Rovering is and get to know the crew.",
  },
  {
    name: "Member stage",
    bn: "সদস্য স্তর",
    text: "You are accepted as a Rover and start working as part of the crew.",
  },
  {
    name: "Training stage",
    bn: "প্রশিক্ষণ স্তর",
    text: "You build your skills and knowledge through training and camps.",
  },
  {
    name: "Service stage",
    bn: "সেবা স্তর",
    text: "You put what you learned to work for your community.",
  },
  {
    name: "President's Rover Scout Award",
    bn: "",
    text: "The highest award a Rover can work towards. Keep your log book as you climb.",
  },
];

export const MOMENTS = [
  {
    src: `${IMG}/heroImage/community.jpg`,
    tag: "Events",
    title: "Memorable Gatherings",
    art: "people",
  },
  {
    src: `${IMG}/heroImage/community-service.jpg`,
    tag: "Community",
    title: "Making a Difference",
    art: "plant",
  },
  {
    src: `${IMG}/otherImage/about-section.jpg`,
    tag: "Training",
    title: "Learning Together",
    art: "tent",
  },
];

/* from the group's World Scouting project reports */
export const RECORD = [
  {
    year: "2018",
    people: 79,
    hours: 237,
    what: "Rover Scout orientation",
    href: "https://sdgs.scout.org/project/dhaka-polytechnic-institute-rover-scout-group-orientation-rover-scout-programme-2018",
  },
  {
    year: "2019",
    people: 111,
    hours: 333,
    what: "Orientation for new Rovers",
    href: "https://sdgs.scout.org/project/dhaka-polytechnic-institute-rover-scout-group-orientationrover-scout-programme-2019",
  },
];

export const STEPS = [
  { title: "Come and see", text: "Visit a meeting and ask anything." },
  { title: "Sign up", text: "Fill in the form with your DPI details." },
  { title: "Get approved", text: "An admin checks your account." },
  {
    title: "Start as a Companion",
    text: "Your first stage as a Rover begins.",
  },
];

export const QUIZ = [
  ["What is the Scout motto?", ["Be Prepared", "Be Brave", "Always Ahead"], 0],
  [
    "Who founded the Scout Movement?",
    ["Henry Dunant", "Robert Baden-Powell", "Pierre de Coubertin"],
    1,
  ],
  [
    "Where was the first experimental Scout camp held in 1907?",
    ["Hyde Park", "Gilwell Park", "Brownsea Island"],
    2,
  ],
  [
    "Which symbol appears on the World Scout emblem?",
    ["Fleur-de-lis", "Olive branch", "Torch"],
    0,
  ],
  [
    "Which knot joins two ropes of equal thickness?",
    ["Clove hitch", "Reef knot", "Bowline"],
    1,
  ],
];
