/* ==========================================================================
   Privacy and rules: all the words on the page.
   The rules are a DRAFT. Once your leaders agree on them, edit them here and
   set APPROVED to true to remove the draft notice.
   ========================================================================== */
export const APPROVED = false;
export const UPDATED = "28 December 2026";

export const NOW = [
  [
    "📭",
    "Nothing is sent to us",
    "The website has no server yet. What you type stays in your own browser.",
  ],
  [
    "🧺",
    "You can empty it",
    "See below what this browser is holding, and delete any of it.",
  ],
  [
    "🚪",
    "Other services are separate",
    "Buttons for Facebook, WhatsApp, Google Maps, YouTube or the live map open those services. Their own rules apply there.",
  ],
];

/* [key, name, what it is, kept where: "tab" or "device"] */
export const STORED = [
  ["dgpirs-session", "Demo log in", "Which demo account is logged in.", "tab"],
  [
    "dgpirs-join",
    "Join request",
    "What you sent with the sign-up form, without your password.",
    "tab",
  ],
  [
    "dgpirs-notice-applications",
    "Event applications",
    "Events you applied to, with your Rover ID, name and file name.",
    "device",
  ],
  [
    "dgpirs-donor",
    "Your donor listing",
    "Blood group, area, number and last donation date.",
    "tab",
  ],
  [
    "dgpirs-blood-requests",
    "Blood requests",
    "Requests you saved, with hospital and contact number.",
    "tab",
  ],
  [
    "dgpirs-contact-draft",
    "Contact postcard",
    "The message you were writing.",
    "tab",
  ],
  [
    "dgpirs-questions",
    "Your questions",
    "Questions you typed on the Questions page.",
    "tab",
  ],
  [
    "dgpirs-polls",
    "Polls and suggestions",
    "Your votes, suggestions and comments.",
    "tab",
  ],
  ["dgpirs-room", "Council room", "Demo notices, messages and tasks.", "tab"],
  ["dgpirs-skill", "Skill Camp", "Your game points and badges.", "tab"],
  ["dgpirs-saved", "Saved resources", "Library items you saved.", "device"],
  ["dgpirs-checklist", "Camp checklist", "What you ticked off.", "device"],
  ["dgpirs-theme", "Light or dark", "Your colour choice.", "device"],
  [
    "dgpirs-looks",
    "Profile look",
    "Whether your profile theme is on.",
    "device",
  ],
  [
    "dgpirs-profile-look",
    "Profile themes",
    "Whether themes on other profiles are on.",
    "device",
  ],
  [
    "dgpirs-profile-last-accent",
    "Last profile colour",
    "So two profiles do not get the same colour in a row.",
    "device",
  ],
];

/* what the live website is expected to hold: [what, why, who can see it] */
export const COLLECT = [
  [
    "Name, email and phone",
    "To make your account and reach you.",
    "You and the people who manage the website.",
  ],
  [
    "Gender, department, semester, shift and roll",
    "To check that you study, or studied, at the institute.",
    "You and the people who approve accounts.",
  ],
  [
    "Scout ID",
    "To match your Scouting record.",
    "You and the people who approve accounts.",
  ],
  [
    "Blood group and donor listing",
    "So a member can find blood.",
    "Your number is shown to logged-in members only, and only if you join the donor list.",
  ],
  [
    "Event applications and files",
    "To plan events and check what is needed.",
    "You and the organisers of that event.",
  ],
  [
    "Profile, photos and activity",
    "To show your Scouting journey.",
    "You choose in Settings: everyone, members only, or only you.",
  ],
  [
    "Password",
    "To log in.",
    "Nobody. It must be stored scrambled, so that even the website's managers cannot read it.",
  ],
];

export const RULES = [
  [
    "Be truthful",
    "Use your real name and details. Do not make an account for someone else.",
  ],
  [
    "Keep your account yours",
    "Do not share your password. Log out on shared computers.",
  ],
  [
    "Use numbers only for their purpose",
    "A donor's number is for asking for blood. Do not save, share or post it for anything else.",
  ],
  [
    "Never buy or sell blood",
    "Blood is a gift. Do not ask for payment or offer it.",
  ],
  [
    "Be kind in public",
    "No insults, bullying or hate in suggestions, comments or messages.",
  ],
  [
    "Ask before you post people",
    "Get permission before sharing someone's photo or personal story.",
  ],
  [
    "What is shared in council stays there",
    "Do not copy private Crew Council notices or talk outside the council.",
  ],
  [
    "Report problems",
    "If something is wrong or unsafe, tell a leader or use the Contact page.",
  ],
];

export const RIGHTS = [
  ["👀", "See it", "Ask what the group holds about you."],
  ["✏️", "Correct it", "Fix a wrong detail, or ask for it to be fixed."],
  [
    "🗑️",
    "Remove it",
    "Leave the donor list, or ask for your account to be deleted.",
  ],
];
