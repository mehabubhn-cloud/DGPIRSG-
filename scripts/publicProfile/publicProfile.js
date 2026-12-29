import { renderHeader } from "../component/header.js";
import { renderFooter } from "../component/footer.js";
import { members } from "../../data/memberData.js";
import { initProfileEffects } from "./publicProfileEffect.js";

const params = new URLSearchParams(window.location.search);
const memberId = params.get("id")?.trim();
const selectedMember = members.find((member) => member.id === memberId);

renderFooter("#mainFooter");

if (!selectedMember) {
  renderHeader("#mainHeader", "off");
  renderNotFoundState(memberId);
} else {
  const fullName = selectedMember.personalInfo?.fullName || "Member Profile";
  document.title = `${fullName} — DGPIRS Hub`;
  renderHeader("#mainHeader", "off", "public", fullName);
  populateMemberProfile(selectedMember);
  initProfileEffects(selectedMember);
}

/* ==========================================================================
   HELPERS
   ========================================================================== */

function setText(id, value, fallback = "—") {
  const element = document.getElementById(id);
  if (!element) return null;

  const text =
    value !== undefined && value !== null && String(value).trim() !== ""
      ? String(value).trim()
      : fallback;

  element.textContent = text;
  return element;
}

function capitalize(value) {
  if (!value) return "";
  return String(value)
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatDate(dateString) {
  if (!dateString) return "—";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return String(dateString);

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

function formatOrdinal(num) {
  const value = Number(num);
  if (!Number.isFinite(value) || value <= 0) return String(num || "—");

  const mod100 = value % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${value}th`;

  switch (value % 10) {
    case 1:
      return `${value}st`;
    case 2:
      return `${value}nd`;
    case 3:
      return `${value}rd`;
    default:
      return `${value}th`;
  }
}

function createEl(tag, text = "") {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  return el;
}

function createAvatarFallbackDataUri(name = "R") {
  const initial = (name.trim()[0] || "R").toUpperCase();
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#16a06c"/>
          <stop offset="100%" stop-color="#0a2118"/>
        </linearGradient>
      </defs>
      <rect width="160" height="160" fill="url(#g)"/>
      <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle"
        fill="#faf8f2" font-family="system-ui, sans-serif" font-size="64" font-weight="700">
        ${initial}
      </text>
    </svg>
  `.trim();
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function renderEmptyMessage(container, message) {
  if (!container) return;
  container.replaceChildren();
  const box = createEl("div");
  box.style.gridColumn = "1 / -1";
  box.style.padding = "1.5rem";
  box.style.textAlign = "center";
  box.style.borderStyle = "dashed";
  box.appendChild(createEl("p", message));
  container.appendChild(box);
}

/* ==========================================================================
   NOT FOUND STATE
   ========================================================================== */

function renderNotFoundState(requestedId) {
  document.title = "Member Not Found — DGPIRS Hub";
  const page = document.getElementById("publicProfilePage");
  if (!page) return;

  const wrapper = createEl("section");
  wrapper.style.width = "min(calc(100% - (var(--gutter) * 2)), 720px)";
  wrapper.style.margin = "clamp(3rem, 8vw, 6rem) auto";
  wrapper.style.padding = "clamp(2rem, 4vw, 3rem)";
  wrapper.style.textAlign = "center";
  wrapper.style.background = "var(--surface)";
  wrapper.style.border = "1px solid var(--border)";
  wrapper.style.borderRadius = "var(--radius-lg)";
  wrapper.style.boxShadow = "var(--shadow-md)";

  const eyebrow = createEl("span", "Member Portfolio");
  eyebrow.className = "section-eyebrow";

  const heading = createEl("h1", "Member Profile Not Found");
  heading.style.margin = "0.5rem 0 0.75rem";

  const msg = createEl(
    "p",
    requestedId
      ? `No Rover member was found matching ID "${requestedId}".`
      : "No member ID was provided in the page URL.",
  );
  msg.style.color = "var(--text-muted)";
  msg.style.marginBottom = "1.5rem";

  const backLink = createEl("a", "Browse All Members");
  backLink.href = "/pages/members.html";
  backLink.style.display = "inline-flex";
  backLink.style.padding = "0.65rem 1.35rem";
  backLink.style.borderRadius = "var(--radius-pill)";
  backLink.style.background = "var(--accent)";
  backLink.style.color = "#fff";
  backLink.style.fontWeight = "600";
  backLink.style.textDecoration = "none";

  wrapper.append(eyebrow, heading, msg, backLink);
  page.replaceChildren(wrapper);
}

/* ==========================================================================
   MAIN POPULATION
   ========================================================================== */

function populateMemberProfile(member) {
  const {
    personalInfo = {},
    academicInfo = {},
    roverInfo = {},
    contact = {},
    achievements = {},
    participation = {},
  } = member;

  const awards = Array.isArray(achievements.awards) ? achievements.awards : [];
  const badges = Array.isArray(achievements.badges) ? achievements.badges : [];
  const certificates = Array.isArray(achievements.certificates)
    ? achievements.certificates
    : [];

  /* ---- Section 2: Member Identity Showcase ---- */
  const bannerImg = document.getElementById("profileBannerImage");
  if (bannerImg) {
    bannerImg.alt = `${personalInfo.fullName || "Member"} profile banner`;
    if (roverInfo.bannerImage) {
      bannerImg.src = roverInfo.bannerImage;
      bannerImg.addEventListener("error", () => {
        bannerImg.removeAttribute("src");
        bannerImg.style.opacity = "0";
      });
    }
  }

  const profileImg = document.getElementById("profileImage");
  if (profileImg) {
    const fallbackAvatar = createAvatarFallbackDataUri(personalInfo.fullName);
    profileImg.alt = `${personalInfo.fullName || "Member"} profile picture`;
    profileImg.src = roverInfo.profileImage || fallbackAvatar;
    profileImg.addEventListener("error", () => {
      if (profileImg.src !== fallbackAvatar) {
        profileImg.src = fallbackAvatar;
      }
    });
  }

  setText("profileRank", roverInfo.rank, "");
  setText("profileName", personalInfo.fullName, "Unnamed Member");
  setText(
    "profileNickname",
    personalInfo.nickname ? `"${personalInfo.nickname}"` : "",
    "",
  );

  const statusEl = setText("profileStatus", capitalize(roverInfo.status), "");
  if (statusEl && roverInfo.status) {
    const normalizedStatus = String(roverInfo.status).trim().toLowerCase();
    statusEl.dataset.status = normalizedStatus;
    statusEl.classList.add(normalizedStatus);
  }

  setText("profileBio", personalInfo.bio, "");
  setText(
    "profileSubunit",
    roverInfo.subunit ? `Subunit ${roverInfo.subunit}` : "",
    "",
  );
  setText("profilePosition", roverInfo.position, "");
  setText("profileDepartment", academicInfo.department, "");

  // Quick Stats
  setText("totalAwards", awards.length, "0");
  setText("totalBadges", badges.length, "0");
  setText("totalPrograms", participation.completedPrograms ?? 0, "0");
  setText("totalMeetings", participation.weeklyMeetings ?? 0, "0");

  /* ---- Section 3: Personal / Academic / Rover Info ---- */
  setText("personalFullName", personalInfo.fullName);
  setText("personalNickname", personalInfo.nickname);
  setText("personalDateOfBirth", formatDate(personalInfo.dateOfBirth));
  setText("personalGender", capitalize(personalInfo.gender));
  setText("personalBloodGroup", personalInfo.bloodGroup);

  setText("academicInstitute", academicInfo.institute);
  setText("academicRoll", academicInfo.instituteRoll);
  setText("academicDepartment", academicInfo.department);
  setText(
    "academicSemester",
    academicInfo.semester
      ? `${formatOrdinal(academicInfo.semester)} Semester`
      : "—",
  );
  setText("academicShift", capitalize(academicInfo.shift));

  setText("roverRank", roverInfo.rank);
  setText(
    "roverSubunit",
    roverInfo.subunit ? `Subunit ${roverInfo.subunit}` : "—",
  );
  setText("roverPosition", roverInfo.position);
  setText("roverJoiningDate", formatDate(roverInfo.joiningDate));
  setText("roverMembershipStatus", capitalize(roverInfo.status));

  /* ---- Section 4: Achievement Vault ---- */
  renderAwards(awards);
  renderCertificates(certificates);
  renderBadges(badges);

  /* ---- Section 5: Rover Journey ---- */
  renderJourney(member, awards, certificates, badges);

  /* ---- Section 6: Programs & Events ---- */
  renderPrograms(member);

  /* ---- Section 7: Activity Gallery ---- */
  renderGallery(member);

  /* ---- Section 8: Contact & Location ---- */
  renderContact(contact);

  /* ---- Section 9: Profile Ending ---- */
  setText("profileEndingName", personalInfo.fullName, "Rover Member");
}

/* ==========================================================================
   ACHIEVEMENTS
   ========================================================================== */

function renderAwards(awards) {
  setText("awardCategoryCount", awards.length, "0");
  const container = document.getElementById("awardCards");
  if (!container) return;

  if (!awards.length) {
    renderEmptyMessage(container, "No awards recorded yet.");
    return;
  }

  const fragment = document.createDocumentFragment();
  awards.forEach((award) => {
    const card = createEl("article");

    if (award.year) {
      card.appendChild(createEl("time", String(award.year)));
    }
    card.appendChild(createEl("h4", award.title || "Award"));
    if (award.organization) {
      card.appendChild(createEl("small", award.organization));
    }
    if (award.description) {
      card.appendChild(createEl("p", award.description));
    }

    fragment.appendChild(card);
  });

  container.replaceChildren(fragment);
}

function renderCertificates(certificates) {
  setText("certificateCategoryCount", certificates.length, "0");
  const container = document.getElementById("certificateCards");
  if (!container) return;

  if (!certificates.length) {
    renderEmptyMessage(container, "No certificates recorded yet.");
    return;
  }

  const fragment = document.createDocumentFragment();
  certificates.forEach((cert) => {
    const card = createEl("article");

    if (cert.certificateImage) {
      const img = document.createElement("img");
      img.src = cert.certificateImage;
      img.alt = cert.title || "Certificate";
      img.loading = "lazy";
      img.addEventListener("error", () => img.remove());
      card.appendChild(img);
    }

    if (cert.issueDate) {
      card.appendChild(createEl("time", formatDate(cert.issueDate)));
    }
    card.appendChild(createEl("h4", cert.title || "Certificate"));
    if (cert.issuingOrganization) {
      card.appendChild(createEl("p", `Issued by ${cert.issuingOrganization}`));
    }

    fragment.appendChild(card);
  });

  container.replaceChildren(fragment);
}

function renderBadges(badges) {
  setText("badgeCategoryCount", badges.length, "0");
  const container = document.getElementById("badgeCards");
  if (!container) return;

  if (!badges.length) {
    renderEmptyMessage(container, "No badges earned yet.");
    return;
  }

  const fragment = document.createDocumentFragment();
  badges.forEach((badge) => {
    const card = createEl("article");

    if (badge.image) {
      const img = document.createElement("img");
      img.src = badge.image;
      img.alt = badge.title || "Badge";
      img.loading = "lazy";
      img.addEventListener("error", () => img.remove());
      card.appendChild(img);
    }

    if (badge.category) {
      card.appendChild(createEl("small", badge.category));
    }
    card.appendChild(createEl("h4", badge.title || "Badge"));
    if (badge.earnedDate) {
      card.appendChild(createEl("p", `Earned ${formatDate(badge.earnedDate)}`));
    }

    fragment.appendChild(card);
  });

  container.replaceChildren(fragment);
}

/* ==========================================================================
   ROVER JOURNEY TIMELINE
   ========================================================================== */

function renderJourney(member, awards, certificates, badges) {
  const container = document.getElementById("journeyTimeline");
  if (!container) return;

  let milestones = Array.isArray(member.journey) ? member.journey : null;

  if (!milestones || !milestones.length) {
    milestones = buildMilestonesFromMember(
      member,
      awards,
      certificates,
      badges,
    );
  }

  if (!milestones.length) {
    renderEmptyMessage(container, "No journey milestones recorded yet.");
    return;
  }

  const fragment = document.createDocumentFragment();
  milestones.forEach((item) => {
    const entry = createEl("article");

    if (item.dateLabel) {
      entry.appendChild(createEl("time", item.dateLabel));
    }
    entry.appendChild(createEl("h3", item.title));
    if (item.description) {
      entry.appendChild(createEl("p", item.description));
    }

    fragment.appendChild(entry);
  });

  container.replaceChildren(fragment);
}

function buildMilestonesFromMember(member, awards, certificates, badges) {
  const { roverInfo = {}, academicInfo = {}, participation = {} } = member;
  const items = [];

  if (roverInfo.joiningDate) {
    items.push({
      sortTime: new Date(roverInfo.joiningDate).getTime() || 0,
      dateLabel: formatDate(roverInfo.joiningDate),
      title: `Joined DGPIRS Hub${roverInfo.subunit ? ` — Subunit ${roverInfo.subunit}` : ""}`,
      description: `Started Rover journey${roverInfo.position ? ` serving as ${roverInfo.position}` : ""}${roverInfo.rank ? ` (${roverInfo.rank})` : ""}.`,
    });
  }

  awards.forEach((award) => {
    const yearDate = award.year ? `${award.year}-01-01` : "";
    items.push({
      sortTime: yearDate ? new Date(yearDate).getTime() : 0,
      dateLabel: award.year ? String(award.year) : "Recognition",
      title: `Awarded: ${award.title}`,
      description: [award.organization, award.description]
        .filter(Boolean)
        .join(" — "),
    });
  });

  certificates.forEach((cert) => {
    items.push({
      sortTime: cert.issueDate ? new Date(cert.issueDate).getTime() : 0,
      dateLabel: formatDate(cert.issueDate),
      title: `Certified: ${cert.title}`,
      description: cert.issuingOrganization
        ? `Issued by ${cert.issuingOrganization}.`
        : "",
    });
  });

  badges.forEach((badge) => {
    items.push({
      sortTime: badge.earnedDate ? new Date(badge.earnedDate).getTime() : 0,
      dateLabel: formatDate(badge.earnedDate),
      title: `Earned ${badge.title}`,
      description: badge.category ? `Category: ${badge.category}.` : "",
    });
  });

  items.sort((a, b) => a.sortTime - b.sortTime);

  if (participation.totalActivities || participation.completedPrograms) {
    items.push({
      sortTime: Date.now(),
      dateLabel: "Current Standing",
      title: `${roverInfo.position || "Active Member"} — ${academicInfo.department || "DGPIRS"}`,
      description: `Completed ${participation.completedPrograms ?? 0} programs across ${participation.totalActivities ?? 0} total activities with a ${participation.attendanceRate ?? 0}% crew attendance rate.`,
    });
  }

  return items;
}

/* ==========================================================================
   PROGRAMS & EVENTS
   ========================================================================== */

function renderPrograms(member) {
  const completedList = Array.isArray(member.programs?.completed)
    ? member.programs.completed
    : Array.isArray(member.completedPrograms)
      ? member.completedPrograms
      : null;

  const upcomingList = Array.isArray(member.programs?.upcoming)
    ? member.programs.upcoming
    : Array.isArray(member.upcomingPrograms)
      ? member.upcomingPrograms
      : null;

  const completedContainer = document.getElementById("completedProgramCards");
  const upcomingContainer = document.getElementById("upcomingProgramCards");
  const participation = member.participation || {};

  // Completed Programs
  if (completedList) {
    setText("completedProgramCount", completedList.length, "0");
    renderProgramCards(
      completedContainer,
      completedList,
      "No completed programs listed yet.",
    );
  } else {
    const count = participation.completedPrograms ?? 0;
    setText("completedProgramCount", count, "0");

    if (completedContainer) {
      if (count > 0) {
        const summaryCard = createEl("article");
        summaryCard.appendChild(createEl("time", "Participation Record"));
        summaryCard.appendChild(createEl("h4", `${count} Programs Completed`));
        summaryCard.appendChild(
          createEl(
            "p",
            `Participated in ${participation.totalActivities ?? count} Rover activities and ${participation.weeklyMeetings ?? 0} weekly crew meetings (${participation.attendanceRate ?? 0}% attendance).`,
          ),
        );
        completedContainer.replaceChildren(summaryCard);
      } else {
        renderEmptyMessage(
          completedContainer,
          "No completed programs recorded yet.",
        );
      }
    }
  }

  // Upcoming / Applied Programs
  if (upcomingList) {
    setText("upcomingProgramCount", upcomingList.length, "0");
    renderProgramCards(
      upcomingContainer,
      upcomingList,
      "No upcoming or applied programs at the moment.",
    );
  } else {
    setText("upcomingProgramCount", 0, "0");
    renderEmptyMessage(
      upcomingContainer,
      "No upcoming or applied programs at the moment.",
    );
  }
}

function renderProgramCards(container, programs, emptyMessage) {
  if (!container) return;

  if (!programs.length) {
    renderEmptyMessage(container, emptyMessage);
    return;
  }

  const fragment = document.createDocumentFragment();
  programs.forEach((program) => {
    const card = createEl("article");

    if (program.image) {
      const img = document.createElement("img");
      img.src = program.image;
      img.alt = program.title || "Program";
      img.loading = "lazy";
      img.addEventListener("error", () => img.remove());
      card.appendChild(img);
    }

    if (program.date) {
      card.appendChild(createEl("time", formatDate(program.date)));
    }
    card.appendChild(createEl("h4", program.title || "Rover Program"));
    if (program.description) {
      card.appendChild(createEl("p", program.description));
    }
    if (program.status) {
      card.appendChild(createEl("small", capitalize(program.status)));
    }

    fragment.appendChild(card);
  });

  container.replaceChildren(fragment);
}

/* ==========================================================================
   ACTIVITY GALLERY
   ========================================================================== */

function renderGallery(member) {
  const galleryGrid = document.getElementById("memberActivityGallery");
  const emptyState = document.getElementById("memberGalleryEmptyState");
  if (!galleryGrid || !emptyState) return;

  const photos = Array.isArray(member.gallery)
    ? member.gallery
    : Array.isArray(member.activityGallery)
      ? member.activityGallery
      : [];

  if (!photos.length) {
    galleryGrid.replaceChildren();
    emptyState.hidden = false;
    return;
  }

  emptyState.hidden = true;
  const fragment = document.createDocumentFragment();

  photos.forEach((photo) => {
    const src = typeof photo === "string" ? photo : photo.image || photo.src;
    if (!src) return;

    const figure = createEl("figure");
    const img = document.createElement("img");
    img.src = src;
    img.alt =
      (typeof photo === "object" && (photo.caption || photo.alt)) ||
      "Rover activity photo";
    img.loading = "lazy";
    img.addEventListener("error", () => figure.remove());

    figure.appendChild(img);
    fragment.appendChild(figure);
  });

  galleryGrid.replaceChildren(fragment);
}

/* ==========================================================================
   CONTACT & LOCATION
   ========================================================================== */

function renderContact(contact) {
  const emailEl = document.getElementById("memberEmail");
  if (emailEl) {
    emailEl.replaceChildren();
    if (contact.email) {
      const mailLink = createEl("a", contact.email);
      mailLink.href = `mailto:${contact.email}`;
      mailLink.style.textDecoration = "none";
      emailEl.appendChild(mailLink);
    } else {
      emailEl.textContent = "—";
    }
  }

  const phoneEl = document.getElementById("memberPhone");
  if (phoneEl) {
    phoneEl.replaceChildren();
    if (contact.phone) {
      const telLink = createEl("a", contact.phone);
      telLink.href = `tel:${contact.phone.replace(/\s+/g, "")}`;
      telLink.style.textDecoration = "none";
      phoneEl.appendChild(telLink);
    } else {
      phoneEl.textContent = "—";
    }
  }

  setText("memberAddress", contact.address, "Location not specified");
}
