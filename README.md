# Users Management (Frontend)

[![CI](https://github.com/bassanttarek142/users-management-frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/bassanttarek142/users-management-frontend/actions/workflows/ci.yml)
[![Deploy](https://github.com/bassanttarek142/users-management-frontend/actions/workflows/deploy.yml/badge.svg)](https://github.com/bassanttarek142/users-management-frontend/actions/workflows/deploy.yml)
![Angular](https://img.shields.io/badge/Angular-18-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?logo=typescript&logoColor=white)

A users management dashboard for an online exam platform. Admins can list, search, filter, create, edit, import, activate and deactivate users, and each user can hold one or more roles (examinee, item creator, reviewer, and so on).

**[Live demo](https://bassanttarek142.github.io/users-management-frontend/)**: the demo runs on made-up data kept in memory, so try anything; a page reload resets it.

![Users table](docs/screenshots/users-list.png)

## About

I built this during my **full-stack internship at Qorrect**, an exam management platform. The task was to rebuild the platform's _Users_ module:

- **Frontend** (this repository): Angular 18
- **Backend**: an ASP.NET Core Web API (.NET 10, EF Core, SQL Server), see [users-management-backend](https://github.com/bassanttarek142/users-management-backend)

The frontend currently uses demo data that has the same shape as the API's users, so it runs without a server.

## Features

- **Users table** with Active and Deactivated tabs and a count on each tab
- **Filters** by name or email, gender, role and verification status, with a live "Showing X of Y" count
- **Bulk actions**: select all or some users, then activate or deactivate them in one go
- **Row menu**: view details, edit, activate or deactivate
- **Create and edit** with a reactive form:
  - Required fields, email format, and a unique email check
  - Mobile number pattern
  - At least one role. _Examinee_ cannot be combined with other roles
  - Password and confirmation must match. Passwords can also be generated with `crypto.getRandomValues`, or left to the system
  - Photo upload with a preview, plus file type and size checks
- **User details** page
- **CSV import**: see the [sample file](public/sample-users.csv). Invalid rows and existing emails are skipped and reported
- **Accessible**: labelled inputs, buttons for every action, ARIA roles for the table and menus, keyboard support (Escape closes menus)
- **Server-side rendering** with prerendered routes and client hydration

| Filters, bulk selection and row menu                                       | Form validation                                               |
| -------------------------------------------------------------------------- | ------------------------------------------------------------- |
| ![Filters and bulk actions](docs/screenshots/filters-and-bulk-actions.png) | ![Form validation](docs/screenshots/user-form-validation.png) |
| **Examinee-only role rule**                                                | **User details**                                              |
| ![Examinee rule](docs/screenshots/user-form-examinee-rule.png)             | ![User details](docs/screenshots/user-details.png)            |

## Tech stack

- **Angular 18**: standalone components, signals, the new control flow (`@if`, `@for`), reactive forms, lazy-loaded routes, SSR with `@angular/ssr`
- **TypeScript** in strict mode
- **Bootstrap 5** (reboot and grid only) and **Font Awesome 6** (solid icons)
- **Jasmine and Karma** for unit tests
- **Prettier** for formatting
- **GitHub Actions** for CI and for deploying to GitHub Pages

## Getting started

You need **Node.js 18.19+, 20.11+ or 22**.

```bash
git clone https://github.com/bassanttarek142/users-management-frontend.git
cd users-management-frontend
npm ci
npm start
```

Then open <http://localhost:4200>.

### Scripts

| Command             | What it does                                                                 |
| ------------------- | ---------------------------------------------------------------------------- |
| `npm start`         | Development server with live reload                                          |
| `npm run build`     | Production build (browser and server bundles, prerendered routes) in `dist/` |
| `npm run serve:ssr` | Serves the production build with server-side rendering on port 4000          |
| `npm test`          | Unit tests in watch mode                                                     |
| `npm run test:ci`   | Unit tests once in headless Chrome, with a coverage report in `coverage/`    |
| `npm run format`    | Formats the code with Prettier (`format:check` only checks)                  |

## Project structure

```text
src/app/
├── core/                    # App-wide pieces, used once
│   ├── site-header/         # Top bar: menu button, wordmark, signed-in user
│   ├── sidebar/             # Collapsible navigation (opens on hover or when pinned)
│   ├── toast/               # Confirmation messages after an action
│   └── layout.service.ts    # Whether the sidebar is pinned open
├── shared/                  # Small reusable components
│   ├── avatar/              # Initials or photo, with a stable color
│   └── page-header/         # Sticky page title with action buttons
└── users/                   # The Users feature (lazy-loaded)
    ├── users.routes.ts
    ├── user.model.ts        # User type, Gender, roles and their labels
    ├── users.service.ts     # In-memory store exposed as signals
    ├── user-utils.ts        # Filtering, CSV parsing, password generation
    ├── mock-users.ts        # Demo data (made-up people on example.com)
    ├── users-page/          # Header, Import / Create buttons, tabs
    ├── user-list/           # The table, for both tabs
    ├── user-filters/        # The filter bar
    ├── user-form/           # Create and edit
    └── user-details/        # One user's details
```

### How it fits together

- **One source of truth.** `UsersService` keeps the users in a signal and exposes `activeUsers` and `deactivatedUsers` as computed signals. Pages only read those signals and call the service's methods, so deactivating a user moves them to the other tab everywhere at once.
- **One list for both tabs.** The `active` and `deactivated` routes both render `UserListComponent`. The route's `data` passes the status in as an input through `withComponentInputBinding()`, and the same mechanism passes `:id` into the form and the details page.
- **Logic outside components.** Filtering, CSV parsing and password generation are plain functions in `user-utils.ts`, which keeps them easy to test.
- **SSR-safe.** Avatar colors come from the user id instead of `Math.random()`, so the server and the browser render the same HTML. Browser-only APIs run only in event handlers.

## Testing and CI

The project has 54 unit tests covering the service, the utilities and every component, with about 90% statement coverage. On every push and pull request, [CI](.github/workflows/ci.yml) checks formatting, runs the tests and builds the app. Every push to `master` [deploys](.github/workflows/deploy.yml) the app to GitHub Pages.

## Roadmap

- Connect to the [backend API](https://github.com/bassanttarek142/users-management-backend) instead of the demo data, and use its server-side paging for large user lists
- Arabic translation with right-to-left layout (the language menu is a placeholder for now)

## Author

**Bassant Tarek**: [GitHub](https://github.com/bassanttarek142)
