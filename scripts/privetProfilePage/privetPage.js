// ==========================================
// 1. IMPORTS
// ==========================================

import { privateProfileData } from "../../data/privetProfileData.js";
import { renderHeader } from "../component/header.js";
import { renderFooter } from "../component/footer.js";

// ==========================================
// 2. SHARED COMPONENTS
// ==========================================

renderHeader("#mainHeader", "off");
renderFooter("#mainFooter");

// ==========================================
// 3. CHECK MEMBER DATA
// ==========================================

const member = privateProfileData;

if (!member) {
  console.error("Private profile member not found!");
} else {
  console.log("Private Profile:", member);

  renderProfileOverview();
  renderStatistics();
  renderPersonalInformation();
  renderAcademicInformation();
  renderRoverInformation();
  renderAchievements();
  renderContactInformation();
  renderMembershipInformation();
  renderProfileCompletion();
}

// ==========================================
// 4. HELPER FUNCTION
// ==========================================

function setText(selector, value) {
  const element = document.querySelector(selector);

  if (element) {
    element.textContent = value ?? "Not provided";
  }
}

function setImage(selector, imagePath, altText) {
  const element = document.querySelector(selector);

  if (element && imagePath) {
    element.src = imagePath;
    element.alt = altText || "Profile image";
  }
}

// [UPDATED] Status text + data-status hook (CSS colors the pill by status)
function setStatus(selector, status) {
  setText(selector, status);

  const element = document.querySelector(selector);

  if (element) {
    element.dataset.status = String(status ?? "").toLowerCase();
  }
}

