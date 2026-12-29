/* "Page not found": shows the address asked for, guesses the page meant,
   and spins the compass. */
import { renderHeader } from "../component/header.js";
import { renderFooter } from "../component/footer.js";

renderHeader("#mainHeader", "off");
renderFooter("#footer");

const $ = (s) => document.querySelector(s);

/* words that may appear in a mistyped or old address */
const GUESSES = [
  [/blood|donor/, "Blood Donors", "HTML/bloodPage/blood.html"],
  [/contact|reach|address/, "Contact Us", "HTML/contactPage/contact.html"],
  [/faq|question|help/, "Questions & Answers", "HTML/faqPage/faq.html"],
  [/skill|game|camp/, "Skill Camp", "HTML/skillCampPage/skillCamp.html"],
  [/activit|gall|photo/, "Activity", "HTML/activityPage/activityGallary.html"],
  [/notice|news/, "News & Notice", "HTML/newsAndNoticePage/newsAndNotice.html"],
  [
    /resource|library|book/,
    "Resource Library",
    "HTML/resourcePage/resourceLibrary.html",
  ],
  [/alumni/, "Alumni", "HTML/alumniPage/alumni.html"],
  [/leader|rank/, "Leaderboard", "HTML/leaderboardPage/leaderboard.html"],
  [/poll|suggest|vote/, "Polls & Suggestions", "HTML/pollsPage/polls.html"],
  [/crew|council/, "Crew Council", "HTML/crewCouncilPage/crewCouncil.html"],
  [/log|sign|auth|regist/, "Log in", "HTML/authPage/auth.html"],
  [/privacy|rule|terms/, "Privacy & Rules", "HTML/privacyPage/privacy.html"],
  [
    /applicat|apply|status/,
    "My Applications",
    "HTML/applicationsPage/applications.html",
  ],
];

const path = location.pathname;
/* when the file is opened by itself there is nothing to report */
if (!/\/404(\.html)?$/.test(path)) {
  const asked = $("#nfAsked");
  asked.textContent = `You asked for: ${path}`;
  asked.hidden = false;
  const last = path.split("/").filter(Boolean).pop()?.toLowerCase() ?? "";
  const guess = GUESSES.find(([words]) => words.test(last));
  if (guess) {
    const box = $("#nfGuess");
    const link = Object.assign(document.createElement("a"), {
      href: guess[2],
      textContent: guess[1],
    });
    box.append("Were you looking for ", link, "?");
    box.hidden = false;
  }
}

if (history.length > 1) {
  $("#nfBack").hidden = false;
  $("#nfBack").addEventListener("click", () => history.back());
}

/* the needle spins and then settles on north */
let turns = 0;
const spin = () => {
  turns += 1;
  $("#nfNeedle").style.rotate = `${turns * 720}deg`;
};
$("#nfCompass").addEventListener("click", spin);
setTimeout(spin, 500);
