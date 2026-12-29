/* ==========================================================================
   Questions & Answers page: all the words live here.
   FILL IN your group's details below. Anything left as "" shows on the page
   as "Your group will add this".
   ========================================================================== */
export const GROUP = {
  meet: "", // for example: "Every Thursday, 3 pm"
  place: "", // for example: "Rover den, academic building, room 101"
  fee: "", // for example: "200 taka a year"
  uniform: "", // for example: "Ask at your first meeting. Buy it after you are accepted."
  contact: "", // for example: "Senior Rover Mate, 01XXXXXXXXX"
};

export const TOPICS = [
  {
    id: "scouting",
    icon: "⚜️",
    short: "Scouting",
    title: "How Scouting works",
    line: "What it is, who it is for and what it stands on.",
    hue: 205,
  },
  {
    id: "rover",
    icon: "🧭",
    short: "Rover life",
    title: "Rover life and what you gain",
    line: "What rovers do, how they grow and what you take with you.",
    hue: 135,
  },
  {
    id: "join",
    icon: "⛺",
    short: "Joining",
    title: "Joining our group",
    line: "From curious student to rover companion.",
    hue: 28,
  },
  {
    id: "site",
    icon: "🗺️",
    short: "Website",
    title: "Using this website",
    line: "Where everything is and how to use it.",
    hue: 262,
  },
  {
    id: "fix",
    icon: "🛠️",
    short: "Fix a problem",
    title: "Fix a problem",
    line: "Choose what is wrong and follow one step at a time.",
    hue: 354,
  },
  {
    id: "ask",
    icon: "✉️",
    short: "Ask",
    title: "Still stuck?",
    line: "Write your question down and take it to your leaders.",
    hue: 45,
  },
];

/* a: answer paragraphs. {meet} {place} {fee} {uniform} {contact} are filled from GROUP.
   links: [label, href] */
