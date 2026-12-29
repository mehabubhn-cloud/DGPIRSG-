import { members } from "./memberData.js";

/* ============================================================
 * STATISTICS HELPER
 * ============================================================ */

const EMPTY_STATS = {
  totalMembers: 0,
  activeMembers: 0,
  inactiveMembers: 0,
  totalActivities: 0,
  completedPrograms: 0,
  totalAwards: 0,
  totalBadges: 0,
  totalCertificates: 0,
  averageAttendanceRate: 0,
  rankDistribution: { SRM: 0, RM: 0, ARM: 0, MEMBER: 0, SOHOCHAR: 0 },
  demographics: {
    male: 0,
    female: 0,
    religion: {},
    semester: {},
    department: {},
    dayShift: 0,
    morningShift: 0,
  },
};

function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

function increment(map, key) {
  if (key === undefined || key === null || key === "") return;
  const k = String(key).trim();
  if (!k) return;
  map[k] = (map[k] || 0) + 1;
}

function isMemberActive(member) {
  if (!member) return false;
  if (typeof member.active === "boolean") return member.active;
  if (typeof member.isActive === "boolean") return member.isActive;
  const status = String(
    member.status || member.memberStatus || "",
  ).toLowerCase();
  if (status === "active") return true;
  if (status === "inactive") return false;
  return true; // default: count members as active unless flagged
}

/**
 * Calculate complete subunit statistics from member data.
 * @param {string} subunitCode - "A", "B", ... "F" (or full ID)
 * @param {Array} membersData - defaults to imported members
 * @returns {object} statistics object (shape matches EMPTY_STATS)
 */
export function getSubunitStats(
  subunitCode,
  membersData = members,
  activities = [],
) {
  const stats = JSON.parse(JSON.stringify(EMPTY_STATS));

  if (!subunitCode || !Array.isArray(membersData)) {
    return stats;
  }

  const normalized = String(subunitCode)
    .toUpperCase()
    .replace("DPI-SU-", "")
    .trim();

  const subunitMembers = membersData.filter((m) => {
    if (!m) return false;
    const code = m?.roverInfo?.subunit;
    if (!code) return false;
    return String(code).toUpperCase().trim() === normalized;
  });

  stats.totalMembers = subunitMembers.length;

  let attendanceSum = 0;
  let attendanceCount = 0;

  subunitMembers.forEach((member) => {
    // Active / inactive
    if (isMemberActive(member)) stats.activeMembers += 1;
    else stats.inactiveMembers += 1;

    // Rank distribution
    const rank = String(
      member?.roverInfo?.rank || member?.rank || "",
    ).toUpperCase();
    if (stats.rankDistribution[rank] !== undefined) {
      stats.rankDistribution[rank] += 1;
    }

    // Gender
    const gender = String(
      member?.gender || member?.personalInfo?.gender || "",
    ).toLowerCase();
    if (gender === "male" || gender === "m") stats.demographics.male += 1;
    else if (gender === "female" || gender === "f")
      stats.demographics.female += 1;

    // Religion
    const religion = member?.religion || member?.personalInfo?.religion || "";
    increment(stats.demographics.religion, religion);

    // Semester
    const semester = member?.semester || member?.academicInfo?.semester || "";
    increment(stats.demographics.semester, semester);

    // Department
    const department =
      member?.department || member?.academicInfo?.department || "";
    increment(stats.demographics.department, department);

    // Shift
    const shift = String(
      member?.shift || member?.academicInfo?.shift || "",
    ).toLowerCase();
    if (shift.includes("day")) stats.demographics.dayShift += 1;
    else if (shift.includes("morning")) stats.demographics.morningShift += 1;

    // Awards, badges and certificates (support the nested member schema)
    stats.totalAwards +=
      safeArray(member?.awards).length +
      safeArray(member?.achievements?.awards).length;

    stats.totalBadges +=
      safeArray(member?.badges).length +
      safeArray(member?.achievements?.badges).length;

    stats.totalCertificates +=
      safeArray(member?.certificates).length +
      safeArray(member?.achievements?.certificates).length;

    // Attendance (support the current participation schema too)
    const att =
      member?.attendanceRate ??
      member?.attendance?.rate ??
      member?.roverInfo?.attendanceRate ??
      member?.participation?.attendanceRate;
    if (typeof att === "number" && !Number.isNaN(att)) {
      attendanceSum += att;
      attendanceCount += 1;
    }
  });

  if (attendanceCount > 0) {
    stats.averageAttendanceRate = Number(
      (attendanceSum / attendanceCount).toFixed(2),
    );
  }

  stats.totalActivities = safeArray(activities).length;
  stats.completedPrograms = safeArray(activities).filter(
    (activity) => String(activity?.status || "").toLowerCase() === "completed",
  ).length;

  return stats;
}

