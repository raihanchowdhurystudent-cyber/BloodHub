# BloodHub

[![License: MIT](https://img.shields.io/badge/License-MIT-red.svg)](./LICENSE)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

**BloodHub** is a responsive campus blood bank management web application for connecting donors, recipients, and coordinators in real time.

## Features

- **Live Donors Directory**: Searchable donor directory with blood group filtering, availability status, and one-tap direct contact (Phone Call, WhatsApp, Gmail, and Social Media with auto-filled urgent messages).
- **Personal Donor Profiles**: Signed-in members maintain their own donor profile, contact channels, and availability toggle without interfering with other records.
- **Role-Based Admin Dashboard**: Restricted system administrator panel for managing donors, blood stock units, and urgent patient requests (add, edit, update status, delete).
- **Blood Inventory Tracker**: Live tracking for all 8 blood groups (`A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+`, `O-`) with capacity gauges and low-stock alerts.
- **Urgent Recipient Requests & Alerts**: Post emergency requests, match compatible donors, and broadcast instant alert banners.
- **3D Hematology Viewer**: Interactive Three.js visualizer showcasing red blood cells, hemoglobin subunits, and leukocytes.
- **6 UI Design Styles & 6 Color Palettes**:
  - **UI Design Styles**: Glassmorphism, Liquid, Neu Claymorphism, Neo Brutalism, Comic UI, and Terminal UI — switchable directly from the floating navbar icon or the Appearance Studio modal.
  - **Color Palettes**: Dark Red, Midnight Black, Classic Green, Light Aqua, Warm Brown, and White Cream / Light Yellow.
- **Floating Fluid Navbar & Scroll Controls**: Auto-hiding navbar with integrated search, plus quick scroll-to-top and scroll-to-bottom controls.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4
- **3D Graphics**: Three.js
- **Icons & Motion**: Lucide React, Motion
- **Auth & Cloud Sync**: Cloud database & authentication + optional Google Sheets sync via Apps Script

## Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/raihanchowdhurystudent-cyber/BloodHub.git
   cd BloodHub
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   Copy `.env.example` to `.env` and fill in your own project values.

4. **Run locally**
   ```bash
   npm run dev
   ```

5. **Build for production**
   ```bash
   npm run build
   ```

## License

This project is licensed under the **MIT License** — see the [LICENSE](./LICENSE) file for details.
