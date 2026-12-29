import { renderHeader } from "../component/header.js";
import { renderFooter } from "../component/footer.js";
import { members } from "../../data/memberData.js";
import { subunits } from "../../data/subUniteData.js";

renderHeader("#mainHeader", "off");
renderFooter();

/* ==========================================================================
   STATIC EDUCATIONAL DATA (NO INVENTED DPI HISTORICAL FACTS)
   ========================================================================== */

const MYTH_VS_FACT = [
  {
    myth: "Scouting is only about camping and tying knots.",
    fact: "Outdoor skills are tools for teaching teamwork, decision-making, first aid, civic leadership and resilience.",
  },
  {
    myth: "Scouting is strictly a rigid, military-style drill.",
    fact: "Scouting is a youth-led educational movement built on friendship, shared governance and learning by doing.",
  },
  {
    myth: "Once you finish school, Scouting ends.",
    fact: "Rover Scouting specifically empowers young adults (17–25) in technical institutes and universities to lead and serve.",
  },
  {
    myth: "Joining requires prior outdoor experience.",
    fact: "Every Rover starts as a Sohochar and learns step by step alongside mentors and subunit peers.",
  },
];

const SCOUT_METHOD_ELEMENTS = [
  {
    title: "Scout Promise & Law",
    desc: "A personal ethical compass chosen freely to guide daily conduct and service.",
  },
  {
    title: "Learning by Doing",
    desc: "Practical workshops, drills and field responsibilities instead of passive lectures.",
  },
  {
    title: "Team System",
    desc: "Small peer subunits where every member shares roles, decisions and accountability.",
  },
  {
    title: "Symbolic Framework",
    desc: "Traditions, uniform, scarves and badges that express unity and purposeful identity.",
  },
  {
    title: "Personal Progression",
    desc: "Clear milestones encouraging individuals to grow at their own pace.",
  },
  {
    title: "Nature & Outdoors",
    desc: "Using camps, hikes and environmental stewardship as classrooms for life.",
  },
  {
    title: "Adult Support",
    desc: "Guidance from experienced Scout leaders and institutional advisors.",
  },
  {
    title: "Community Involvement",
    desc: "Direct participation in campus and civic projects that solve real local needs.",
  },
];

const DEVELOPMENT_AREAS = [
  {
    glyph: "P",
    title: "Physical",
    desc: "Fitness, stamina, outdoor camp readiness and healthy habits.",
  },
  {
    glyph: "I",
    title: "Intellectual",
    desc: "Problem-solving, planning, technical navigation and creative thinking.",
  },
  {
    glyph: "E",
    title: "Emotional",
    desc: "Composure under pressure, empathy, self-awareness and resilience.",
  },
  {
    glyph: "S",
    title: "Social",
    desc: "Teamwork across departments, communication and inclusive respect.",
  },
  {
    glyph: "C",
    title: "Character",
    desc: "Integrity, reliability, civic duty and lifelong commitment to service.",
  },
];

const ROVER_JOURNEY_STAGES = [
  {
    step: "Stage 01",
    title: "Sohochar (Aspirant)",
    summary:
      "Orientation into Scout ideals, basic knot craft, group traditions and subunit teamwork.",
  },
  {
    step: "Stage 02",
    title: "Invested Rover Member",
    summary:
      "Taking the Scout Promise, earning proficiency badges and joining community & campus service.",
  },
  {
    step: "Stage 03",
    title: "ARM & Rover Mate",
    summary:
      "Mentoring junior Rovers, leading subunit patrols, organizing camps and tracking logs.",
  },
  {
    step: "Stage 04",
    title: "Senior Rover Mate",
    summary:
      "Coordinating group-wide strategy, representing DPI at regional moots and guiding successors.",
  },
];

const PROGRAMME_ACTIVITIES = [
  {
    title: "Overnight Camps & Expeditions",
    desc: "Multi-day residential camps focused on tent craft, camp cooking, night navigation and self-reliance.",
    featured: true,
  },
  {
    title: "First Aid & Disaster Drill",
    desc: "Certified CPR, trauma response, fire safety and emergency evacuation training.",
  },
  {
    title: "Community Outreach",
    desc: "Blood group drives, flood relief collections and public hygiene campaigns.",
  },
  {
    title: "Campus Stewardship",
    desc: "Tree plantation, clean campus drives and admission help-desk volunteer service.",
  },
  {
    title: "Leadership & Moot Forums",
    desc: "Workshops, regional Rover Moots and peer-mentorship councils across polytechnics.",
    featured: true,
  },
];

