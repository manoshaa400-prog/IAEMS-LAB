# IAEMS LAB — Smart Laboratory Management System

A full-stack web and mobile platform built for managing computer laboratories at the **International Academy for Engineering and Media Science (IAEMS)** — supporting real-time lab discovery, an interactive campus floor map, installed software lookup, QR code lab scanning, conflict-checked bookings, and hardware/software problem reports.

## Live & Repository Links

- **Live Web Application:** https://iaems-lab.vercel.app
- **GitHub Repository:** https://github.com/manoshaa400-prog/IAEMS-LAB

## Team 4M (Track T03)

- **Menntullah Fares** (ID: `2310039`) — Team Leader
- **Marem Said Mohamed** (ID: `2310105`) — Member 2
- **Marim Ehab Hessien** (ID: `2310019`) — Member 3
- **Malak Yasser Hanafy** (ID: `2310498`) — Member 4

## Key Features

- **Academic Command Center (Web):** Live lab directory with status filtering, capacity overview, and an interactive campus floor map with room inspection.
- **QR Code Lab Access:** Generate lab QR passes on the web and scan them from the mobile app to jump directly to a lab's details.
- **Software Search:** Search installed software across laboratories and navigate to matching rooms.
- **Lab Bookings:** Reserve lab time slots with date and time validation to prevent overlapping bookings.
- **Problem Reports:** Submit equipment or software issues and track or update resolution status (`Open`, `In Progress`, `Resolved`).
- **Mobile App (Expo / React Native):** Bottom-tab navigation covering **Labs**, **Software**, **QR Scan**, **Bookings**, and **Reports**, connected to the hosted API.

## Tech Stack

- **Web & API:** Next.js, React, TypeScript, Tailwind CSS, Prisma ORM
- **Database:** Neon (PostgreSQL)
- **Mobile:** React Native, Expo Router, Expo Camera (`expo-camera`), `@expo/vector-icons`
- **Deployment:** Vercel

## API Endpoints Overview

- `GET /api/labs` — List all laboratories
- `POST /api/labs` — Create a new laboratory
- `GET /api/labs/[id]` — Get details for a specific laboratory
- `PUT /api/labs/[id]` — Update a laboratory
- `DELETE /api/labs/[id]` — Delete a laboratory
- `GET /api/software/search?q=` — Search software and associated laboratories
- `GET /api/bookings` — List laboratory bookings
- `POST /api/bookings` — Create a new booking (with overlap check)
- `GET /api/reports` — List problem reports
- `POST /api/reports` — Create a new problem report
- `PUT /api/reports/[id]` — Update report status
- `DELETE /api/reports/[id]` — Delete a problem report

## Running Locally

### 1. Web & API (`web/`)

```bash
cd web
npm install
npx prisma generate
npm run dev