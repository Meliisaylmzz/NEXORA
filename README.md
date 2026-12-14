# NEXORA

**A Modern Business & Project Management Platform**

NEXORA is a business management platform designed to help teams organize projects, manage tasks, coordinate team members, automate workflows, and generate reports through a centralized interface.

## Features

- **User Authentication** – Secure registration, login, and session management.
- **Project Management** – Create and manage projects, track progress, deadlines, and clients.
- **Task Management** – Organize tasks, priorities, due dates, and completion status.
- **Team Management** – Manage team members, roles, departments, and statuses.
- **Workflow Management** – Create and manage automated workflow configurations.
- **Reports** – Create and organize business reports.
- **Analytics Dashboard** – View business information through a centralized dashboard.
- **User Data Isolation** – Associate business records with individual user accounts.

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- Prisma ORM 7
- SQLite
- JWT-based authentication
- bcryptjs
- jose

## Getting Started

### Prerequisites

- Node.js
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Meliisaylmzz/NEXORA.git
cd NEXORA
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root.

Add the following variables:

```env
DATABASE_URL="file:./dev.db"
AUTH_SECRET="your-secure-random-secret"
```

Generate a secure authentication secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Replace the example secret with the generated value.

**Never commit your `.env` file or expose your authentication secret.**

### 4. Set up the database

```bash
npx prisma migrate dev
npx prisma generate
```

### 5. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

## Project Structure

```text
NEXORA/
├── app/
│   ├── analytics/
│   ├── api/
│   │   └── auth/
│   ├── components/
│   ├── lib/
│   ├── login/
│   ├── projects/
│   ├── register/
│   ├── reports/
│   ├── settings/
│   ├── tasks/
│   ├── team/
│   └── workflows/
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── .gitignore
├── package.json
└── README.md
```

## Security

NEXORA includes password hashing, HTTP-only session cookies, JWT-based authentication, and user-scoped data access in its business APIs.

Environment secrets and local database files are excluded from version control.

## Project Status

NEXORA is an actively developed project. Features and improvements are being added as development progresses.

## Author

**Melisa**

GitHub: [@Meliisaylmzz](https://github.com/Meliisaylmzz)

---

Built with Next.js, TypeScript, Prisma, and SQLite.