const ROVER_RESPONSIBILITIES = [
  "Uphold the Scout Promise and Law in academic, digital and community spaces.",
  "Participate regularly in weekly crew assemblies and subunit reviews.",
  "Support fellow students and institutional events with reliability and courtesy.",
  "Maintain accurate personal service logs and pursue continuous skill badges.",
  "Protect the environment and promote safety during workshops and outdoor camps.",
  "Mentor newly enrolled Sohochar members to ensure group continuity.",
];

const SCOUT_LAW_ITEMS = [
  "A Scout's honour is to be trusted.",
  "A Scout is loyal to country, family, leaders and peers.",
  "A Scout's duty is to be useful and help others.",
  "A Scout is a friend to all and a sibling to every other Scout.",
  "A Scout is courteous and respectful in word and action.",
  "A Scout is a friend to animals and protector of nature.",
  "A Scout is disciplined and obeys lawful guidance willingly.",
  "A Scout smiles and whistles under all difficulties.",
  "A Scout is thrifty, caring for resources and equipment.",
  "A Scout is clean in thought, word and deed.",
];

const SCOUT_PRINCIPLES = [
  {
    title: "Duty to Higher Values",
    desc: "Adherence to spiritual and ethical principles, gratitude and respect for diverse beliefs.",
  },
  {
    title: "Duty to Others",
    desc: "Loyalty to one's country, service to society and active participation in community well-being.",
  },
  {
    title: "Duty to Self",
    desc: "Personal responsibility for lifelong learning, health, discipline and character development.",
  },
];

const ORG_TREE_DETAILS = {
  council: {
    title: "DPI Group Council & Institutional Advisors",
    desc: "Provides institutional oversight, administrative authorization and mentorship aligned with Bangladesh Scouts.",
  },
  srm: {
    title: "Senior Rover Mates (SRMs)",
    desc: "Coordinate group-wide operations, training calendars, inter-polytechnic liaison and subunit alignment.",
  },
  rm: {
    title: "Rover Mates & Assistant Rover Mates",
    desc: "Lead Subunits A–F directly, manage weekly attendance, mentor Sohochar recruits and supervise field duties.",
  },
  members: {
    title: "Invested Rover Members & Sohochar",
    desc: "Form the active heartbeat of every subunit—executing community service, camps, training and campus duties.",
  },
};

/* ==========================================================================
   INITIALIZATION
   ========================================================================== */

init();

function init() {
  document.documentElement.classList.add("js-about-ready");

  populateDynamicCountsAndSubunits();
  populateEducationalSections();
  populateHistoryArchiveSlots();
  populateOrganizationAndImpact();

  setupSectionNavAndProgress();
  setupHistoryChapterNav();
  setupRevealAnimations();
  setupLightbox();
  setupBackToTop();
}

/* ==========================================================================
   HELPERS
   ========================================================================== */

function el(tag, className = "", text = "") {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function getNormalizedSubunits() {
  const codes = ["A", "B", "C", "D", "E", "F"];

  if (Array.isArray(subunits) && subunits.length > 0) {
    return subunits.map((sub, idx) => {
      const code =
        sub.code ||
        sub.subunit ||
        (typeof sub.id === "string" && sub.id.length === 1
          ? sub.id
          : codes[idx]) ||
        String(idx + 1);
      const count = members.filter((m) => m.roverInfo?.subunit === code).length;

      return {
        code,
        name: sub.name || sub.title || `Subunit ${code}`,
        description:
          sub.motto ||
          sub.description ||
          sub.focus ||
          `Active Rover patrol unit collaborating across engineering departments.`,
        memberCount: count,
      };
    });
  }

  return codes.map((code) => ({
    code,
    name: `Subunit ${code}`,
    description: `Active Rover patrol unit collaborating across engineering departments.`,
    memberCount: members.filter((m) => m.roverInfo?.subunit === code).length,
  }));
}

/* ==========================================================================
   HERO STATS & SUBUNITS
   ========================================================================== */

function populateDynamicCountsAndSubunits() {
  const subunitList = getNormalizedSubunits();

  const totalMembers = members.length;
  const totalSubunits = subunitList.length;
  const totalActivities = members.reduce(
    (sum, m) => sum + (m.participation?.totalActivities || 0),
    0,
  );
  const totalAchievements = members.reduce((sum, m) => {
    const a = m.achievements || {};
    return (
      sum +
      (a.awards?.length || 0) +
      (a.badges?.length || 0) +
      (a.certificates?.length || 0)
    );
  }, 0);

  const statTargets = [
    { id: "aboutMemberCount", value: totalMembers },
    { id: "aboutSubunitCount", value: totalSubunits },
    { id: "aboutActivityCount", value: totalActivities },
    { id: "aboutAchievementCount", value: totalAchievements },
  ];

  statTargets.forEach(({ id, value }) => {
    const node = document.getElementById(id);
    if (node) node.dataset.target = String(value);
  });

  setupAnimatedCounters();

  const subunitGrid = document.getElementById("aboutSubunitGrid");
  if (subunitGrid) {
    subunitGrid.replaceChildren(
      ...subunitList.map((sub) => buildSubunitCard(sub)),
    );
  }
}

function buildSubunitCard(sub) {
  const card = el("article", "aboutSubunitCard");
  const top = el("div", "subunitCardTop");
  top.append(
    el("span", "subunitLetterBadge", sub.code),
    el("span", "subunitCountPill", `${sub.memberCount} Members`),
  );

  card.append(top, el("h3", "", sub.name), el("p", "", sub.description));
  return card;
}

function setupAnimatedCounters() {
  const counters = document.querySelectorAll(".statNumber[data-target]");
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  if (reducedMotion || !("IntersectionObserver" in window)) {
    counters.forEach((node) => {
      node.textContent = node.dataset.target || "0";
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const node = entry.target;
        if (node.dataset.animated === "true") return;
        node.dataset.animated = "true";

        const target = Number(node.dataset.target) || 0;
        const duration = 900;
        const start = performance.now();

        function tick(now) {
          const progress = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          node.textContent = String(Math.round(target * eased));
          if (progress < 1) {
            requestAnimationFrame(tick);
          } else {
            node.textContent = String(target);
          }
        }

        requestAnimationFrame(tick);
        observer.unobserve(node);
      });
    },
    { threshold: 0.35 },
  );

  counters.forEach((node) => observer.observe(node));
}