/* ============================================================
 * SUBUNIT RECORDS (FICTIONAL DEMO CONTENT)
 * ============================================================ */

const createdAt = "2024-01-15T00:00:00.000Z";
const updatedAt = "2025-01-10T00:00:00.000Z";

const subunitRecords = [
  /* ------------------------------------------------------------
   * SUBUNIT A
   * ---------------------------------------------------------- */
  {
    id: "DPI-SU-A",
    code: "A",
    name: "Subunit A",
    shortName: "A",

    identity: {
      motto: "Serve with Courage",
      slogan: "First to Lead, First to Serve",
      description:
        "Subunit A is known for its strong first-aid and disaster response culture. (Fictional demo content.)",
      shortDescription: "The pioneer subunit of DGPIRS Hub.",
      vision:
        "To build a generation of Rovers who respond to community emergencies with skill and compassion.",
      mission:
        "Train every member in first aid, disaster preparedness and community service through regular drills.",
      values: ["Discipline", "Courage", "Service", "Teamwork"],
    },

    history: {
      establishedDate: "2018-03-12",
      foundingStory:
        "Subunit A was formed by a small group of former Scouts who wanted to continue serving the community after school. (Fictional demo content.)",
      shortHistory:
        "Founded in 2018, Subunit A has grown into the group's emergency-response branch.",
      detailedHistory:
        "Subunit A began with twelve members meeting weekly for first-aid practice. Over the years it developed structured training programmes, contributed to national campaigns, and helped shape the group's early culture. (Fictional demo content – replace with authentic history.)",
      milestones: [
        {
          id: "A-MS-001",
          title: "Subunit Founded",
          date: "2018-03-12",
          description:
            "Subunit A was formally established as a demo milestone.",
        },
        {
          id: "A-MS-002",
          title: "First First-Aid Programme",
          date: "2019-07-20",
          description:
            "Organised the first internal first-aid training programme.",
        },
        {
          id: "A-MS-003",
          title: "Community Response Award",
          date: "2023-11-05",
          description:
            "Received a fictional recognition for flood-relief work.",
        },
      ],
    },

    media: {
      banner: {
        image:
          "../../assets/subUniteImage/subUniteHomeHeroBannar/HomeCoverA.jpg",
        alt: "Subunit A banner",
        caption: "Subunit A banner",
      },
      logo: "",
      gallery: [
        {
          id: "A-GAL-001",
          image: "../../assets/subUniteImage/",
          title: "First Aid Drill",
          caption: "Members practising first-aid bandaging. (Demo image.)",
          category: "Training",
          date: "2024-02-10",
          alt: "Subunit A first-aid drill",
        },
        {
          id: "A-GAL-002",
          image: "../../assets/subUniteImage/",
          title: "Community Clean-Up",
          caption: "Community clean-up programme. (Demo image.)",
          category: "Community Service",
          date: "2024-05-18",
          alt: "Subunit A community clean-up",
        },
      ],
    },

    leadership: {
      seniorRoverMate: null,
      roverMates: [],
      assistantRoverMates: [],
      otherPositions: [],
    },

    achievements: {
      awards: [
        {
          id: "A-AW-001",
          title: "Community Response Award",
          year: 2023,
          organization: "Demo District Rover Council",
          description: "Fictional award for flood-relief efforts.",
          image: "",
        },
      ],
      recognitions: [
        {
          id: "A-RC-001",
          title: "Outstanding Teamwork",
          year: 2024,
          organization: "Demo University Rover Group",
          description:
            "Recognised for teamwork during a tree plantation drive.",
        },
      ],
      certificates: [
        {
          id: "A-CR-001",
          title: "Basic First Aid Certificate",
          year: 2024,
          organization: "Demo Red Cross Society",
          description: "Certificate for a first-aid training course.",
        },
      ],
    },

    activities: [
      {
        id: "A-AC-001",
        title: "First Aid Training Camp",
        category: "First Aid Training",
        date: "2024-02-10",
        location: "Demo Community Hall",
        description: "A hands-on first-aid training programme.",
        participantsCount: 0,
        status: "completed",
        coverImage: "",
        gallery: [],
      },
    ],

    facilities: [
      {
        id: "A-FC-001",
        name: "First Aid Store",
        description: "Shared storage for medical training equipment.",
      },
    ],

    contact: {
      email: "",
      phone: "",
      address: "",
      socialLinks: [],
    },

    metadata: {
      featured: true,
      createdAt,
      updatedAt,
    },
  },

  /* ------------------------------------------------------------
   * SUBUNIT B
   * ---------------------------------------------------------- */
  {
    id: "DPI-SU-B",
    code: "B",
    name: "Subunit B",
    shortName: "B",

    identity: {
      motto: "Grow Green, Live Clean",
      slogan: "Plant Today, Breathe Tomorrow",
      description:
        "Subunit B focuses on environmental awareness, tree plantation and sustainability. (Fictional demo content.)",
      shortDescription: "The environmental arm of DGPIRS Hub.",
      vision:
        "A greener campus and community through youth-led environmental action.",
      mission:
        "Run tree plantation drives, recycling campaigns and environmental education.",
      values: [
        "Sustainability",
        "Respect for Nature",
        "Innovation",
        "Responsibility",
      ],
    },

    history: {
      establishedDate: "2019-06-05",
      foundingStory:
        "Subunit B was created to mark World Environment Day and has organised annual plantation drives since. (Fictional demo content.)",
      shortHistory:
        "Founded in 2019, Subunit B leads the group's environmental initiatives.",
      detailedHistory:
        "Subunit B's founders wanted a dedicated environmental team. Starting with a single plantation drive, the subunit has expanded into recycling, awareness and sustainability programmes. (Fictional demo content – replace with authentic history.)",
      milestones: [
        {
          id: "B-MS-001",
          title: "Subunit Founded",
          date: "2019-06-05",
          description: "Established as a demo milestone.",
        },
        {
          id: "B-MS-002",
          title: "1000 Saplings Planted",
          date: "2022-08-15",
          description: "Reached a fictional milestone of 1,000 saplings.",
        },
      ],
    },

    media: {
      banner: {
        image:
          "../../assets/subUniteImage/subUniteHomeHeroBannar/HomeCoverB.jpg",
        alt: "Subunit B banner",
        caption: "Subunit B banner",
      },
      logo: "",
      gallery: [
        {
          id: "B-GAL-001",
          image: "../../assets/subUniteImage/",
          title: "Tree Plantation Drive",
          caption: "Annual tree plantation drive. (Demo image.)",
          category: "Tree Plantation",
          date: "2024-06-05",
          alt: "Subunit B tree plantation",
        },
      ],
    },

    leadership: {
      seniorRoverMate: null,
      roverMates: [],
      assistantRoverMates: [],
      otherPositions: [],
    },

    achievements: {
      awards: [
        {
          id: "B-AW-001",
          title: "Green Initiative Award",
          year: 2024,
          organization: "Demo Environment Council",
          description: "Fictional award for sustained plantation drives.",
          image: "",
        },
      ],
      recognitions: [
        {
          id: "B-RC-001",
          title: "Best Environmental Programme",
          year: 2023,
          organization: "Demo University Rover Group",
          description: "Recognised for the campus recycling campaign.",
        },
      ],
      certificates: [
        {
          id: "B-CR-001",
          title: "Environmental Awareness Certificate",
          year: 2024,
          organization: "Demo Green Society",
          description: "Certificate for an environmental awareness workshop.",
        },
      ],
    },

    activities: [
      {
        id: "B-AC-001",
        title: "Annual Tree Plantation",
        category: "Tree Plantation",
        date: "2024-06-05",
        location: "Demo Campus Field",
        description: "Annual plantation drive with 200 saplings.",
        participantsCount: 0,
        status: "completed",
        coverImage: "",
        gallery: [],
      },
    ],

    facilities: [
      {
        id: "B-FC-001",
        name: "Nursery Corner",
        description: "A small shared nursery for saplings.",
      },
    ],

    contact: {
      email: "",
      phone: "",
      address: "",
      socialLinks: [],
    },

    metadata: {
      featured: true,
      createdAt,
      updatedAt,
    },
  },

  /* ------------------------------------------------------------
   * SUBUNIT C
   * ---------------------------------------------------------- */
  {
    id: "DPI-SU-C",
    code: "C",
    name: "Subunit C",
    shortName: "C",

    identity: {
      motto: "Lead with Empathy",
      slogan: "Compassion in Action",
      description:
        "Subunit C focuses on social development, community welfare and inclusion. (Fictional demo content.)",
      shortDescription: "The community-welfare subunit.",
      vision: "A caring community where young Rovers lead social change.",
      mission: "Design and deliver welfare programmes for under-served groups.",
      values: ["Empathy", "Inclusion", "Service", "Respect"],
    },

    history: {
      establishedDate: "2020-01-20",
      foundingStory:
        "Subunit C was created during a winter clothing drive and has since led several welfare campaigns. (Fictional demo content.)",
      shortHistory:
        "Founded in 2020, Subunit C champions social welfare initiatives.",
      detailedHistory:
        "Subunit C emerged from an informal winter-clothing drive. Its early members formalised welfare efforts into structured programmes that continue today. (Fictional demo content – replace with authentic history.)",
      milestones: [
        {
          id: "C-MS-001",
          title: "Subunit Founded",
          date: "2020-01-20",
          description: "Established as a demo milestone.",
        },
        {
          id: "C-MS-002",
          title: "Winter Relief Drive",
          date: "2021-12-15",
          description: "First large-scale fictional relief campaign.",
        },
      ],
    },

    media: {
      banner: {
        image:
          "../../assets/subUniteImage/subUniteHomeHeroBannar/HomeCoverC.jpg",
        alt: "Subunit C banner",
        caption: "Subunit C banner",
      },
      logo: "",
      gallery: [
        {
          id: "C-GAL-001",
          image: "../../assets/subUniteImage/",
          title: "Winter Clothing Drive",
          caption: "Winter clothing distribution. (Demo image.)",
          category: "Social Development",
          date: "2024-12-10",
          alt: "Subunit C winter clothing drive",
        },
      ],
    },

    leadership: {
      seniorRoverMate: null,
      roverMates: [],
      assistantRoverMates: [],
      otherPositions: [],
    },

    achievements: {
      awards: [
        {
          id: "C-AW-001",
          title: "Community Care Award",
          year: 2024,
          organization: "Demo Social Welfare Board",
          description: "Fictional award for sustained welfare work.",
          image: "",
        },
      ],
      recognitions: [
        {
          id: "C-RC-001",
          title: "Leadership in Welfare",
          year: 2023,
          organization: "Demo Rover Council",
          description:
            "Recognised for organisational contributions to welfare.",
        },
      ],
      certificates: [
        {
          id: "C-CR-001",
          title: "Social Work Fundamentals",
          year: 2023,
          organization: "Demo Social Academy",
          description: "Certificate for a social-work training programme.",
        },
      ],
    },

    activities: [
      {
        id: "C-AC-001",
        title: "Winter Relief Campaign",
        category: "Social Development",
        date: "2024-12-10",
        location: "Demo City Area",
        description: "Distribution of winter clothing to 150 families.",
        participantsCount: 0,
        status: "completed",
        coverImage: "",
        gallery: [],
      },
    ],

    facilities: [
      {
        id: "C-FC-001",
        name: "Welfare Store",
        description: "Storage for donated goods.",
      },
    ],

    contact: {
      email: "",
      phone: "",
      address: "",
      socialLinks: [],
    },

    metadata: {
      featured: false,
      createdAt,
      updatedAt,
    },
  },

  /* ------------------------------------------------------------
   * SUBUNIT D
   * ---------------------------------------------------------- */
  {
    id: "DPI-SU-D",
    code: "D",
    name: "Subunit D",
    shortName: "D",

    identity: {
      motto: "Prepared for Anything",
      slogan: "Discipline in Crisis",
      description:
        "Subunit D specialises in disaster management, rescue drills and safety training. (Fictional demo content.)",
      shortDescription: "The disaster-management subunit.",
      vision: "A community that responds to disasters with skill and calm.",
      mission:
        "Run rescue drills, safety training and emergency preparedness campaigns.",
      values: ["Preparedness", "Discipline", "Courage", "Coordination"],
    },

    history: {
      establishedDate: "2020-09-18",
      foundingStory:
        "Subunit D was formed after a regional flood response effort to formalise rescue training. (Fictional demo content.)",
      shortHistory:
        "Founded in 2020, Subunit D leads disaster-preparedness activities.",
      detailedHistory:
        "Subunit D grew out of volunteers who participated in a fictional flood-relief effort. Its members specialise in rescue drills, evacuation planning and safety education. (Fictional demo content – replace with authentic history.)",
      milestones: [
        {
          id: "D-MS-001",
          title: "Subunit Founded",
          date: "2020-09-18",
          description: "Established as a demo milestone.",
        },
        {
          id: "D-MS-002",
          title: "First Mock Rescue Drill",
          date: "2022-04-12",
          description: "Conducted the first fictional mock rescue drill.",
        },
      ],
    },

    media: {
      banner: {
        image:
          "../../assets/subUniteImage/subUniteHomeHeroBannar/HomeCoverD.jpg",
        alt: "Subunit D banner",
        caption: "Subunit D banner",
      },
      logo: "",
      gallery: [
        {
          id: "D-GAL-001",
          image: "../../assets/subUniteImage/",
          title: "Mock Rescue Drill",
          caption: "Mock rescue exercise. (Demo image.)",
          category: "Disaster Management",
          date: "2024-03-22",
          alt: "Subunit D mock rescue drill",
        },
      ],
    },

    leadership: {
      seniorRoverMate: null,
      roverMates: [],
      assistantRoverMates: [],
      otherPositions: [],
    },

    achievements: {
      awards: [
        {
          id: "D-AW-001",
          title: "Emergency Response Award",
          year: 2023,
          organization: "Demo Civil Defence Office",
          description: "Fictional award for disaster-preparedness training.",
          image: "",
        },
      ],
      recognitions: [
        {
          id: "D-RC-001",
          title: "Excellence in Safety Training",
          year: 2024,
          organization: "Demo Safety Council",
          description: "Recognised for conducting mock rescue drills.",
        },
      ],
      certificates: [
        {
          id: "D-CR-001",
          title: "Disaster Management Certificate",
          year: 2024,
          organization: "Demo Disaster Academy",
          description: "Certificate for a disaster-management course.",
        },
      ],
    },

    activities: [
      {
        id: "D-AC-001",
        title: "Mock Rescue Drill",
        category: "Disaster Management",
        date: "2024-03-22",
        location: "Demo Training Ground",
        description: "A mock rescue and evacuation drill.",
        participantsCount: 0,
        status: "completed",
        coverImage: "",
        gallery: [],
      },
    ],

    facilities: [
      {
        id: "D-FC-001",
        name: "Rescue Equipment Room",
        description: "Storage for shared rescue and safety equipment.",
      },
    ],

    contact: {
      email: "",
      phone: "",
      address: "",
      socialLinks: [],
    },

    metadata: {
      featured: true,
      createdAt,
      updatedAt,
    },
  },

  /* ------------------------------------------------------------
   * SUBUNIT E
   * ---------------------------------------------------------- */
  {
    id: "DPI-SU-E",
    code: "E",
    name: "Subunit E",
    shortName: "E",

    identity: {
      motto: "Knowledge is Service",
      slogan: "Train Hard, Teach Well",
      description:
        "Subunit E focuses on leadership training, rover camps and youth development. (Fictional demo content.)",
      shortDescription: "The leadership-development subunit.",
      vision: "Confident young leaders who serve through knowledge.",
      mission:
        "Deliver leadership training, camps and peer-mentoring programmes.",
      values: ["Learning", "Leadership", "Mentorship", "Growth"],
    },

    history: {
      establishedDate: "2021-02-28",
      foundingStory:
        "Subunit E was created to formalise leadership training after a successful rover camp. (Fictional demo content.)",
      shortHistory:
        "Founded in 2021, Subunit E leads leadership and camp programmes.",
      detailedHistory:
        "Subunit E grew from a single leadership camp into a structured training subunit. It now designs camps, mentoring programmes and peer-learning sessions. (Fictional demo content – replace with authentic history.)",
      milestones: [
        {
          id: "E-MS-001",
          title: "Subunit Founded",
          date: "2021-02-28",
          description: "Established as a demo milestone.",
        },
        {
          id: "E-MS-002",
          title: "First Leadership Camp",
          date: "2022-01-15",
          description: "Conducted the first fictional leadership camp.",
        },
      ],
    },

    media: {
      banner: {
        image:
          "../../assets/subUniteImage/subUniteHomeHeroBannar/HomeCoverE.jpg",
        alt: "Subunit E banner",
        caption: "Subunit E banner",
      },
      logo: "",
      gallery: [
        {
          id: "E-GAL-001",
          image: "../../assets/subUniteImage/",
          title: "Leadership Camp",
          caption: "Leadership camp activities. (Demo image.)",
          category: "Leadership Training",
          date: "2024-01-15",
          alt: "Subunit E leadership camp",
        },
      ],
    },

    leadership: {
      seniorRoverMate: null,
      roverMates: [],
      assistantRoverMates: [],
      otherPositions: [],
    },

    achievements: {
      awards: [
        {
          id: "E-AW-001",
          title: "Best Training Programme",
          year: 2024,
          organization: "Demo Rover Council",
          description: "Fictional award for leadership training.",
          image: "",
        },
      ],
      recognitions: [
        {
          id: "E-RC-001",
          title: "Excellence in Mentorship",
          year: 2023,
          organization: "Demo Youth Board",
          description: "Recognised for peer-mentoring contributions.",
        },
      ],
      certificates: [
        {
          id: "E-CR-001",
          title: "Leadership Foundations",
          year: 2023,
          organization: "Demo Leadership Academy",
          description: "Certificate for a leadership foundations course.",
        },
      ],
    },

    activities: [
      {
        id: "E-AC-001",
        title: "Annual Leadership Camp",
        category: "Leadership Training",
        date: "2024-01-15",
        location: "Demo Camp Site",
        description: "Three-day leadership camp for new Rovers.",
        participantsCount: 0,
        status: "completed",
        coverImage: "",
        gallery: [],
      },
    ],

    facilities: [
      {
        id: "E-FC-001",
        name: "Training Room",
        description: "Shared room for leadership workshops.",
      },
    ],

    contact: {
      email: "",
      phone: "",
      address: "",
      socialLinks: [],
    },

    metadata: {
      featured: false,
      createdAt,
      updatedAt,
    },
  },

  /* ------------------------------------------------------------
   * SUBUNIT F
   * ---------------------------------------------------------- */
  {
    id: "DPI-SU-F",
    code: "F",
    name: "Subunit F",
    shortName: "F",

    identity: {
      motto: "United We Serve",
      slogan: "Many Hands, One Purpose",
      description:
        "Subunit F coordinates national programmes and large-scale joint service projects. (Fictional demo content.)",
      shortDescription: "The national-programmes subunit.",
      vision: "A connected rover network that serves at national scale.",
      mission: "Coordinate national programmes and joint service initiatives.",
      values: ["Unity", "Coordination", "Service", "Patriotism"],
    },

    history: {
      establishedDate: "2021-10-10",
      foundingStory:
        "Subunit F was formed to coordinate national-level rover programmes and joint activities. (Fictional demo content.)",
      shortHistory:
        "Founded in 2021, Subunit F coordinates national programmes.",
      detailedHistory:
        "Subunit F started as a coordination team for a national rover event and later became a full subunit handling national programmes and partnerships. (Fictional demo content – replace with authentic history.)",
      milestones: [
        {
          id: "F-MS-001",
          title: "Subunit Founded",
          date: "2021-10-10",
          description: "Established as a demo milestone.",
        },
        {
          id: "F-MS-002",
          title: "First National Programme",
          date: "2022-12-01",
          description: "Coordinated the first fictional national programme.",
        },
      ],
    },

    media: {
      banner: {
        image:
          "../../assets/subUniteImage/subUniteHomeHeroBannar/HomeCoverF.jpg",
        alt: "Subunit F banner",
        caption: "Subunit F banner",
      },
      logo: "",
      gallery: [
        {
          id: "F-GAL-001",
          image: "../../assets/subUniteImage/",
          title: "National Programme",
          caption: "National programme coordination. (Demo image.)",
          category: "National Programs",
          date: "2024-11-20",
          alt: "Subunit F national programme",
        },
      ],
    },

    leadership: {
      seniorRoverMate: null,
      roverMates: [],
      assistantRoverMates: [],
      otherPositions: [],
    },

    achievements: {
      awards: [
        {
          id: "F-AW-001",
          title: "National Coordination Award",
          year: 2024,
          organization: "Demo National Rover Board",
          description: "Fictional award for national programme coordination.",
          image: "",
        },
      ],
      recognitions: [
        {
          id: "F-RC-001",
          title: "Outstanding Organisation",
          year: 2023,
          organization: "Demo National Council",
          description: "Recognised for organisational contributions.",
        },
      ],
      certificates: [
        {
          id: "F-CR-001",
          title: "Programme Management Certificate",
          year: 2023,
          organization: "Demo Management Institute",
          description: "Certificate for a programme-management course.",
        },
      ],
    },

    activities: [
      {
        id: "F-AC-001",
        title: "National Rover Meet",
        category: "National Programs",
        date: "2024-11-20",
        location: "Demo National Grounds",
        description: "Coordination of a national rover gathering.",
        participantsCount: 0,
        status: "completed",
        coverImage: "",
        gallery: [],
      },
    ],

    facilities: [
      {
        id: "F-FC-001",
        name: "Coordination Office",
        description: "Shared workspace for national programme planning.",
      },
    ],

    contact: {
      email: "",
      phone: "",
      address: "",
      socialLinks: [],
    },

    metadata: {
      featured: true,
      createdAt,
      updatedAt,
    },
  },
];

