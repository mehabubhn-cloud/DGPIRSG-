# DGPIRS Rover Management Hub
https://mehabubhn-cloud.github.io/DGPIRSG-/HTML/homePage/home.html

A centralized digital platform for managing, connecting, and showcasing the Rover Scout community of **Dhaka Polytechnic Institute Rover Scout Group (DGPIRS)**.

<p align="center">
  <strong>Together We Serve. Together We Lead.</strong>
</p>

---

## About the Project

The **DGPIRS Rover Management Hub** is a web-based platform designed to bring the activities, members, subunits, achievements, and history of Dhaka Polytechnic Institute Rover Scout Group into one organized digital space.

The goal is to create a central hub where Rover Scouts can explore their community, learn about different subunits, view activities and memories, discover achievements, and access important group information.

This project is also a practical frontend development project, built to explore modern web design concepts, JavaScript functionality, responsive layouts, interactive components, and user experience.

## Features

### 1. Home Page
- Introduction to the Rover Scout community.
- Hero section highlighting the group's identity.
- Overview of Rover Scout ranks and statistics.
- Featured information and community highlights.
- Quick navigation to important sections.

### 2. Member Directory
- Browse registered Rover Scout members.
- Explore member information and profiles.
- Identify members by subunit, rank, department, and other available details.
- Access individual public profiles.

### 3. Member Profiles
- Personal and Rover Scout information.
- Profile and banner images.
- Rank, position, and subunit information.
- Achievements, awards, and certificates.
- Member statistics and profile presentation.

### 4. Subunit Directory
- Explore all six Rover Scout subunits.
- View subunit introductions and histories.
- Discover leadership, members, achievements, and activities.
- Access information about each subunit.

### 5. My Subunit
- Dedicated page for a member's own subunit.
- Subunit introduction and statistics.
- Leadership and member information.
- Notice board and upcoming programs.
- Featured activities, achievements, and historical information.
- Gallery preview.

### 6. Activity & Gallery
- Explore Rover Scout activities and events.
- Browse an activity archive organized by year and month.
- Interactive activity calendar.
- Featured memories and photo collections.
- Filter gallery content by year, month, subunit, and activity type.
- View individual photos with detailed information, including event, date, venue, and people featured.

### 7. Notice Board
- Centralized space for group announcements.
- Important notices and updates.
- Event-related information.
- Calendar integration for scheduled activities.

### 8. Theme System
- Light and dark themes.
- Forest green, emerald, gold, and cream-inspired visual identity.
- Interactive visual elements and smooth transitions.

---

## Technology Stack

This project currently uses frontend technologies:

| Technology | Purpose |
|---|---|
| HTML5 | Page structure and content |
| CSS3 | Styling, layouts, animations, and responsive design |
| JavaScript (ES6+) | Dynamic content and interactive functionality |
| JavaScript Modules | Organizing reusable code and page functionality |
| SVG | Scalable graphics and demonstration images |
| Local Data Modules | Managing demonstration members, activities, and other content |

No backend or database is required for the current frontend demonstration.

## Project Structure

The project is organized into separate pages, shared components, stylesheets, scripts, and assets.

```text
DGPIRS-Rover-Hub/
│
├── home.html
├── member.html
├── activity.html
├── subunit.html
├── mySubunit.html
├── notice.html
├── about.html
│
├── scripts/
│   ├── component/
│   │   ├── header.js
│   │   └── footer.js
│   │
│   ├── homePage/
│   ├── memberPage/
│   ├── activityPage/
│   ├── subunitPage/
│   └── noticePage/
│
├── style/
│   ├── main.css
│   ├── CssComponent/
│   │   ├── header.css
│   │   └── footer.css
│   │
│   ├── homePage/
│   ├── memberPage/
│   ├── activityPage/
│   └── subunitPage/
│
├── data/
│   ├── memberData.js
│   ├── subunitData.js
│   ├── activityData.js
│   └── activityMediaData.js
│
├── assets/
│   ├── logo/
│   ├── memberProfile/
│   ├── memberBanner/
│   ├── subUniteImage/
│   └── activity/
│
└── README.md
```

*Note: This is an illustrative structure. Actual folders and filenames may differ as development progresses.*

---

## Design Philosophy

The visual identity of the platform is inspired by the Rover Scout movement.

- **Forest Green:** Represents nature, growth, and the Scout movement.
- **Emerald:** Adds a modern and energetic appearance.
- **Gold:** Represents achievement, leadership, and excellence.
- **Cream:** Provides balance and readability.

The interface aims to combine a professional management platform with the welcoming identity of a Rover Scout community.

Responsive design, accessible navigation, reusable components, and smooth interactions are important parts of the development process.

## Current Development Status

The project is being developed in multiple phases.

| Phase | Description | Status |
|---|---|---|
| Phase 1 | Initial project planning and structure | Completed |
| Phase 2 | Static frontend development | In Progress |
| Phase 3 | React-based frontend development | Planned |
| Phase 4 | Backend, database, and authentication | Planned |
| Phase 5 | Testing, optimization, and deployment | Planned |

The current version is primarily a frontend demonstration. Some content and records are demonstration data and should not be considered official group records.

## Running the Project Locally

You can run the project locally using Visual Studio Code.

1. Clone the repository:

   ```bash
   git clone YOUR_REPOSITORY_URL
   ```

2. Open the project folder in VS Code.

3. Install the **Live Server** extension if you do not already have it.

4. Open `home.html`.

5. Right-click and select **Open with Live Server**.

The website should now open in your browser.

## Future Improvements

Planned improvements include:

- Complete member management functionality.
- Secure authentication and role-based access.
- Admin dashboard for managing members and notices.
- Member registration and profile editing.
- Activity submission and approval system.
- Event registration and attendance management.
- Centralized database integration.
- Real photo and document uploads.
- Improved search and filtering.
- Fully functional mobile experience.

## Project Purpose

This project is more than a website. It is an attempt to create a digital home for the Dhaka Polytechnic Institute Rover Scout Group.

It aims to preserve memories, organize information, highlight achievements, strengthen communication, and make the Rover Scout community more accessible to its members.

---

<p align="center">
  <strong>DGPIRS Rover Management Hub</strong><br>
  Together We Serve. Together We Lead.
</p>