/* ==========================================================================
   UNDERSTANDING SCOUTING, ROVER PROGRAMME, VALUES & SECTIONS
   ========================================================================== */

function populateEducationalSections() {
  const mythGrid = document.getElementById("scoutingMythGrid");
  if (mythGrid) {
    mythGrid.replaceChildren(
      ...MYTH_VS_FACT.map((item) => {
        const row = el("article", "mythFactRow");
        const myth = el("div", "mythHalf");
        myth.append(el("span", "mythBadge", "Myth"), el("p", "", item.myth));
        const fact = el("div", "factHalf");
        fact.append(el("span", "factBadge", "Reality"), el("p", "", item.fact));
        row.append(myth, fact);
        return row;
      }),
    );
  }

  const methodGrid = document.getElementById("scoutMethodGrid");
  if (methodGrid) {
    methodGrid.replaceChildren(
      ...SCOUT_METHOD_ELEMENTS.map((item, idx) => {
        const card = el("article", "methodPillar");
        card.append(
          el("span", "methodIndex", String(idx + 1).padStart(2, "0")),
          el("h4", "", item.title),
          el("p", "", item.desc),
        );
        return card;
      }),
    );
  }

  const devGrid = document.getElementById("scoutingDevelopmentGrid");
  if (devGrid) {
    devGrid.replaceChildren(
      ...DEVELOPMENT_AREAS.map((area) => {
        const card = el("article", "developmentAreaCard");
        card.append(
          el("span", "developmentGlyph", area.glyph),
          el("h4", "", area.title),
          el("p", "", area.desc),
        );
        return card;
      }),
    );
  }

  const journeyEl = document.getElementById("roverJourneyTimeline");
  if (journeyEl) {
    const cards = ROVER_JOURNEY_STAGES.map((stage, idx) => {
      const btn = el("button", `journeyStageCard${idx === 0 ? " active" : ""}`);
      btn.type = "button";
      btn.setAttribute("aria-pressed", String(idx === 0));
      btn.append(
        el("span", "journeyStageStep", stage.step),
        el("h4", "", stage.title),
        el("p", "", stage.summary),
      );
      btn.addEventListener("click", () => {
        cards.forEach((other) => {
          other.classList.remove("active");
          other.setAttribute("aria-pressed", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-pressed", "true");
      });
      return btn;
    });
    journeyEl.replaceChildren(...cards);
  }

  const progGrid = document.getElementById("roverProgrammeGrid");
  if (progGrid) {
    progGrid.replaceChildren(
      ...PROGRAMME_ACTIVITIES.map((act) => {
        const card = el(
          "article",
          `programmeActivityCard${act.featured ? " featuredProgramme" : ""}`,
        );
        card.append(el("h4", "", act.title), el("p", "", act.desc));
        return card;
      }),
    );
  }

  const respBox = document.getElementById("roverResponsibilitiesContent");
  if (respBox) {
    const grid = el("div", "responsibilitiesGrid");
    ROVER_RESPONSIBILITIES.forEach((text, i) => {
      const item = el("div", "responsibilityItem");
      item.append(
        el("span", "responsibilityMarker", String(i + 1)),
        el("p", "", text),
      );
      grid.appendChild(item);
    });
    respBox.replaceChildren(grid);
  }

  const promiseText = document.getElementById("scoutPromiseText");
  if (promiseText) {
    promiseText.replaceChildren(
      el(
        "blockquote",
        "promiseQuote",
        '"On my honour, I promise that I will do my best to do my duty to God and my country, to help other people at all times, and to obey the Scout Law."',
      ),
    );
  }

  const promiseExp = document.getElementById("scoutPromiseExplanation");
  if (promiseExp) {
    promiseExp.replaceChildren(
      el(
        "p",
        "",
        "In Bangladesh Scouts, the Promise reflects voluntary personal commitment—anchoring integrity, civic loyalty, selfless service and ethical discipline in daily life.",
      ),
    );
  }

  const lawGrid = document.getElementById("scoutLawGrid");
  if (lawGrid) {
    lawGrid.replaceChildren(
      ...SCOUT_LAW_ITEMS.map((line, i) => {
        const item = el("div", "scoutLawItem");
        item.append(
          el("span", "scoutLawNumber", String(i + 1).padStart(2, "0")),
          el("p", "", line),
        );
        return item;
      }),
    );
  }

  const principlesGrid = document.getElementById("scoutPrinciplesGrid");
  if (principlesGrid) {
    principlesGrid.replaceChildren(
      ...SCOUT_PRINCIPLES.map((p) => {
        const card = el("article", "principleCard");
        card.append(el("h4", "", p.title), el("p", "", p.desc));
        return card;
      }),
    );
  }

  const examplesBox = document.getElementById("scoutValuesExamples");
  if (examplesBox) {
    const grid = el("div", "valuesExamplesGrid");
    [
      {
        title: "In the Classroom & Lab",
        desc: "Practicing workshop safety, honest teamwork and peer support during technical projects.",
      },
      {
        title: "On Campus",
        desc: "Welcoming new students, keeping shared spaces clean and stepping up during emergencies.",
      },
      {
        title: "In Society",
        desc: "Volunteering for relief collection, environmental care and civic awareness beyond graduation.",
      },
    ].forEach((ex) => {
      const card = el("article", "valueExampleItem");
      card.append(el("strong", "", ex.title), el("p", "", ex.desc));
      grid.appendChild(card);
    });
    examplesBox.replaceChildren(grid);
  }

  const stageBullets = {
    cubScoutSectionDetails: [
      "Focus: Curiosity, nature discovery & good habits",
      "Unit: Cub Pack & Sixes",
      "Motto: Do Your Best",
    ],
    scoutSectionDetails: [
      "Focus: Camp craft, pioneering & teamwork",
      "Unit: Scout Troop & Patrols",
      "Motto: Be Prepared",
    ],
    roverScoutSectionDetails: [
      "Focus: Leadership, vocational maturity & service",
      "Unit: Rover Crew & Subunits",
      "Motto: Service",
    ],
  };

  Object.entries(stageBullets).forEach(([id, items]) => {
    const target = document.getElementById(id);
    if (!target) return;
    const ul = el("ul", "stageDetailsList");
    items.forEach((txt) => ul.appendChild(el("li", "", txt)));
    target.replaceChildren(ul);
  });

  const comparison = document.getElementById("scoutSectionComparison");
  if (comparison) {
    const grid = el("div", "comparisonGrid");
    [
      {
        name: "Cub Scouts",
        rows: [
          ["Age Group", "6 to 10+ years"],
          ["Core Method", "Learning through play & stories"],
          ["Motto", "Do Your Best"],
        ],
      },
      {
        name: "Scouts",
        rows: [
          ["Age Group", "11 to 16 years"],
          ["Core Method", "Patrol challenges & outdoor skills"],
          ["Motto", "Be Prepared"],
        ],
      },
      {
        name: "Rover Scouts",
        rows: [
          ["Age Group", "17 to 25 years"],
          ["Core Method", "Self-governed projects & community service"],
          ["Motto", "Service"],
        ],
      },
    ].forEach((col) => {
      const box = el("div", "comparisonColumn");
      box.appendChild(el("h4", "", col.name));
      const dl = el("dl");
      col.rows.forEach(([k, v]) => {
        dl.append(el("dt", "", k), el("dd", "", v));
      });
      box.appendChild(dl);
      grid.appendChild(box);
    });
    comparison.replaceChildren(grid);
  }
}

/* ==========================================================================
   HISTORY DIAGRAMS & ARCHIVES
   ========================================================================== */

function populateHistoryArchiveSlots() {
  const worldOrg = document.getElementById("worldScoutingOrganization");
  if (worldOrg) {
    [
      ["Global", "WOSM", "World Organization of the Scout Movement"],
      ["Regional", "Asia-Pacific Region", "Regional coordination & Moots"],
      ["National", "Member Organizations", "170+ National Scout Bodies"],
      ["Local", "Scout Groups", "Campus & community units worldwide"],
    ].forEach(([step, title, desc]) => {
      const card = el("div", "orgTierCard");
      card.append(
        el("span", "orgTierStep", step),
        el("strong", "", title),
        el("span", "", desc),
      );
      worldOrg.appendChild(card);
    });
  }

  const bdOrg = document.getElementById("bangladeshScoutOrganization");
  if (bdOrg) {
    [
      ["National", "Bangladesh Scouts", "National Council & NHQ"],
      ["Region", "Rover Region", "Technical, university & college units"],
      [
        "District",
        "Dhaka District Rover",
        "Regional camps & training oversight",
      ],
      ["Group", "DPI Rover Scout Group", "Subunits A–F at Dhaka Polytechnic"],
    ].forEach(([step, title, desc]) => {
      const card = el("div", "orgTierCard");
      card.append(
        el("span", "orgTierStep", step),
        el("strong", "", title),
        el("span", "", desc),
      );
      bdOrg.appendChild(card);
    });
  }

  populateArchiveGallery("worldScoutGallery", [
    { caption: "1907 — Brownsea Island Experimental Camp Archive" },
    { caption: "1908 — Publication of Scouting for Boys" },
    { caption: "1920 — First World Scout Jamboree, Olympia, London" },
  ]);

  populateArchiveGallery("bangladeshScoutGallery", [
    { caption: "1948 — East Bengal Scout Association Origins" },
    { caption: "1972 — Formation of Bangladesh Scouts" },
    { caption: "1974 — International WOSM Recognition" },
  ]);

  const founders = document.getElementById("dpiHistoryFounders");
  if (founders) {
    founders.replaceChildren(
      el(
        "div",
        "archivePendingNote",
        "Verified records of DPI Rover Scout Group founders and early leaders are being compiled into the digital archive.",
      ),
    );
  }

  const dpiTimeline = document.getElementById("dpiRoverTimeline");
  if (dpiTimeline) {
    dpiTimeline.replaceChildren(
      el(
        "div",
        "archivePendingNote",
        "Verified chronological milestones of Dhaka Polytechnic Institute Rover Scout Group will appear here once archival verification is finalized.",
      ),
    );
  }

  const dpiSubunits = document.getElementById("dpiHistorySubunits");
  if (dpiSubunits) {
    dpiSubunits.replaceChildren(
      ...getNormalizedSubunits().map((sub) => buildSubunitCard(sub)),
    );
  }

  const dpiEvents = document.getElementById("dpiHistoryEvents");
  if (dpiEvents) {
    dpiEvents.replaceChildren(
      el(
        "div",
        "archivePendingNote",
        "Verified historical group camps, national jamborees and service records will be archived here.",
      ),
    );
  }

  const dpiAch = document.getElementById("dpiHistoryAchievements");
  if (dpiAch) {
    const featuredAwards = members
      .flatMap((m) =>
        (m.achievements?.awards || []).map((aw) => ({
          ...aw,
          memberName: m.personalInfo?.fullName,
        })),
      )
      .slice(0, 4);

    if (featuredAwards.length) {
      dpiAch.replaceChildren(
        ...featuredAwards.map((aw) => {
          const card = el("div", "orgTierCard");
          card.append(
            el("span", "orgTierStep", String(aw.year || "Award")),
            el("strong", "", aw.title),
            el("span", "", `${aw.organization || ""} • ${aw.memberName || ""}`),
          );
          return card;
        }),
      );
    }
  }

  populateArchiveGallery("dpiHistoryGallery", [
    { caption: "DPI Rover Den & Group Records Archive" },
    { caption: "Campus Ceremonies & Guard of Honor" },
    { caption: "Community Service & Camp Memories" },
  ]);
}

function populateArchiveGallery(containerId, items) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.replaceChildren(
    ...items.map((item) => {
      const fig = el("figure", "archiveGalleryCard");
      fig.tabIndex = 0;
      fig.dataset.caption = item.caption;
      if (item.src) fig.dataset.src = item.src;

      const thumb = el("div", "archiveGalleryThumb");
      if (item.src) {
        const img = document.createElement("img");
        img.src = item.src;
        img.alt = item.caption;
        img.loading = "lazy";
        thumb.appendChild(img);
      } else {
        thumb.appendChild(el("span", "", "Archival Photograph Slot"));
      }

      fig.append(thumb, el("figcaption", "", item.caption));
      return fig;
    }),
  );
}

/* ==========================================================================
   DPI ORGANIZATION, MISSION & IMPACT
   ========================================================================== */

function populateOrganizationAndImpact() {
  const diagram = document.getElementById("dpiGroupStructureDiagram");
  if (diagram) {
    const wrap = el("div", "orgTreeWrap");

    const nodes = [
      {
        key: "council",
        title: "Group Council & Advisors",
        sub: "Institutional Oversight",
      },
      { key: "srm", title: "Senior Rover Mates", sub: "Group Coordination" },
      { key: "rm", title: "RMs & ARMs", sub: "Subunits A–F Leadership" },
      {
        key: "members",
        title: "Rover Members & Sohochar",
        sub: "Active Patrols",
      },
    ];

    const detailPanel = el("div", "orgNodeDetailPanel");
    detailPanel.append(
      el("strong", "", ORG_TREE_DETAILS.council.title),
      el("p", "", ORG_TREE_DETAILS.council.desc),
    );

    const buttons = [];
    nodes.forEach((n, idx) => {
      const tier = el("div", "orgTreeTier");
      const btn = el("button", `orgNodeBtn${idx === 0 ? " active" : ""}`);
      btn.type = "button";
      btn.append(el("strong", "", n.title), el("span", "", n.sub));
      btn.addEventListener("click", () => {
        buttons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const info = ORG_TREE_DETAILS[n.key];
        detailPanel.replaceChildren(
          el("strong", "", info.title),
          el("p", "", info.desc),
        );
      });
      buttons.push(btn);
      tier.appendChild(btn);
      wrap.appendChild(tier);

      if (idx < nodes.length - 1) {
        wrap.appendChild(el("div", "orgConnectorLine"));
      }
    });

    wrap.appendChild(detailPanel);
    diagram.replaceChildren(wrap);
  }

  const leadershipGrid = document.getElementById("dpiGroupLeadershipGrid");
  if (leadershipGrid) {
    const leaders = members
      .filter((m) => m.roverInfo?.rank === "SRM")
      .slice(0, 6);

    leadershipGrid.replaceChildren(
      ...leaders.map((leader) => {
        const card = el("a", "leaderProfileCard");
        card.href = `../publicProfile.html?id=${encodeURIComponent(leader.id)}`;
        card.append(
          el(
            "span",
            "leaderRankTag",
            `${leader.roverInfo?.rank || "SRM"} • Subunit ${leader.roverInfo?.subunit || ""}`,
          ),
          el("h4", "", leader.personalInfo?.fullName || leader.id),
          el(
            "p",
            "",
            `${leader.roverInfo?.position || "Rover Leader"} — ${leader.academicInfo?.department || ""}`,
          ),
        );
        return card;
      }),
    );
  }

  const orgSubunits = document.getElementById("dpiOrganizationSubunitGrid");
  if (orgSubunits) {
    orgSubunits.replaceChildren(
      ...getNormalizedSubunits().map((sub) => buildSubunitCard(sub)),
    );
  }

  const participationBox = document.getElementById(
    "dpiMemberParticipationContent",
  );
  if (participationBox) {
    const grid = el("div", "valuesExamplesGrid");
    [
      {
        title: "Shared Subunit Ownership",
        desc: "Every member rotates through planning, logistics, reporting and field leadership roles.",
      },
      {
        title: "Cross-Department Unity",
        desc: "Students from all DPI technology departments work side by side as one Rover crew.",
      },
      {
        title: "Transparent Recognition",
        desc: "Participation, crew meetings, badges and community hours are recorded fairly in member portfolios.",
      },
    ].forEach((item) => {
      const box = el("div", "valueExampleItem");
      box.append(el("strong", "", item.title), el("p", "", item.desc));
      grid.appendChild(box);
    });
    participationBox.replaceChildren(grid);
  }

  const missionBox = document.getElementById("missionStatement");
  if (missionBox) {
    missionBox.replaceChildren(
      el(
        "p",
        "",
        "To educate young adults at Dhaka Polytechnic Institute through a value system based on the Scout Promise and Law—building a better world through self-fulfillment and constructive service.",
      ),
    );
  }

  const visionBox = document.getElementById("visionStatement");
  if (visionBox) {
    visionBox.replaceChildren(
      el(
        "p",
        "",
        "To nurture technically skilled, ethically grounded and socially responsible Rover Scouts who lead positive transformation across their campus and nation.",
      ),
    );
  }

  const coreValues = document.getElementById("coreValuesGrid");
  if (coreValues) {
    [
      {
        title: "Integrity",
        desc: "Acting with honesty and trust in every commitment.",
      },
      {
        title: "Service",
        desc: "Putting community welfare and helpfulness into action.",
      },
      {
        title: "Discipline",
        desc: "Respecting structure, readiness and shared standards.",
      },
      {
        title: "Brotherhood",
        desc: "Building lifelong unity across subunits and cohorts.",
      },
    ].forEach((val) => {
      const card = el("article", "coreValueCard");
      card.append(el("h4", "", val.title), el("p", "", val.desc));
      coreValues.appendChild(card);
    });
  }

  const missionAction = document.getElementById("missionInActionContent");
  if (missionAction) {
    const grid = el("div", "valuesExamplesGrid");
    [
      {
        title: "Emergency Readiness",
        desc: "Rapid mobilization for flood relief, blood drives and campus safety.",
      },
      {
        title: "Skill Mentorship",
        desc: "Senior Rovers guiding junior semesters through practical technical and Scout training.",
      },
      {
        title: "Civic Pride",
        desc: "Representing Dhaka Polytechnic Institute with dignity at national and district gatherings.",
      },
    ].forEach((item) => {
      const card = el("div", "valueExampleItem");
      card.append(el("strong", "", item.title), el("p", "", item.desc));
      grid.appendChild(card);
    });
    missionAction.replaceChildren(grid);
  }

  const impactGrid = document.getElementById("roverImpactActivityGrid");
  if (impactGrid) {
    [
      {
        title: "Disaster Relief & Response",
        desc: "Coordinating emergency dry food collection, packaging and safe campus evacuations.",
      },
      {
        title: "Annual Winter Camps",
        desc: "Outdoor living, pioneering structures, compass navigation and campfire leadership.",
      },
      {
        title: "Campus Service & Ceremonies",
        desc: "Admission help desks, Victory Day parades and green campus drives.",
      },
    ].forEach((act) => {
      const card = el("article", "programmeActivityCard");
      card.append(el("h4", "", act.title), el("p", "", act.desc));
      impactGrid.appendChild(card);
    });
  }

  populateArchiveGallery("roverImpactGallery", [
    { caption: "Community Health & Blood Screening Drive" },
    { caption: "Campus Tree Plantation & Clean-Up" },
    { caption: "Subunit Pioneering & Camp Craft" },
  ]);
}

/* ==========================================================================
   SECTION NAV, HISTORY CHAPTER NAV, SCROLL SPY & PROGRESS
   ========================================================================== */

function setupSectionNavAndProgress() {
  const navLinks = Array.from(document.querySelectorAll(".about-nav-link"));
  const navList = document.querySelector(".aboutNavList");
  const progressBar = document.getElementById("aboutScrollProgress");

  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute("href")?.slice(1);
      return id ? document.getElementById(id) : null;
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeId = entry.target.id;

          navLinks.forEach((link) => {
            const isMatch = link.getAttribute("href") === `#${activeId}`;
            link.classList.toggle("active", isMatch);
            if (isMatch && navList) {
              const linkCenter =
                link.offsetLeft -
                navList.clientWidth / 2 +
                link.clientWidth / 2;
              navList.scrollTo({ left: linkCenter, behavior: "smooth" });
            }
          });
        });
      },
      {
        rootMargin: "-30% 0px -58% 0px",
        threshold: 0,
      },
    );

    sections.forEach((sec) => spyObserver.observe(sec));
  }

  let ticking = false;
  function updateProgress() {
    ticking = false;
    if (!progressBar) return;
    const scrollTop = window.scrollY;
    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight;
    const pct =
      maxScroll > 0 ? Math.min(100, (scrollTop / maxScroll) * 100) : 0;
    progressBar.style.width = `${pct.toFixed(1)}%`;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateProgress);
      }
    },
    { passive: true },
  );
}