const P = "../../HTML";
export const FAQ = [
  /* ---------- scouting ---------- */
  {
    id: "what-scouting",
    topic: "scouting",
    q: "What is Scouting?",
    a: [
      "Scouting is a voluntary, non-political movement for young people. You learn by doing things, often outdoors and in small teams.",
      "The aim is to help you grow into a capable, honest and helpful person.",
    ],
  },
  {
    id: "who-started",
    topic: "scouting",
    q: "Who started Scouting?",
    a: [
      "Robert Baden-Powell, a British army officer. He held an experimental camp on Brownsea Island in England in 1907, and his book Scouting for Boys followed in 1908.",
    ],
  },
  {
    id: "how-works",
    topic: "scouting",
    q: "How does Scouting actually work?",
    a: [
      "You make a promise and try to live by the Scout Law. You learn by doing, work in a small team, take on responsibility and move forward step by step, earning badges on the way.",
      "Adult leaders guide and keep you safe, but young members do the planning and the work.",
    ],
  },
  {
    id: "sections",
    topic: "scouting",
    q: "What are Cub, Scout and Rover?",
    a: [
      "They are the three sections in Bangladesh, by age: Cub Scouts are 6 to 10, Scouts are 11 to 16 and Rover Scouts are 17 to 25.",
    ],
  },
  {
    id: "promise",
    topic: "scouting",
    q: "What is the Scout Promise?",
    a: [
      "In short, you promise to do your duty to your Creator and your country, to help other people and to obey the Scout Law, doing your best.",
      "Learn the exact wording from your leader before you take it.",
    ],
  },
  {
    id: "motto",
    topic: "scouting",
    q: "What are the mottos?",
    a: [
      "Cub Scouts: Do your best. Scouts: Be prepared. Rover Scouts: Service.",
    ],
  },
  {
    id: "world",
    topic: "scouting",
    q: "Is Scouting only in Bangladesh?",
    a: [
      "No. It is a world movement. Bangladesh Scouts has been a member of the World Organization of the Scout Movement since 1974.",
    ],
  },
  {
    id: "political",
    topic: "scouting",
    q: "Is Scouting political or military?",
    a: [
      "Neither. It is a non-political, voluntary movement. The uniform and drills do not make it a military force.",
    ],
  },
  {
    id: "faith",
    topic: "scouting",
    q: "Is it only for people of one religion?",
    a: [
      "No. Scouting is open to all. In the promise, members may refer to the Creator according to their own faith.",
    ],
  },
  {
    id: "girls",
    topic: "scouting",
    q: "Can girls join?",
    a: ["Yes. Bangladesh Scouts has admitted girls since 1994."],
  },

  /* ---------- rover life ---------- */
  {
    id: "what-rover",
    topic: "rover",
    q: "What is a Rover Scout?",
    a: [
      "A Rover is a member of the senior section of Scouting, usually a college or university student aged 17 to 25.",
      "Rovers plan their own programme and put service first.",
    ],
  },
  {
    id: "rover-do",
    topic: "rover",
    q: "What do rovers actually do?",
    a: [
      "Camps and hikes, skill training, community service, help during disasters and public events, and running their own crew.",
    ],
  },
  {
    id: "crew",
    topic: "rover",
    q: "What is a crew, a subunit and the crew council?",
    a: [
      "A rover crew is the whole team of rovers in a group. It is split into smaller subunits. The crew council is the group of rovers who plan and run the crew's work.",
    ],
    links: [
      ["See the crew council", `${P}/crewCouncilPage/crewCouncil.html`],
      ["See the subunits", `${P}/subUnitPage/subUnitView.html`],
    ],
  },
  {
    id: "gain",
    topic: "rover",
    q: "What will I gain by joining?",
    a: [
      "Practical skills such as first aid and camping, confidence in speaking and leading, experience of real service, and friends you trust.",
      "How much you gain depends on how often you take part.",
    ],
  },
  {
    id: "job",
    topic: "rover",
    q: "Will it help me get a job or better results?",
    a: [
      "It can help you: you practise teamwork and leadership and have real work to talk about. It does not promise a job, marks or money.",
    ],
  },
  {
    id: "prs",
    topic: "rover",
    q: "What is the President's Rover Scout Award?",
    a: [
      "It is the highest award a Rover can earn in Bangladesh. It takes long, steady work and a national assessment. Ask your Rover leader for the current conditions.",
    ],
  },
  {
    id: "study",
    topic: "rover",
    q: "Will it get in the way of my studies?",
    a: [
      "Plan it like any other activity. Tell your crew about exams early. Ask how much time is usually expected before you join.",
    ],
  },
  {
    id: "moot",
    topic: "rover",
    q: "What is a Rover Moot?",
    a: [
      "A large camp and gathering for Rovers, held at different levels, including nationally and internationally.",
    ],
  },

  /* ---------- joining ---------- */
  {
    id: "who-join",
    topic: "join",
    q: "Who can join DGPIRS?",
    a: [
      "Students of Dhaka Polytechnic Institute. The sign up form accepts current and former DPI students, from either shift.",
    ],
    links: [["Sign up", `${P}/authPage/auth.html#register`]],
  },
  {
    id: "experience",
    topic: "join",
    q: "I was never a Scout. Can I still join?",
    a: [
      "Yes. New members start at the first stage, Rover Companion, and learn from there.",
    ],
  },
  {
    id: "how-join",
    topic: "join",
    q: "How do I join?",
    a: [
      "Visit a meeting first and talk to the rovers. Then sign up on this website and wait for approval.",
      "Meeting time: {meet}",
      "Meeting place: {place}",
    ],
    links: [["Sign up", `${P}/authPage/auth.html#register`]],
  },
  {
    id: "fee",
    topic: "join",
    q: "Is there a fee?",
    a: [
      "Fee: {fee}",
      "Camps may have their own cost. Ask before you register for one.",
    ],
  },
  {
    id: "uniform",
    topic: "join",
    q: "Do I need a uniform on the first day?",
    a: ["Uniform: {uniform}"],
  },
  {
    id: "after-signup",
    topic: "join",
    q: "I signed up. Why can't I use my account?",
    a: [
      "A new account can be used after an admin approves it. If it takes long, contact your group.",
      "Contact: {contact}",
    ],
  },
  {
    id: "bsid",
    topic: "join",
    q: "What is the BS ID on the form?",
    a: [
      "It is your Bangladesh Scouts ID. If you already have one, add it. It is optional when you sign up.",
    ],
  },
  {
    id: "over25",
    topic: "join",
    q: "I am over 25 or have left DPI. Is there a place for me?",
    a: ["Former members can stay close through the Alumni Wall."],
    links: [["Open the Alumni Wall", `${P}/alumniPage/alumni.html`]],
  },

  /* ---------- website ---------- */
  {
    id: "account",
    topic: "site",
    q: "How do I make an account?",
    a: [
      "Open Log in, choose Sign up and fill in the three steps: you, your institute details and your account.",
    ],
    links: [["Open sign up", `${P}/authPage/auth.html#register`]],
  },
  {
    id: "login-with",
    topic: "site",
    q: "What do I use to log in?",
    a: ["Your email, phone number or BS ID, and your password."],
    links: [["Open log in", `${P}/authPage/auth.html#login`]],
  },
  {
    id: "demo",
    topic: "site",
    q: "Why does nothing I change stay saved?",
    a: [
      "The website is still being built. Accounts are a demo for now: forms do not send or store your details. Real saving arrives when the server side is ready.",
    ],
  },
  {
    id: "events",
    topic: "site",
    q: "Where do I find events and notices?",
    a: [
      "In News & Notice. Open an item to read the details and see how to take part.",
    ],
    links: [
      ["Open News & Notice", `${P}/newsAndNoticePage/newsAndNotice.html`],
    ],
  },
  {
    id: "points",
    topic: "site",
    q: "How do I earn points?",
    a: [
      "Points come from taking part in events, after an admin approves them. Skill Camp points are separate and only for fun.",
    ],
    links: [
      ["Open the leaderboard", `${P}/leaderboardPage/leaderboard.html`],
      ["Open my progress", `${P}/progressPage/progress.html`],
    ],
  },
  {
    id: "suggest",
    topic: "site",
    q: "How do I send a suggestion?",
    a: [
      "Log in, open Polls & Suggestions and write it in the suggestion box. Others can upvote it.",
    ],
    links: [["Open Polls & Suggestions", `${P}/pollsPage/polls.html`]],
  },
  {
    id: "privacy",
    topic: "site",
    q: "Who can see my phone number and other details?",
    a: [
      "The Privacy part of Settings is where you will choose what your public profile shows. It is a demo for now, so do not rely on it yet.",
    ],
    links: [["Open Settings", `${P}/settingsPage/settings.html#privacy`]],
  },
  {
    id: "dark",
    topic: "site",
    q: "How do I switch between light and dark?",
    a: [
      "Press the moon or sun button at the top of any page. Your choice is remembered on this device.",
    ],
  },
  {
    id: "plain",
    topic: "site",
    q: "Can I turn off the scenery and effects?",
    a: [
      "Yes. Pages with a theme have a switch in the row of section buttons. Turn it off for a plain look.",
    ],
  },
];

