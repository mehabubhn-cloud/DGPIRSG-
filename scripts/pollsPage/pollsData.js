/* ==========================================================================
   Polls and suggestions — DEMO. Every question, vote and idea is made up.
   On the finished site the admin page adds and updates the polls.

   type  "single"   choose one option
         "multiple" choose up to `max` options
         "rating"   one to five stars
         "text"     a written answer that only the admin can read
   ========================================================================== */
const DAY = 86400000;
const inDays = (n) => new Date(Date.now() + n * DAY).toISOString();
const options = (...list) =>
  list.map(([label, votes], i) => ({ id: `o${i}`, label, votes }));

export const POLLS = [
  {
    id: "next-camp",
    type: "single",
    question: "Where should our next camp be?",
    note: "Pick one place.",
    closes: inDays(6),
    options: options(
      ["Sylhet tea hills", 24],
      ["Sundarbans edge", 17],
      ["Gazipur sal forest", 12],
      ["Cox's Bazar coast", 21],
    ),
  },
  {
    id: "dates",
    type: "multiple",
    max: 2,
    question: "Which days suit you for crew meeting?",
    note: "Choose up to two days.",
    closes: inDays(3),
    options: options(
      ["Friday morning", 31],
      ["Friday afternoon", 18],
      ["Saturday morning", 22],
      ["Thursday evening", 9],
    ),
  },
  {
    id: "rate-camp",
    type: "rating",
    question: "How was the last day camp?",
    note: "Tap a star.",
    closes: inDays(9),
    ratings: [1, 2, 6, 15, 18],
  },
  {
    id: "one-change",
    type: "text",
    question: "What one thing should the group change?",
    note: "Your answer goes only to the admin.",
    closes: inDays(12),
  },
  {
    id: "old-service",
    type: "single",
    question: "Which service drive should we run in winter?",
    note: "",
    closes: inDays(-20),
    options: options(
      ["Winter clothes collection", 38],
      ["Blood donation camp", 19],
      ["Campus clean-up", 11],
    ),
  },
  {
    id: "old-shirt",
    type: "single",
    question: "Colour of the group T-shirt?",
    note: "",
    closes: inDays(-45),
    options: options(["Forest green", 29], ["Navy blue", 34], ["Maroon", 8]),
  },
];

export const CATEGORIES = ["Camp", "Service", "Training", "Other"];

/* status is set by the admin: new, review, planned, done */
export const SUGGESTIONS = [
  {
    id: "s1",
    title: "A night hike with map and compass",
    category: "Camp",
    details:
      "A short route in winter where each subunit finds checkpoints using only a map.",
    author: "Arif Hasan",
    date: inDays(-4),
    votes: 34,
    status: "review",
    comments: [
      {
        author: "Nusrat Jahan",
        text: "Yes! We could practise bearings the week before.",
      },
    ],
  },
  {
    id: "s2",
    title: "Monthly first aid practice",
    category: "Training",
    details:
      "One hour on the last Friday: bandaging, CPR steps and carrying an injured person.",
    author: "Sadia Islam",
    date: inDays(-12),
    votes: 41,
    status: "planned",
    comments: [],
  },
  {
    id: "s3",
    title: "Teach basic computer skills to school children",
    category: "Service",
    details:
      "Many of us study computer. We could run Saturday classes at a nearby school.",
    author: "Anonymous",
    date: inDays(-2),
    votes: 18,
    status: "new",
    comments: [],
  },
  {
    id: "s4",
    title: "A shelf of camping gear members can borrow",
    category: "Other",
    details:
      "Ropes, tarps and lamps kept in one place with a simple borrowing list.",
    author: "Tanvir Ahmed",
    date: inDays(-30),
    votes: 22,
    status: "done",
    comments: [],
  },
];
