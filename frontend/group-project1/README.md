# ModernTech HR System

Frontend-only HR management prototype for the Module 1 core project case study.

## Project Overview

This Vue and Bootstrap application demonstrates how ModernTech Solutions could centralize HR workflows in a single web interface. The project uses dummy data and client-side logic only, which matches the Module 1 brief.

The prototype includes:

- employee management with editable mock records
- payroll processing and downloadable PDF payslips
- time-off requests with approve and deny actions
- attendance tracking with automatic attendance updates for approved leave
- employee performance reviews
- mock authentication with hardcoded demo credentials

## Demo Login

- Email: `hr.admin@moderntech.local`
- Password: `Admin@123`

## Dummy Data Approach

All data is stored in `localStorage` so the app behaves like a working proof of concept without any backend:

- employees
- attendance records
- leave requests
- review entries
- mock auth session

If you want to reset the demo data, clear the browser `localStorage` for the app and refresh.

## Project Setup

```sh
npm install
```

```sh
npm run dev
```

```sh
npm run build
```

## Tech Stack

- Vue 3
- Vue Router
- Bootstrap 5
- jsPDF

## Module 1 Alignment

This project was structured around the Module 1 requirements:

- user-friendly interface for HR staff
- responsive frontend implementation
- dummy data and client-side interactions
- payroll automation demonstration
- digital payslip generation
- time-off and attendance workflow
- mock authentication bonus feature