export const LADDER = [
  {
    name: "Cub Scout",
    ages: "6 to 10",
    icon: "🐺",
    motto: "Do your best",
    text: "Children learn through games, stories and simple skills, and start to help at home and school.",
  },
  {
    name: "Scout",
    ages: "11 to 16",
    icon: "⚜️",
    motto: "Be prepared",
    text: "Small patrols camp, hike, learn knots and first aid, and take more responsibility.",
  },
  {
    name: "Rover Scout",
    ages: "17 to 25",
    icon: "🧭",
    motto: "Service",
    text: "Young adults run their own programme, train further and serve their community.",
  },
];

/* the seven Scout Laws: [short, plain meaning] */
export const LAWS = [
  ["Trustworthy", "People can believe what you say and rely on you to do it."],
  [
    "A friend to all",
    "You treat everyone with respect, whatever their background.",
  ],
  ["Courteous and obedient", "You are polite and follow fair instructions."],
  [
    "Kind to animals",
    "You do not harm living things without need, and you care for nature.",
  ],
  ["Cheerful", "You keep a good spirit, even when the work is hard."],
  ["Thrifty", "You do not waste money, food, time or things."],
  [
    "Clean in thought, word and deed",
    "What you think, say and do is honest and decent.",
  ],
];

export const GAINS = [
  {
    icon: "🗣️",
    name: "Leadership",
    text: "Lead a team, plan a task and speak in front of people.",
    try: "Volunteer to run one small part of the next meeting.",
  },
  {
    icon: "⛑️",
    name: "First aid",
    text: "Know what to do in the first minutes when someone is hurt.",
    try: "Try the first aid choices in Skill Camp, then learn from a trainer.",
  },
  {
    icon: "🏕️",
    name: "Outdoor skills",
    text: "Pitch a tent, tie useful knots, cook and read a map.",
    try: "Practise the knot tutor with a real rope.",
  },
  {
    icon: "🤝",
    name: "Teamwork",
    text: "Work with people you did not choose and finish the job together.",
    try: "Join a subunit task from start to end.",
  },
  {
    icon: "❤️",
    name: "Service",
    text: "Help at public events, drives and in times of disaster.",
    try: "Sign up for the next service activity.",
  },
  {
    icon: "🌍",
    name: "Friends and network",
    text: "Meet rovers from other institutes, districts and countries.",
    try: "At your next camp, learn three new names and where they are from.",
  },
  {
    icon: "🧠",
    name: "Confidence",
    text: "Try hard things in a safe place and find you can do them.",
    try: "Choose one thing that makes you nervous and do it with a friend.",
  },
  {
    icon: "🏅",
    name: "Recognition",
    text: "Earn badges and certificates, up to the President's Rover Scout Award.",
    try: "Keep a log book of everything you take part in.",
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
    text: "You are accepted as a rover and start working as part of the crew.",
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
];

export const JOIN = [
  {
    icon: "👀",
    title: "Come and see",
    text: "Visit a meeting. Ask anything. {meet}",
  },
  {
    icon: "💬",
    title: "Talk to a rover",
    text: "Meet your group's rovers and leader. {contact}",
  },
  {
    icon: "📝",
    title: "Sign up",
    text: "Fill in the form on this website with your DPI details.",
  },
  {
    icon: "✅",
    title: "Get approved",
    text: "An admin checks your account before you can use it.",
  },
  {
    icon: "🧭",
    title: "Start the trail",
    text: "Begin as a Rover Companion and join your subunit.",
  },
];

export const PAGES = [
  {
    icon: "🏠",
    name: "Home",
    href: `${P}/homePage/home.html`,
    what: "The front door of the group.",
    how: [
      "Start here to see what is new.",
      "Use the menu at the top to reach every other page.",
    ],
  },
  {
    icon: "📰",
    name: "News & Notice",
    href: `${P}/newsAndNoticePage/newsAndNotice.html`,
    what: "Announcements and events.",
    how: [
      "Open an item to read it fully.",
      "Check dates before you plan to attend.",
    ],
  },
  {
    icon: "📸",
    name: "Activity & Gallery",
    href: `${P}/activityPage/activityGallary.html`,
    what: "What the group has done, with photos.",
    how: ["Browse by year.", "Tap a photo or video to see it large."],
  },
  {
    icon: "👤",
    name: "My Profile",
    href: `${P}/privetProfilePage/privetProfile.html`,
    what: "Your own details and record.",
    how: [
      "Log in first.",
      "Open the person icon at the top and choose My Profile.",
    ],
  },
  {
    icon: "⛺",
    name: "My Subunit",
    href: `${P}/subUnitPage/mySubunit.html`,
    what: "Your own small team.",
    how: [
      "Log in first.",
      "Open the person icon at the top and choose My Subunit.",
    ],
  },
  {
    icon: "📈",
    name: "My Progress",
    href: `${P}/progressPage/progress.html`,
    what: "Your rover trail, trophies and points.",
    how: [
      "Log in first.",
      "Follow the trail to see what is done and what comes next.",
    ],
  },
  {
    icon: "🏆",
    name: "Leaderboard",
    href: `${P}/leaderboardPage/leaderboard.html`,
    what: "Rovers ranked by points.",
    how: [
      "Change the sorting to compare.",
      "Points come from approved event participation.",
    ],
  },
  {
    icon: "🗳️",
    name: "Polls & Suggestions",
    href: `${P}/pollsPage/polls.html`,
    what: "Vote and share ideas.",
    how: [
      "Pick an option and vote to see results.",
      "Log in to write a suggestion or upvote one.",
    ],
  },
  {
    icon: "🪑",
    name: "Crew Council",
    href: `${P}/crewCouncilPage/crewCouncil.html`,
    what: "Who runs the crew, and in what role.",
    how: [
      "Look around the round table.",
      "Council members can enter their private room.",
    ],
  },
  {
    icon: "📚",
    name: "Resource Library",
    href: `${P}/resourcePage/resourceLibrary.html`,
    what: "Things to read and learn from.",
    how: [
      "Choose a shelf such as knots, first aid or camp craft.",
      "Use it to prepare before a camp.",
    ],
  },
  {
    icon: "🎮",
    name: "Skill Camp",
    href: `${P}/skillCampPage/skillCamp.html`,
    what: "Games, codes, puzzles and quizzes.",
    how: ["Tap any card to play.", "Press Surprise me if you cannot choose."],
  },
  {
    icon: "💚",
    name: "Service Impact",
    href: `${P}/serviceImpactPage/serviceImpact.html`,
    what: "What the group's service has added up to.",
    how: ["Scroll year by year.", "Open a project story to read more."],
  },
  {
    icon: "🎓",
    name: "Alumni Wall",
    href: `${P}/alumniPage/alumni.html`,
    what: "The rovers who came before.",
    how: [
      "Tap a person to read about them.",
      "Use the join section if you are an alumni.",
    ],
  },
  {
    icon: "⚙️",
    name: "Settings",
    href: `${P}/settingsPage/settings.html`,
    what: "Your choices about account, look and privacy.",
    how: [
      "Use the search box to find a setting.",
      "Settings are a demo for now and are not saved.",
    ],
  },
];

/* one step at a time until the problem goes away */
export const FIXES = [
  {
    id: "login",
    icon: "🔑",
    title: "I can't log in",
    steps: [
      [
        "Check what you typed",
        "Use your email, phone number or BS ID. Look for spaces or a wrong letter.",
      ],
      [
        "Check the password",
        "Press Show beside the password box and check Caps Lock.",
      ],
      [
        "Is your account approved?",
        "A new account only works after an admin approves it.",
      ],
      [
        "Use Forgot password",
        "It is on the log in box. In this demo no link is sent yet.",
        `${P}/authPage/auth.html#login`,
      ],
    ],
  },
  {
    id: "signup",
    icon: "📝",
    title: "I can't finish signing up",
    steps: [
      [
        "Read the red messages",
        "Each box that needs fixing shows a short message under it.",
      ],
      [
        "Check your password",
        "It needs at least 8 characters, and both password boxes must match.",
      ],
      [
        "Check the other steps",
        "Press the step names above the form to look back for an empty box.",
      ],
      [
        "Tick the agreement",
        "The box at the end of the last step must be ticked.",
      ],
      [
        "Reload and try again",
        "Reload the page. You will need to type the details again.",
      ],
    ],
  },
  {
    id: "broken",
    icon: "🧩",
    title: "The page looks broken or will not load",
    steps: [
      ["Check your internet", "Open another website to see if it loads."],
      ["Reload the page", "Pull down on a phone, or press F5 on a computer."],
      [
        "Do a fresh reload",
        "On a computer press Ctrl + Shift + R (Command + Shift + R on a Mac). On a phone, clear the browser's cached files.",
      ],
      [
        "Update your browser",
        "Use a current version of Chrome, Edge, Firefox or Safari.",
      ],
      [
        "Try another device",
        "If it works there, the problem is on your first device.",
      ],
    ],
  },
  {
    id: "small",
    icon: "🔍",
    title: "The text is too small",
    steps: [
      [
        "Zoom in",
        "Computer: press Ctrl and + (Command and + on a Mac). Phone: spread two fingers.",
      ],
      [
        "Make browser text bigger",
        "Look for text size or zoom in your browser's accessibility settings.",
      ],
      [
        "Make your device text bigger",
        "Change the font size in your phone or computer settings. The text size option on this site is not connected yet.",
      ],
    ],
  },
  {
    id: "motion",
    icon: "🌀",
    title: "There is too much movement",
    steps: [
      [
        "Turn the page theme off",
        "Use the switch in the row of section buttons on themed pages.",
      ],
      [
        "Turn on reduce motion",
        "Android: Accessibility, then Remove animations. iPhone: Accessibility, Motion, Reduce Motion. Windows: Accessibility, Visual effects, turn Animation effects off.",
      ],
      ["Reload the page", "Reload after changing the setting."],
    ],
  },
  {
    id: "bright",
    icon: "🌗",
    title: "The screen is too bright or dark",
    steps: [
      [
        "Press the moon or sun",
        "It is at the top of every page and switches light and dark.",
      ],
      ["Change screen brightness", "Use your device's brightness control."],
      [
        "Turn the page theme off",
        "The plain look has fewer colours. The switch is beside the section buttons.",
      ],
    ],
  },
  {
    id: "lost",
    icon: "💨",
    title: "My points or changes disappeared",
    steps: [
      [
        "Did you close the tab?",
        "Game points, demo log in and demo changes last only until the tab closes.",
      ],
      [
        "Keep the tab open",
        "Stay in the same tab while you play or try things.",
      ],
      [
        "Wait for real accounts",
        "Saving for good arrives when the server side of the site is built.",
      ],
    ],
  },
  {
    id: "wide",
    icon: "↔️",
    title: "Something does not fit my screen",
    steps: [
      [
        "Swipe sideways",
        "Wide tables and rows of buttons can be dragged left and right.",
      ],
      ["Turn your phone", "Landscape view gives more width."],
      [
        "Reset the zoom",
        "Computer: press Ctrl and 0. Phone: pinch back to normal size.",
      ],
    ],
  },
];
