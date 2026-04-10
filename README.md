# AI-Assisted Job Application Tracker

An AI-powered job application tracker built with **Next.js**, **TypeScript**, **Tailwind CSS**, **MongoDB**, and **NextAuth.js**. The app helps users store applications in a Kanban workflow, parse job descriptions with AI, and generate resume bullet suggestions tailored to each role.

## Project Overview

This project was built for an intern task focused on job application tracking and AI-assisted form filling. Users can register, log in, create applications, and move them through the stages of a hiring pipeline:

- Applied
- Phone Screen
- Interview
- Offer
- Rejected

The dashboard supports creating, editing, deleting, and dragging applications between stages. The AI parser reads a pasted job description and returns structured fields such as company, role, location, seniority, skills, salary range, and resume suggestions.

## Features

- Email/password authentication with NextAuth and JWT sessions.
- Protected dashboard and API routes for logged-in users.
- Kanban board with five hiring stages.
- Drag-and-drop status updates.
- AI job description parsing with structured JSON output.
- Resume bullet suggestions generated from the job description.
- Application details including JD link, notes, date applied, and optional salary range.
- Loading, empty, and error states for the main user flows.

## Tech Stack

- Next.js 15
- TypeScript
- Tailwind CSS
- MongoDB with Mongoose
- NextAuth.js
- OpenAI via LangChain
- Gemini service included as an alternative parser implementation

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/krishnakumbhaj/Internshala--khurana-technology-.git
cd Internshala--khurana-technology-
```

### 2. Create environment variables

Create a `.env` file in the project root and add the required values.

You can also copy `.env.example` and fill in the values you need.

### 3. Install dependencies

```bash
npm install
```

### 4. Run the development server

```bash
npm run dev
```

The app will run locally on the default Next.js development port.

## Environment Variables

Required for the current codebase:

```dotenv
MONGODB_URI=
NEXTAUTH_SECRET=
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
```


```

## How It Works

1. A user signs up or logs in with email and password.
2. The dashboard loads the user’s applications from MongoDB.
3. New applications can be created manually or populated from an AI-parsed job description.
4. The AI service returns structured data that fills the form fields automatically.
5. Applications can be edited, deleted, or dragged across Kanban stages.
6. Resume suggestions are generated for the selected role and shown alongside the parsed application data.

## Important Routes

- `/` - Landing page and product overview.
- `/sign-in` - Login page.
- `/sign-up` - Registration page.
- `/dashboard` - Main application tracker.
- `/api/applications` - Application CRUD endpoints.
- `/api/ai/parse-jd` - AI parsing endpoint for job descriptions.

## Implementation Notes

- Authentication uses NextAuth credentials sign-in with JWT sessions.
- MongoDB connection logic lives in a shared database helper.
- AI parsing is kept in a service layer instead of route handlers.
- The active parser route currently uses OpenAI, while a Gemini service is available in the codebase for swapping providers.
- The UI is structured around reusable components and shared state for loading and notifications.

## Build and Check

```bash
npm run build
npm run lint
```

## Security Notes

- Never commit your `.env` file.
- Keep API keys and secrets local to your environment.
- Use `.env.example` as the template for the required variables.

## Submission Notes

If you are submitting this project for review, make sure the repository includes:

- A `README.md` with setup instructions and project explanation.
- A `.env.example` file with the required variables.
- A configured MongoDB database.


---