function formatDate(date) {
  if (!date) return "Not provided";

  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// ==========================================
// 5. PROFILE OVERVIEW
// ==========================================

function renderProfileOverview() {
  const { personalInfo, roverInfo } = member;

  // Profile images
  setImage("#profileBanner", roverInfo.bannerImage, "Profile cover");

  setImage("#profileAvatar", roverInfo.profileImage, personalInfo.fullName);

  setImage("#postAuthorAvatar", roverInfo.profileImage, personalInfo.fullName);

  // Profile identity
  setText("#profileName", personalInfo.fullName);

  // [UPDATED] Avoid showing "undefined" when no nickname exists
  setText(
    "#profileNickname",
    personalInfo.nickname ? `"${personalInfo.nickname}"` : "",
  );

  // Rover identity
  setText("#profileRank", roverInfo.rank);
  setText("#profilePosition", roverInfo.position);
  setText("#profileSubunit", `Subunit ${roverInfo.subunit}`);

  // [NEW] Quick facts under the name
  const joined = roverInfo.joiningDate ? new Date(roverInfo.joiningDate) : null;
  const hasJoined = joined && !Number.isNaN(joined.getTime());

  setText(
    "#factDays",
    hasJoined
      ? Math.max(0, Math.floor((Date.now() - joined.getTime()) / 86400000))
      : "—",
  );
  setText(
    "#factSince",
    hasJoined
      ? joined.toLocaleDateString("en-GB", { month: "short", year: "numeric" })
      : "—",
  );
  setText("#factAttendance", `${member.participation?.attendanceRate ?? 0}%`);

  // Public profile link
  const publicProfileLink = document.querySelector("#viewPublicProfile");

  if (publicProfileLink) {
    publicProfileLink.href = `../../HTML/publicProfilePage/publicProfile.html?id=${member.id}`;
  }
}

// ==========================================
// 6. STATISTICS
// ==========================================

function renderStatistics() {
  const { participation } = member;

  setText("#totalActivities", participation.totalActivities);
  setText("#completedPrograms", participation.completedPrograms);
  setText("#weeklyMeetings", participation.weeklyMeetings);
  setText("#attendanceRate", `${participation.attendanceRate}%`);

  renderCharts();
}

// ==========================================
// 7. CHARTS
// ==========================================

function renderCharts() {
  const { participation } = member;

  const totalActivities = participation.totalActivities || 0;
  const completedPrograms = participation.completedPrograms || 0;
  const attendanceRate = participation.attendanceRate || 0;

  const programPercentage = totalActivities
    ? Math.min((completedPrograms / totalActivities) * 100, 100)
    : 0;

  const programChart = document.querySelector("#programProgressChart");

  if (programChart) {
    programChart.innerHTML = `
      <div class="progressChart">
        <div class="progressChartCircle"
          style="--progress: ${programPercentage}%"
          role="button" tabindex="0"
          title="Click to switch between percentage and count">
          <div class="progressChartInner">
            <strong data-alt="${completedPrograms}/${totalActivities}">${Math.round(programPercentage)}%</strong>
            <span>Completed</span>
          </div>
        </div>

        <div class="chartLegend">
          <p>
            <span class="legendDot completed"></span>
            Completed: ${completedPrograms}
          </p>

          <p>
            <span class="legendDot remaining"></span>
            Other activities: ${Math.max(
              totalActivities - completedPrograms,
              0,
            )}
          </p>
        </div>
      </div>
    `;
  }

  const attendanceChart = document.querySelector("#attendanceChart");

  if (attendanceChart) {
    attendanceChart.innerHTML = `
      <div class="attendanceChart">
        <div class="attendanceChartCircle"
          style="--progress: ${attendanceRate}%">
          <div class="attendanceChartInner">
            <strong>${attendanceRate}%</strong>
            <span>Attendance</span>
          </div>
        </div>

        <p class="chartDescription">
          Your recorded Rover attendance rate.
        </p>
      </div>
    `;
  }
}

// ==========================================
// 8. PERSONAL INFORMATION
// ==========================================

function renderPersonalInformation() {
  const { personalInfo } = member;

  setText("#personalFullName", personalInfo.fullName);
  setText("#personalNickname", personalInfo.nickname);
  setText("#personalDOB", formatDate(personalInfo.dateOfBirth));
  setText("#personalGender", personalInfo.gender);
  setText("#personalBloodGroup", personalInfo.bloodGroup);
  setText("#personalReligion", personalInfo.religion);
  setText("#personalBio", personalInfo.bio);
}

// ==========================================
// 9. ACADEMIC INFORMATION
// ==========================================

function renderAcademicInformation() {
  const { academicInfo } = member;

  setText("#academicInstitute", academicInfo.institute);
  setText("#academicDepartment", academicInfo.department);
  setText("#academicRoll", academicInfo.instituteRoll);
  setText("#academicSemester", `Semester ${academicInfo.semester}`);
  setText("#academicShift", academicInfo.shift);
}

// ==========================================
// 10. ROVER INFORMATION
// ==========================================

function renderRoverInformation() {
  const { roverInfo } = member;

  setText("#roverId", member.id);
  setText("#roverRank", roverInfo.rank);
  setText("#roverPosition", roverInfo.position);
  setText("#roverSubunit", roverInfo.subunit);
  setText("#roverJoiningDate", formatDate(roverInfo.joiningDate));
  setStatus("#roverStatus", roverInfo.status); // [UPDATED]
}

// ==========================================
// 11. ACHIEVEMENTS
// ==========================================

function renderAchievements() {
  const { achievements } = member;

  renderAwards(achievements.awards);
  renderBadges(achievements.badges);
  renderCertificates(achievements.certificates);
}

// ==========================================
// 12. AWARDS
// ==========================================

function renderAwards(awards = []) {
  const container = document.querySelector("#awardList");

  if (!container) return;

  if (!awards.length) {
    container.innerHTML = `
      <p class="emptyMessage">No awards available yet.</p>
    `;
    return;
  }

  // [UPDATED] Emoji replaced with the award icon from the HTML sprite
  container.innerHTML = awards
    .map(
      (award) => `
    <article class="achievementCard">
      <div class="achievementIcon" aria-hidden="true">
        <svg class="icon"><use href="#icon-award"></use></svg>
      </div>

      <div class="achievementContent">
        <h4>${award.title}</h4>
        <p>${award.organization}</p>
        <span>${award.year}</span>
        <p>${award.description}</p>
      </div>
    </article>
  `,
    )
    .join("");
}

// ==========================================
// 13. BADGES
// ==========================================

function renderBadges(badges = []) {
  const container = document.querySelector("#badgeList");

  if (!container) return;

  if (!badges.length) {
    container.innerHTML = `
      <p class="emptyMessage">No badges earned yet.</p>
    `;
    return;
  }

  container.innerHTML = badges
    .map(
      (badge) => `
    <article class="achievementCard">
      <img
        src="${badge.image}"
        alt="${badge.title}"
        class="achievementImage"
        loading="lazy"
        decoding="async"
      />

      <div class="achievementContent">
        <h4>${badge.title}</h4>
        <p>${badge.category}</p>
        <span>Earned: ${formatDate(badge.earnedDate)}</span>
      </div>
    </article>
  `,
    )
    .join("");
}

// ==========================================
// 14. CERTIFICATES
// ==========================================

function renderCertificates(certificates = []) {
  const container = document.querySelector("#certificateList");

  if (!container) return;

  if (!certificates.length) {
    container.innerHTML = `
      <p class="emptyMessage">No certificates available yet.</p>
    `;
    return;
  }

  container.innerHTML = certificates
    .map(
      (certificate) => `
    <article class="achievementCard">
      <img
        src="${certificate.certificateImage}"
        alt="${certificate.title}"
        class="certificateImage"
        loading="lazy"
        decoding="async"
      />

      <div class="achievementContent">
        <h4>${certificate.title}</h4>
        <p>${certificate.issuingOrganization}</p>
        <span>Issued: ${formatDate(certificate.issueDate)}</span>
      </div>
    </article>
  `,
    )
    .join("");
}

// ==========================================
// 15. CONTACT INFORMATION
// ==========================================

function renderContactInformation() {
  const { contact } = member;

  setText("#contactEmail", contact.email);
  setText("#contactPhone", contact.phone);
  setText("#contactAddress", contact.address);
}

// ==========================================
// 16. MEMBERSHIP INFORMATION
// ==========================================

function renderMembershipInformation() {
  const { roverInfo } = member;

  setText("#sidebarMemberId", member.id);
  setText("#sidebarJoiningDate", formatDate(roverInfo.joiningDate));
  setStatus("#sidebarStatus", roverInfo.status); // [UPDATED]

  // [NEW] Back of the membership pass
  setText("#passRank", roverInfo.rank);
  setText("#passPosition", roverInfo.position);
  setText("#passSubunit", `Subunit ${roverInfo.subunit}`);
  renderPassCode(member.id);
}

// [NEW] Decorative bar-code built from the member ID (same ID = same code)
function renderPassCode(id) {
  const svg = document.querySelector("#passCode");
  if (!svg) return;

  const text = String(id ?? "");
  let x = 0;
  let bars = "";

  for (let i = 0; x < 200; i++) {
    const code = text.charCodeAt(i % Math.max(text.length, 1)) || 7;
    const width = 1 + ((code + i) % 3);
    const gap = 1 + ((code >> 2) % 3);

    bars += `<rect x="${x}" y="0" width="${width}" height="28" />`;
    x += width + gap;
  }

  svg.innerHTML = bars;
}

// ==========================================
// 17. PROFILE COMPLETION
// ==========================================

function renderProfileCompletion() {
  const { personalInfo, academicInfo, contact } = member;

  // [UPDATED] Each field knows its label and the section where it is edited
  const fields = [
    ["Full name", personalInfo.fullName, "#about"],
    ["Nickname", personalInfo.nickname, "#about"],
    ["Date of birth", personalInfo.dateOfBirth, "#about"],
    ["Gender", personalInfo.gender, "#about"],
    ["Blood group", personalInfo.bloodGroup, "#about"],
    ["About me", personalInfo.bio, "#about"],
    ["Institute", academicInfo.institute, "#academic"],
    ["Institute roll", academicInfo.instituteRoll, "#academic"],
    ["Department", academicInfo.department, "#academic"],
    ["Semester", academicInfo.semester, "#academic"],
    ["Email", contact.email, "#contact"],
    ["Phone", contact.phone, "#contact"],
    ["Address", contact.address, "#contact"],
  ].map(([label, value, target]) => ({
    label,
    target,
    done: value !== undefined && value !== null && String(value).trim() !== "",
  }));

  const completedFields = fields.filter((field) => field.done).length;
  const percentage = Math.round((completedFields / fields.length) * 100);

  const progressBar = document.querySelector("#profileCompletionBar");

  if (progressBar) {
    progressBar.style.width = `${percentage}%`;
  }

  setText("#profileCompletionText", `${percentage}%`);

  // [NEW] Checklist: missing items first, each one links to its section
  const list = document.querySelector("#completionList");
  const summary = document.querySelector("#completionSummary");
  const left = fields.length - completedFields;

  if (summary) {
    summary.textContent = left
      ? `${left} ${left === 1 ? "thing" : "things"} left to add`
      : `All ${fields.length} details added`;
  }

  if (list) {
    list.innerHTML = [...fields]
      .sort((a, b) => Number(a.done) - Number(b.done))
      .map(
        (field, index) => `
      <li style="--i:${index}">
        <a href="${field.target}" class="${field.done ? "isDone" : "isMissing"}">
          <span class="completionMark" aria-hidden="true">
            <svg class="icon"><use href="#icon-${field.done ? "check" : "plus"}"></use></svg>
          </span>
          <span>${field.label}</span>
          <em>${field.done ? "Added" : "Add"}</em>
        </a>
      </li>`,
      )
      .join("");
  }

  document
    .querySelector("#completionDetails")
    ?.toggleAttribute("data-complete", !left);
}

// ==========================================
// 18. INITIALIZE PAGE
// ==========================================

// All rendering functions are called above.
// Future editing, post creation and media
// upload functionality will be added here.
