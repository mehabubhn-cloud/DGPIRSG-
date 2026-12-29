/* ==========================================================================
   Council room — SAMPLE DATA, made up for demonstration.
   This file can be read by anyone who has the site, so never put real private
   talk here. The finished site must keep it on a server behind a login.
   ========================================================================== */
const day = (n) => new Date(Date.now() + n * 86400000).toISOString();

export const NOTICES = [
  {
    id: "n1",
    pinned: true,
    title: "Winter camp budget is due",
    text: "Every department sends its cost list to the Treasurer before the next council meeting.",
    by: "Arif Hasan",
    date: day(-2),
  },
  {
    id: "n2",
    pinned: false,
    title: "Store room key",
    text: "The key stays with the Quartermaster or an assistant. Write your name when you take it.",
    by: "Nayeem Islam",
    date: day(-6),
  },
  {
    id: "n3",
    pinned: false,
    title: "Photos from the last programme",
    text: "Send your photos to the Media team by Friday.",
    by: "Sakib Chowdhury",
    date: day(-9),
  },
];

export const TALK = [
  {
    by: "Sadia Islam",
    text: "Can we move the meeting to Friday afternoon this week?",
    date: day(-1),
  },
  { by: "Farzana Akter", text: "That works for the Food team.", date: day(-1) },
];

export const MEETING = {
  date: day(5),
  place: "Rover den",
  agenda: [
    "Winter camp budget",
    "Fill the First Aid In-charge seat",
    "Plan the blood donation drive",
  ],
};

export const DECISIONS = [
  { date: day(-12), text: "Winter camp will be three days." },
  { date: day(-26), text: "Each department reports once a month." },
];

/* team is a seat id from crewData.js; status: todo, doing, done */
export const TASKS = [
  {
    id: "t1",
    text: "Prepare the camp budget",
    team: "finance",
    due: day(4),
    status: "doing",
  },
  {
    id: "t2",
    text: "Draft the camp menu",
    team: "food",
    due: day(8),
    status: "todo",
  },
  {
    id: "t3",
    text: "Check all tents",
    team: "stores",
    due: day(-1),
    status: "doing",
  },
  {
    id: "t4",
    text: "Publish last programme photos",
    team: "media",
    due: day(2),
    status: "todo",
  },
  {
    id: "t5",
    text: "Visit the camp site",
    team: "camp",
    due: day(-7),
    status: "done",
  },
];

/* ---------- what each post has to do (seat ids from crewData.js) ---------- */
export const GUIDE = {
  rsl: "Watch over the council, advise when asked and make sure every programme is safe.",
  srm: "Keep the whole programme on track. Check with each team leader, settle problems early and report to the Rover Scout Leader.",
  sec: "Write down what the council decides, share it with everyone and keep the member register and letters up to date.",
  finance:
    "Make the budget before any spending, collect fees, keep every receipt and tell the council the balance.",
  food: "Plan the menu, buy within the budget, arrange the cooking team and keep water and the kitchen clean.",
  media:
    "Plan who takes photos and video, publish the news and keep the gallery tidy. Ask before posting a close photo of anyone.",
  cultural:
    "Prepare the performances, practise with the performers and look after the order of the campfire programme.",
  sports:
    "Plan games and morning exercise, look after the sports gear and keep the players safe.",
  training:
    "Plan the sessions, prepare the material and record who has learned what.",
  service:
    "Arrange volunteers, talk with the local organisations and record the service hours.",
  camp: "Check the site and route, prepare the safety rules and lead the advance party.",
  stores:
    "Keep the equipment list, note who borrows what and report anything damaged.",
  health:
    "Keep the first aid box full, be present at programmes and keep emergency numbers ready.",
  member:
    "Bring members' opinions to the council and help whichever team needs hands.",
};

/* ---------- assignments for the running programme ----------
   person and team must match crewData.js. Use "note" for a paragraph,
   "steps" for a numbered list, or both. */
export const PROGRAMME = {
  name: "Winter day camp",
  date: day(5),
  place: "Institute field",
};

const job = (id, person, team, title, time, note, steps = []) => ({
  id,
  person,
  team,
  title,
  time,
  note,
  steps,
});
export const ASSIGNMENTS = [
  job(
    "a1",
    "Arif Hasan",
    "srm",
    "Run the day",
    "8:00 AM",
    "Open the programme, check every team at 10 AM and again at 2 PM, and close the day with a short review.",
  ),
  job(
    "a13",
    "Sadia Islam",
    "sec",
    "Attendance and minutes",
    "8:00 AM",
    "Take attendance at the opening and write down what the council decides during the day.",
  ),
  job(
    "a2",
    "Nusrat Jahan",
    "food",
    "Water and serving",
    "12:00 PM",
    "Keep drinking water ready all day. At lunch, serve subunit by subunit.",
  ),
  job(
    "a3",
    "Farzana Akter",
    "food",
    "Manage the cooking",
    "11:00 AM",
    "You will manage the cooking. Start at 11 AM and take 3 rovers with you.",
    [
      "Collect the pots and stove from the store",
      "Wash and cut the vegetables with your 3 rovers",
      "Start the rice by 11:30",
      "Have lunch ready by 1:30 PM",
    ],
  ),
  job(
    "a4",
    "Rakib Hossain",
    "sports",
    "Morning games",
    "9:00 AM",
    "Run the warm-up and two games before the sessions start.",
    [
      "Mark the field with cones",
      "Lead a 10 minute warm-up",
      "Run relay race, then tug of war",
      "Return all gear to the store",
    ],
  ),
  job(
    "a5",
    "Rakib Hossain",
    "food",
    "Bring firewood and gas",
    "10:00 AM",
    "Help Farzana: the fuel must be at the kitchen before cooking starts.",
  ),
  job(
    "a6",
    "Rakib Hossain",
    "camp",
    "Put up the first aid shade",
    "8:30 AM",
    "Set up one tarp near the field entrance with a mat and two chairs.",
  ),
  job(
    "a7",
    "Sakib Chowdhury",
    "media",
    "Camera",
    "All day",
    "You are on the camera. Charge both batteries the night before.",
    [
      "Photograph the opening",
      "Take each subunit at work",
      "Record a short video at the campfire",
      "Send the best photos the same evening",
    ],
  ),
  job(
    "a8",
    "Mim Akter",
    "media",
    "Write the news",
    "3:00 PM",
    "Note what happens during the day and write a short news item with three photos.",
  ),
  job(
    "a9",
    "Mehedi Rahman",
    "finance",
    "Cash and receipts",
    "All day",
    "Give the market money to the Food team and collect every receipt before evening.",
  ),
  job(
    "a10",
    "Shuvo Das",
    "camp",
    "Site and safety",
    "7:00 AM",
    "Check the field before others arrive and explain the safety rules at the opening.",
  ),
  job(
    "a11",
    "Tasnim Sultana",
    "cultural",
    "Campfire programme",
    "5:00 PM",
    "Collect the names of performers by noon and fix the order.",
  ),
  job(
    "a12",
    "Nayeem Islam",
    "stores",
    "Equipment desk",
    "7:30 AM",
    "Write down every item you give out and tick it off when it comes back.",
  ),
];
