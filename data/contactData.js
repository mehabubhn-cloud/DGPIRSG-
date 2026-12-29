/* ==========================================================================
   Contact page details. Everything here was checked online on the date below.
   Where each fact came from is listed in SOURCES.
   ========================================================================== */
export const CHECKED = "27 December 2026";

export const GROUP = {
  name: "Dhaka Polytechnic Institute Rover Scout Group",
  facebook: "https://www.facebook.com/dpirover/",
  /* FILL THESE IN: they were not published anywhere we could check.
     A card appears on the page for each one you fill. */
  email: "",
  phone: "",
  whatsapp: "", // with country code, digits only, for example 8801XXXXXXXXX
  room: "", // where to find the group on campus
};

export const PLACE = {
  name: "Dhaka Polytechnic Institute",
  lines: [
    "Shaheed Tajuddin Ahmed Avenue",
    "Tejgaon Industrial Area",
    "Dhaka 1208, Bangladesh",
  ],
  bangla: [
    "ঢাকা পলিটেকনিক ইনস্টিটিউট",
    "শহীদ তাজউদ্দীন আহমেদ সরণি",
    "তেজগাঁও শিল্প এলাকা, ঢাকা-১২০৮",
  ],
  lat: 23.75889,
  lon: 90.39972,
};

export const INSTITUTE = {
  phone: "02-58151880",
  dial: "+880258151880",
  email: "dhakapolitechnic@yahoo.com",
  web: "https://dhaka.polytech.gov.bd/",
};

/* government office week: 0 is Sunday */
export const HOURS = { days: [0, 1, 2, 3, 4], open: 9, close: 17 };

/* m = straight-line metres from campus, deg = compass direction */
export const NEARBY = [
  {
    name: "Bangladesh University of Textiles",
    m: 160,
    deg: 0,
    dir: "north",
    icon: "🧵",
  },
  {
    name: "Tejgaon Railway Station",
    m: 670,
    deg: 315,
    dir: "north-west",
    icon: "🚆",
  },
  {
    name: "SAARC Agricultural Centre",
    m: 1250,
    deg: 270,
    dir: "west",
    icon: "🌾",
  },
  {
    name: "Bashundhara City",
    m: 1250,
    deg: 225,
    dir: "south-west",
    icon: "🛍️",
  },
  {
    name: "Ad-din Women's Medical College",
    m: 1250,
    deg: 135,
    dir: "south-east",
    icon: "🏥",
  },
];

export const FAMILY = [
  {
    icon: "⛺",
    title: "Our Rover Scout Group",
    place: "Dhaka Polytechnic Institute, Tejgaon",
    about:
      "Start here for joining, events, volunteer help and anything about this website.",
    links: [["Facebook page", "https://www.facebook.com/dpirover/"]],
  },
  {
    icon: "🧭",
    title: "Rover Region, Bangladesh Scouts",
    place: "Rover Bhaban, 60 Anjuman Mofidul Islam Road, Kakrail, Dhaka-1000",
    about: "The region that Rover Scout groups belong to.",
    links: [
      ["+88 02 8317971", "tel:+88028317971"],
      ["roverscoutbd@yahoo.com", "mailto:roverscoutbd@yahoo.com"],
      ["roverscout.org", "http://roverscout.org/"],
    ],
    note: "As published by Bangladesh Scouts. Old landline numbers can change, so email if the call does not connect.",
    source: "region",
  },
  {
    icon: "⚜️",
    title: "Bangladesh Scouts, National Headquarters",
    place: "60 Anjuman Mofidul Islam Road, Kakrail, Dhaka-1000",
    about: "The national organisation of Scouting in Bangladesh.",
    links: [["scouts.gov.bd", "https://scouts.gov.bd/"]],
    source: "hq",
  },
];

export const RECORD = [
  {
    date: "11 August 2018",
    title: "Rover Scout orientation",
    text: "The institute's principal, as president of the group, was the chief guest.",
    people: 79,
    hours: 237,
    source: "sdg18",
  },
  {
    date: "23 October 2019",
    title: "Orientation for new Rovers",
    text: "Topics included youth leadership, personal safety and good governance.",
    people: 111,
    hours: 333,
    source: "sdg19",
  },
];

export const TOPICS = [
  {
    id: "join",
    icon: "⛺",
    label: "Join the group",
    hint: "Tell us your department and semester.",
    ph: "I want to join the Rover Scout Group. I study in…",
  },
  {
    id: "event",
    icon: "🎪",
    label: "Invite us",
    hint: "Say what, where and on which date.",
    ph: "We would like your Rovers to help at…",
  },
  {
    id: "help",
    icon: "🤝",
    label: "Offer help",
    hint: "Say how you would like to help.",
    ph: "I would like to help with…",
  },
  {
    id: "blood",
    icon: "🩸",
    label: "Blood",
    hint: "For urgent blood, use the Blood Donors page too.",
    ph: "I need blood / I want to donate…",
  },
  {
    id: "web",
    icon: "💻",
    label: "Website problem",
    hint: "Say which page and what happened.",
    ph: "On the … page, when I tapped…",
  },
  {
    id: "other",
    icon: "💬",
    label: "Something else",
    hint: "Anything you like.",
    ph: "Write your message…",
  },
];

export const QUESTIONS = [
  [
    "How do I join?",
    "Send us a message with the topic “Join the group”, or register on this website. Rover Scouts are usually 17 to 25 years old.",
  ],
  [
    "Is this the institute's office?",
    "No. This is the Rover Scout Group. For admission, results or certificates, contact the institute.",
  ],
  ["Can I visit the campus?", "Send a message first, so someone can meet you."],
];

export const SOURCES = {
  fb: [
    "Facebook: Dhaka Polytechnic Institute Rover Scout's Group",
    "https://www.facebook.com/dpirover/",
  ],
  wiki: [
    "Wikipedia: Dhaka Polytechnic Institute",
    "https://en.wikipedia.org/wiki/Dhaka_Polytechnic_Institute",
  ],
  dir: [
    "DiplomaBD: Dhaka Polytechnic Institute",
    "https://diplomabd.com/dhaka-polytechnic-institute/",
  ],
  bteb: [
    "Bangladesh Technical Education Board record",
    "http://btebcbt.gov.bd/utility/showInstituteDetails/115",
  ],
  map: ["Mapcarta: map of the campus area", "https://mapcarta.com/32108912"],
  hours: [
    "TBS News: government office hours",
    "https://www.tbsnews.net/bangladesh/government-offices-return-9am-5pm-schedule-1-dec-1618996",
  ],
  region: [
    "Bangladesh Scouts: Rover Region",
    "https://scouts.gov.bd/pages/static-pages/6922dc97933eb65569e11250",
  ],
  hq: [
    "Wikipedia: Bangladesh Scouts",
    "https://en.wikipedia.org/wiki/Bangladesh_Scouts",
  ],
  sdg18: [
    "World Scouting: 2018 orientation report",
    "https://sdgs.scout.org/project/dhaka-polytechnic-institute-rover-scout-group-orientation-rover-scout-programme-2018",
  ],
  sdg19: [
    "World Scouting: 2019 orientation report",
    "https://sdgs.scout.org/project/dhaka-polytechnic-institute-rover-scout-group-orientationrover-scout-programme-2019",
  ],
};