/* ============================================================
 * ENRICHED SUBUNIT DATA
 * ============================================================ */

// The original records above remain the source of truth.
// This layer adds directory-friendly fields and live member statistics
// without removing or renaming any existing properties.

const SUBUNIT_THEMES = {
  A: { primary: "#176B50", secondary: "#D4AF5A", accent: "#E8F3EC" },
  B: { primary: "#245B78", secondary: "#D9B45B", accent: "#EAF2F7" },
  C: { primary: "#8A5A32", secondary: "#D8B66A", accent: "#F6EFE6" },
  D: { primary: "#67518B", secondary: "#D7B66B", accent: "#F0ECF6" },
  E: { primary: "#4F7545", secondary: "#D6B45F", accent: "#EEF4E9" },
  F: { primary: "#9A663A", secondary: "#D9B968", accent: "#F7F0E7" },
};

function getMembersForSubunit(code, membersData = members) {
  const normalized = String(code || "")
    .toUpperCase()
    .replace("DPI-SU-", "")
    .trim();

  return safeArray(membersData).filter((member) => {
    const memberCode = member?.roverInfo?.subunit;
    return (
      String(memberCode || "")
        .toUpperCase()
        .trim() === normalized
    );
  });
}

export const subunits = subunitRecords.map((subunit) => {
  const subunitMembers = getMembersForSubunit(subunit.code);
  const statistics = getSubunitStats(subunit.code, members, subunit.activities);

  return {
    ...subunit,

    // Convenient identity fields for cards and hero sections.
    tagline: subunit.identity?.slogan || subunit.identity?.motto || "",
    motto: subunit.identity?.motto || "",
    description:
      subunit.identity?.shortDescription || subunit.identity?.description || "",
    about: subunit.identity?.description || "",
    focusAreas: safeArray(subunit.identity?.values),
    theme: SUBUNIT_THEMES[subunit.code] || null,

    // Keep the original media structure and provide simple aliases.
    images: {
      banner: subunit.media?.banner?.image || null,
      logo: subunit.media?.logo || null,
      gallery: safeArray(subunit.media?.gallery),
    },
    gallery: safeArray(subunit.media?.gallery),

    // Members and counts are always derived from memberData.js.
    members: subunitMembers,
    memberIds: subunitMembers.map((member) => member.id).filter(Boolean),
    memberCount: subunitMembers.length,
    statistics,

    // Dedicated notice collection for the individual subunit page.
    // It starts empty rather than inventing official announcements.
    notices: safeArray(subunit.notices),

    // Useful status flags for UI labels and future admin workflows.
    isDemo: true,
    historyStatus: "demo-content-needs-verification",
  };
});