function setupHistoryChapterNav() {
  const historySection = document.getElementById("scoutHistory");
  const chapterNav = document.querySelector(".historyChapterNav");
  const aboutNav = document.getElementById("aboutSectionNav");
  const chapterChips = Array.from(
    document.querySelectorAll(".historyChapterChip"),
  );

  if (!historySection || !chapterNav || !chapterChips.length) return;

  function updateStickyOffset() {
    if (!aboutNav) return;
    const aboutNavTop = parseFloat(getComputedStyle(aboutNav).top) || 82;
    const offset = Math.round(aboutNavTop + aboutNav.offsetHeight + 10);
    chapterNav.style.setProperty("--history-nav-top", `${offset}px`);
  }

  updateStickyOffset();
  window.addEventListener("resize", updateStickyOffset, { passive: true });

  const chapters = chapterChips
    .map((chip) => {
      const id = chip.getAttribute("href")?.slice(1);
      return id ? document.getElementById(id) : null;
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && chapters.length) {
    const chapterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeId = entry.target.id;

          chapterChips.forEach((chip) => {
            const isMatch = chip.getAttribute("href") === `#${activeId}`;
            chip.classList.toggle("active", isMatch);
            if (isMatch) {
              const centerLeft =
                chip.offsetLeft -
                chapterNav.clientWidth / 2 +
                chip.clientWidth / 2;
              chapterNav.scrollTo({ left: centerLeft, behavior: "smooth" });
            }
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 },
    );

    chapters.forEach((chapter) => chapterObserver.observe(chapter));
  }

  let rafPending = false;
  function checkStuckState() {
    rafPending = false;
    const stickyTop = parseFloat(getComputedStyle(chapterNav).top) || 140;
    const navRect = chapterNav.getBoundingClientRect();
    const sectionRect = historySection.getBoundingClientRect();

    const isPinned =
      Math.abs(navRect.top - stickyTop) <= 2 &&
      sectionRect.bottom > navRect.bottom + 8;

    chapterNav.classList.toggle("is-stuck", isPinned);
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(checkStuckState);
      }
    },
    { passive: true },
  );
}

