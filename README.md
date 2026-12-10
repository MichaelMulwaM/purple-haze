# Purple Haze — Residential Maintenance & Issue-Reporting Portal

Purple Haze is a React and Firebase web application built for managing apartment maintenance requests and shared-area reporting in **Kileleshwa, Nairobi**. It connects residents, on-site caretakers, and super administrators in a single workspace with real-time ticket updates, safety guidance, and audit visibility.

---

## Key Features

- **Role-Based Portals**: Dedicated views and navigation for **Residents**, **Maintenance Admins (Caretakers)**, and **Super Admins**, backed by Firebase Authentication and Firestore user profiles.
- **Guest & Visitor Reporting**: Unauthenticated visitors can log shared-area issues (such as common areas, parking/generator, or gym/pool) directly from the landing page with optional photo attachments.
- **Real-Time Two-Way Ticket Threads**: Live Firestore `onSnapshot` listeners and atomic `arrayUnion` updates keep resident follow-ups, ticket reopenings, and caretaker replies synced across portals without page refreshes.
- **Safety Guidance & Ticket Lifecycle**: Tracks statuses (`Pending`, `In Progress`, `Needs Follow-Up`, `Reopened`, `Solved`), urgency levels, caretaker notes, and rule-based/AI-assisted safety precautions.
- **Client-Side Photo Compression**: Resizes and compresses uploaded images in the browser before saving to Firestore to stay well within document size limits.
- **Account Security & Staff Provisioning**: Includes `AccountSettingsModal` with password reauthentication (and a Google Sign-In guard for federated accounts), plus Super Admin controls for resident management, logs, and staff account creation.
- **Responsive Editorial UI**: Custom theme system (`ThemeContext` and `theme.css`) supporting light/dark surfaces, desktop/portal shells, and clean typography.

---

## Built With

- **React**: Component-based UI with lazy-loaded route views, hooks, and context state management.
- **Vite**: Fast local development server and production bundling.
- **Firebase (Auth & Firestore)**: User authentication (including secondary auth provisioning for staff), real-time `tickets` and `users` collections, and server timestamps.
- **CSS**: Custom stylesheet architecture (`src/styles/theme.css`) with responsive grids, tables, and portal shells.

---

## Project Structure

```text
purple-haze/
├── public/
│   └── images/                 # Hero artwork, screenshots, and static visual assets
├── src/
│   ├── components/
│   │   ├── AccountSettingsModal.jsx
│   │   ├── Footer.jsx
│   │   ├── Navbar.jsx
│   │   ├── PaginationControls.jsx
│   │   ├── Sidebar.jsx
│   │   ├── StatusBadge.jsx
│   │   ├── UrgencyBadge.jsx
│   │   └── WorkspaceTopBar.jsx
│   ├── context/
│   │   └── ThemeContext.jsx
│   ├── firebase/
│   │   └── config.js
│   ├── pages/
│   │   ├── LandingPage.jsx
│   │   ├── MaintenanceAdminPage.jsx
│   │   ├── ResidentPortalPage.jsx
│   │   ├── SignInPage.jsx
│   │   ├── SuperAdminAccessControlPage.jsx
│   │   ├── SuperAdminLogsPage.jsx
│   │   ├── SuperAdminOverviewPage.jsx
│   │   └── SuperAdminResidentsPage.jsx
│   ├── styles/
│   │   └── theme.css
│   ├── utils/
│   │   ├── formatDate.js
│   │   ├── imageCompression.js
│   │   └── safetyPrecautions.js
│   └── App.jsx
├── index.html
└── package.json
```

---

## Live Demo

**Live Website:** Deployed via Vercel (https://michaelmulwam.github.io/purple-haze/).

---

## Screenshots

- **Landing Page:**  
  ![Landing Page](public/images/screenshots/landing-page.png)

- **Resident Portal:**  
  ![Resident Portal](public/images/screenshots/resident-portal.png)

- **Caretaker Maintenance Portal:**  
  ![Caretaker Maintenance Portal](public/images/screenshots/maintenance-admin.png)

- **Super Admin Portal:**  
  ![Super Admin Portal](public/images/screenshots/super-admin.png)

- **How it Works:**  
  ![How It Works](public/images/screenshots/how-it-works.png)

- **Login Page:**  
  ![Login Page](public/images/screenshots/login-page.png)

- **Visitors Desk:**  
  ![Visitors Desk](public/images/screenshots/visitors-desk.png)


---

## Getting Started

### Prerequisites

- Node.js (LTS recommended) and `npm`
- A Firebase project with **Authentication** and **Cloud Firestore** enabled

### Running Locally

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/MichaelMulwaM/purple-haze](https://github.com/MichaelMulwaM/purple-haze)
   ```

2. **Navigate to the project directory:**
   ```bash
   cd purple-haze
   ```

3. **Install dependencies:**
   ```bash
   npm install
   ```

4. **Configure Firebase:**
   - Verify your Firebase keys and app initialization in `src/firebase/config.js` (or via your environment variables).
   - Publish your Firestore security rules in the **Firebase Console → Firestore Database → Rules**.

5. **Start the dev server & verify production build:**
   ```bash
   npm run dev
   npm run build
   ```

---

## 📝 Usage Guide

1. **Report as Visitor**: Scroll to **Report as Visitor** on the landing page, choose a shared zone, add details and an optional compressed photo, and submit.
2. **Sign In**: Open **Portal Sign In** to access the Resident, Caretaker, or Super Admin workspace.
3. **Submit & Track Tickets (Residents)**: Create a maintenance request under **Report an Issue**, inspect safety guidance, and post follow-ups or reopen a **Solved** ticket from **My Tickets**.
4. **Triage & Respond (Caretakers)**: Filter pending or monthly tickets, update statuses, add maintenance notes, and post comments that sync live to the resident thread.
5. **Oversee Operations (Super Admins)**: Review KPIs, inspect full ticket logs, manage resident statuses, and provision staff accounts under **Access Control**.