// Overall directory statistics.
export function getSubunitOverviewStats() {
  return {
    totalSubunits: subunits.length,
    totalMembers: subunits.reduce(
      (total, subunit) => total + subunit.memberCount,
      0,
    ),
    totalActiveMembers: subunits.reduce(
      (total, subunit) => total + subunit.statistics.activeMembers,
      0,
    ),
    totalActivities: subunits.reduce(
      (total, subunit) => total + subunit.statistics.totalActivities,
      0,
    ),
    totalCompletedPrograms: subunits.reduce(
      (total, subunit) => total + subunit.statistics.completedPrograms,
      0,
    ),
    totalAwards: subunits.reduce(
      (total, subunit) => total + subunit.statistics.totalAwards,
      0,
    ),
    totalBadges: subunits.reduce(
      (total, subunit) => total + subunit.statistics.totalBadges,
      0,
    ),
    totalCertificates: subunits.reduce(
      (total, subunit) => total + subunit.statistics.totalCertificates,
      0,
    ),
  };
}

// Get the members belonging to one subunit.
export function getSubunitMembers(code) {
  const subunit = getSubunitByCode(code);
  return subunit ? subunit.members : [];
}

// Return all six subunits (useful for consistent imports).
export function getAllSubunits() {
  return subunits;
}

/* ============================================================
 * CONVENIENCE EXPORTS
 * ============================================================ */

export function getSubunitByCode(code) {
  if (!code) return null;
  const normalized = String(code).toUpperCase().replace("DPI-SU-", "").trim();
  return subunits.find((s) => s.code === normalized) || null;
}

export function getFeaturedSubunits() {
  return subunits.filter((s) => s.metadata?.featured === true);
}