/* ==========================================================================
   REVEAL ANIMATIONS
   ========================================================================== */

function setupRevealAnimations() {
  const revealNodes = document.querySelectorAll("[data-reveal]");
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealNodes.forEach((node) => node.classList.add("is-revealed"));
    return;
  }

  function revealVisibleOrPassed() {
    const triggerBottom = window.innerHeight + 60;
    revealNodes.forEach((node) => {
      if (node.classList.contains("is-revealed")) return;
      const rect = node.getBoundingClientRect();
      if (rect.top <= triggerBottom) {
        node.classList.add("is-revealed");
      }
    });
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (
          !entry.isIntersecting &&
          entry.boundingClientRect.top > window.innerHeight
        ) {
          return;
        }
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0, rootMargin: "0px 0px 60px 0px" },
  );

  revealNodes.forEach((node) => observer.observe(node));
  revealVisibleOrPassed();

  window.addEventListener("hashchange", () => {
    requestAnimationFrame(revealVisibleOrPassed);
  });
}

/* ==========================================================================
   LIGHTBOX & BACK TO TOP
   ========================================================================== */

function setupLightbox() {
  const modal = document.getElementById("aboutLightbox");
  const backdrop = document.getElementById("aboutLightboxBackdrop");
  const closeBtn = document.getElementById("aboutLightboxClose");
  const prevBtn = document.getElementById("aboutLightboxPrev");
  const nextBtn = document.getElementById("aboutLightboxNext");
  const imgEl = document.getElementById("aboutLightboxImage");
  const captionEl = document.getElementById("aboutLightboxCaption");
  const counterEl = document.getElementById("aboutLightboxCounter");

  if (!modal || !imgEl || !captionEl) return;

  let currentItems = [];
  let currentIndex = 0;
  let lastTrigger = null;

  function openLightbox(items, index, trigger) {
    currentItems = items;
    currentIndex = index;
    lastTrigger = trigger;
    renderSlide();
    modal.hidden = false;
    closeBtn?.focus();
  }

  function closeLightbox() {
    modal.hidden = true;
    lastTrigger?.focus();
  }

  function renderSlide() {
    const item = currentItems[currentIndex];
    if (!item) return;

    if (item.src) {
      imgEl.src = item.src;
      imgEl.alt = item.caption;
      imgEl.hidden = false;
    } else {
      imgEl.removeAttribute("src");
      imgEl.hidden = true;
    }

    captionEl.textContent = item.caption;
    if (counterEl) {
      counterEl.textContent = `${currentIndex + 1} / ${currentItems.length}`;
    }
  }

  document.addEventListener("click", (event) => {
    const card = event.target.closest(".archiveGalleryCard");
    if (!card) return;

    const parent = card.parentElement;
    const cards = Array.from(parent.querySelectorAll(".archiveGalleryCard"));
    const items = cards.map((c) => ({
      src: c.dataset.src || "",
      caption: c.dataset.caption || "",
    }));
    openLightbox(items, cards.indexOf(card), card);
  });

  document.addEventListener("keydown", (event) => {
    if (!modal.hidden) {
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") {
        currentIndex =
          (currentIndex - 1 + currentItems.length) % currentItems.length;
        renderSlide();
      }
      if (event.key === "ArrowRight") {
        currentIndex = (currentIndex + 1) % currentItems.length;
        renderSlide();
      }
    } else if (
      (event.key === "Enter" || event.key === " ") &&
      document.activeElement?.classList.contains("archiveGalleryCard")
    ) {
      event.preventDefault();
      document.activeElement.click();
    }
  });

  closeBtn?.addEventListener("click", closeLightbox);
  backdrop?.addEventListener("click", closeLightbox);

  prevBtn?.addEventListener("click", () => {
    if (!currentItems.length) return;
    currentIndex =
      (currentIndex - 1 + currentItems.length) % currentItems.length;
    renderSlide();
  });

  nextBtn?.addEventListener("click", () => {
    if (!currentItems.length) return;
    currentIndex = (currentIndex + 1) % currentItems.length;
    renderSlide();
  });
}

function setupBackToTop() {
  const btn = document.getElementById("aboutBackToTop");
  if (!btn) return;

  window.addEventListener(
    "scroll",
    () => {
      btn.hidden = window.scrollY < 500;
    },
    { passive: true },
  );

  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}
