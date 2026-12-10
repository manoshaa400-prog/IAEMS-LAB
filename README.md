# IAEMS LAB — Smart Laboratory Management System

A full-stack web and mobile platform built for managing computer laboratories at the **International Academy for Engineering and Media Science (IAEMS)** — supporting real-time lab discovery, an interactive campus floor map, installed software lookup, QR code lab scanning, conflict-checked bookings, and hardware/software problem reports.

## Live & Repository Links

- **Live Web & API:** https://iaems-lab.vercel.app
- **GitHub Repository:** https://github.com/manoshaa400-prog/IAEMS-LAB

## Team 4M (Team Code: T03)

| Name | Student ID | Role |
| :--- | :--- | :--- |
| **Menntullah Fares Awaad** | `2310039` | Team Leader · Full-Stack & Deployment |
| **Marem Said Mohamed** | `2310105` | Member 2 · Database & API Testing |
| **Marim Ehab Hessien** | `2310019` | Member 3 · Web UI & Floor Map |
| **Malak Yasser Hanafy** | `2310498` | Member 4 · Mobile App & QR Scanner |

## Key Features

- **Academic Command Center (Web):** Live lab directory with status filtering, workstation capacity metrics, and an interactive campus floor map with room inspection.
- **QR Code Lab Access:** Generate downloadable lab QR passes on the web and scan them from the mobile app (`expo-camera`) to jump directly to a lab's details.
- **Software Search:** Search installed software across laboratories and navigate to matching rooms.
- **Lab Bookings:** Reserve lab time slots with backend transaction checks (`409 Conflict`) to prevent overlapping bookings.
- **Problem Reports:** Submit equipment or software issues and track or update resolution status (`Open`, `In Progress`, `Resolved`).
- **Mobile App (Expo / React Native):** Responsive bottom-tab navigation covering **Labs**, **Software**, **QR Scan**, **Bookings**, and **Reports**, connected to the hosted API.

## Tech Stack

- **Web & API:** Next.js, React, TypeScript, Tailwind CSS, Prisma ORM
- **Database:** Neon (PostgreSQL)
- **Mobile:** React Native, Expo Router, Expo Camera (`expo-camera`), `@expo/vector-icons`
- **Deployment:** Vercel

## Database Models (Prisma / PostgreSQL)

- `Lab`: Laboratory details (`name`, `building`, `floor`, `roomNumber`, `capacity`, `status`, `description`)
- `Software`: Software catalog (`name`, `version`, `category`)
- `LabSoftware`: Many-to-many link between laboratories and installed software
- `LabBooking`: Time-slot reservations (`labId`, `studentName`, `studentCode`, `date`, `startTime`, `endTime`, `status`)
- `ProblemReport`: Maintenance & issue reports (`labId`, `studentName`, `equipment`, `description`, `status`)

## API Endpoints Overview

- `GET /api/labs` — List all laboratories
- `POST /api/labs` — Create a new laboratory
- `GET /api/labs/[id]` — Get details for a specific laboratory
- `PUT /api/labs/[id]` — Update a laboratory
- `DELETE /api/labs/[id]` — Delete a laboratory
- `GET /api/software` / `POST /api/software` — List or link software to a laboratory
- `GET /api/software/search?q=` — Search software and associated laboratories
- `GET /api/bookings` / `POST /api/bookings` — List or create bookings (with overlap prevention)
- `PUT /api/bookings/[id]` / `DELETE /api/bookings/[id]` — Update status or delete a booking
- `GET /api/reports` / `POST /api/reports` — List or submit problem reports
- `PUT /api/reports/[id]` / `DELETE /api/reports/[id]` — Update report status or delete a report

## Running Locally

### 1. Web & API (`web/`)

```bash
cd web
npm install
npx prisma generate
npm run dev
```

Open `http://localhost:3000/labs` in your browser.

### 2. Mobile App (`mobile/`)

```bash
cd mobile
npm install
npx expo start
```

Scan the QR code in the terminal using **Expo Go** on Android or iOS. The mobile app connects directly to the hosted API at `https://iaems-lab.vercel.app`.

## AI Tools Disclosure

AI assistants (Gemini / GitHub Copilot) were used as development aids for UI layout prototyping, TypeScript debugging, and documentation formatting. All database schema design, API endpoints, Postman testing, Vercel/Neon deployment, and mobile app verification were reviewed, tested, and executed by Team 4M.