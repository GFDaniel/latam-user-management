# Frontend Engineer Challenge

## Overview

Welcome to the Frontend Engineer Application Challenge. In this challenge, you will demonstrate your skills in modern frontend development with Angular, component architecture, state management, and API integration.

## Problem

You will develop a Single Page Application (SPA) that consumes a RESTful User Management API and exposes complete CRUD (Create, Read, Update, Delete) operations through a clean, responsive UI.

The application should manage user data with the following attributes:

| Field | Description |
|---|---|
| `id` | Unique identifier for each user |
| `username` | User's unique username |
| `email` | User's email address |
| `first_name` | User's first name |
| `last_name` | User's last name |
| `role` | User role (`admin`, `user`, `guest`) |
| `created_at` | Timestamp when the user was created |
| `updated_at` | Timestamp when the user was last updated |
| `active` | Boolean indicating if the user is active |

## Challenge Context

In today's digital landscape, the user-facing layer of an application is the first thing customers experience. A well-architected frontend is critical for usability, performance, accessibility, and long-term maintainability.

As a Frontend Engineer, you've been tasked with building a user management web application that will be used by internal admins of a growing platform.

The UI should provide a clean and intuitive interface for listing, searching, creating, updating, and deactivating user profiles, while ensuring accessibility, responsiveness, and resilience against API/network errors.

Beyond just functionality, we're interested in seeing your approach to component architecture, state management, code organization, and how you collaborate with AI tools throughout the process.

This challenge is designed to showcase not only your technical abilities but also your understanding of production-ready frontend development.

---

## Frontend Development

Develop a SPA with Angular.

### User Management Features

Implement views and components for all CRUD operations on users:

- List view with pagination, search, and filtering by role / active.
- Detail view for a single user.
- Create / Edit form using Angular Reactive Forms with validation.
- Confirmation flow for destructive actions such as deactivate or delete.

### API Consumption

Consume a RESTful User Management API via Angular's `HttpClient`.

All HTTP calls must go through a typed service layer.

Do not use `fetch` or direct `HttpClient` calls inside components.

Implement an `HttpInterceptor` for:

- Base URL.
- Auth token, if applicable.
- Centralized error handling.

### State Management

Implement state management for the users domain.

You may use one of the following approaches:

- NgRx.
- NgRx Signals.
- Akita.
- Service-based store with `BehaviorSubject`.
- Service-based store with Angular Signals.

Document and justify your choice in the `README.md`.

### Client-Side Validation

Implement client-side validation that mirrors the API contract:

- `email` must be a valid email.
- `username` is required.
- `username` must have a minimum length.
- `username` must not contain spaces.
- `role` must be one of: `admin`, `user`, `guest`.

### Error Handling and User Feedback

Implement proper error handling and user feedback:

- Loading states.
- Empty states.
- Error states for every async view.
- Toast / snackbar for success and failure.
- Form-level and field-level error messages.

### Routing and Design

Implement routing with lazy-loaded feature modules and route guards.

Apply a consistent design system. You may use:

- Angular Material.
- PrimeNG.
- Tailwind CSS.

The UI must be responsive across:

- Mobile.
- Tablet.
- Desktop.

The UI must meet WCAG 2.1 AA basics:

- Labels.
- Focus states.
- Contrast.
- Keyboard navigation.

### Repository

Publish the source code to a public GitHub repository with a clear commit history.

---

## Recommended API to Consume

You do not need to build the backend.

We recommend using one of these public mock APIs. Pick the one that best fits your approach.

### DummyJSON

Recommended option:

```txt
https://dummyjson.com/users
```

The data shape is the closest to the schema in this challenge. It includes:

- `id`
- `username`
- `email`
- `firstName`
- `lastName`
- `role`
- Pagination
- Search
- `limit` / `skip` query params

It supports simulated:

- `POST`
- `PUT`
- `PATCH`
- `DELETE`

The server will respond as if the change happened, but it will not persist it. You can keep an in-memory store on top of it to simulate persistence during the session.

### Reqres

```txt
https://reqres.in/api/users
```

Simpler API. Includes pagination and simulated CRUD responses.

Good if you want to focus on the UI rather than the data shape.

### JSONPlaceholder

```txt
https://jsonplaceholder.typicode.com/users
```

Classic mock API.

It lacks `role` and `active`, so you will need to derive or mock those fields client-side.

### Build Your Own Mock

You may also use:

- `json-server`
- MSW

This is useful if you want full control over persistence and the exact schema.

Whichever API you choose, document your choice in the `README.md` and explain how you handled any field that was missing in the response, for example:

- Faking `created_at`.
- Deriving `active`.
- Mapping `firstName` to `first_name`.

---

## Requirements

You must use Angular version 17 or higher.

Standalone components and the modern control flow syntax are encouraged:

```html
@if (...) {
  ...
}

@for (...) {
  ...
}
```

The project must be generated and managed with the Angular CLI.

Use TypeScript strict mode:

```json
{
  "strict": true
}
```

Provide a `README.md` with:

- How to install the project.
- How to run it locally.
- How to build it for production.
- Which API you chose to consume.
- How to configure the API base URL.
- Screenshots or a short GIF of the main flows.
- Examples of how each view consumes each endpoint.

Additional requirements:

- Provide a configuration mechanism for the API URL via `environment.ts`.
- Write clean, maintainable code with proper comments and meaningful names.
- Follow the Angular style guide.
- Follow SOLID principles in services.
- Include at least basic logging functionality, for example a `LoggerService` that wraps `console` and can be silenced in production.
- Add unit tests, with a minimum of three unit tests for the services or files considered most important.
- Maintain good Git traceability throughout the development process.
- The production build should be optimized:
  - AOT.
  - Tree-shaking.
  - Lazy routes.

---

## AI-Assisted Development

AI-assisted development is required.

We assume you will use AI coding assistants such as:

- GitHub Copilot.
- Cursor.
- Claude Code.
- ChatGPT.
- Other similar tools.

This is expected and encouraged.

What we want to evaluate is how you collaborate with AI:

- Your ability to direct it.
- Your ability to review its output critically.
- Your ability to own the final result.

You are required to deliver the following alongside your code.

---

## AI_USAGE.md

Create an `AI_USAGE.md` file at the root of the repository.

It must include:

### Tools Used

Mention which AI assistants or models you used and for what.

Example:

```md
Cursor with Claude Sonnet 4.5 for scaffolding components.
ChatGPT for unit tests.
```

### Estimated AI Contribution

Provide a rough percentage per area:

- Architecture.
- Components.
- Services.
- Tests.
- CI/CD.

### Where AI Helped Most

Provide 2–3 concrete examples with:

- A short before/after explanation.
- Or a link to the relevant commit/file.

### Where AI Got It Wrong

Provide 2–3 concrete examples of:

- Incorrect output.
- Hallucinated output.
- Suboptimal output.

Explain how you identified the problem and how you fixed it.

### Decisions Made Without AI

Include at least 2 architectural or product decisions you made yourself and why.

Example:

```md
I chose a service-based store over NgRx because the domain is small and the team is small.
```

### Prompting Strategy

Add a short paragraph explaining:

- How you structured your prompts.
- What context you provided.
- How you iterated.
- When you chose to write code by hand instead.

---

## Prompts Folder

Create a `/prompts/` folder with the most relevant prompt sessions saved as Markdown files.

Between 3 and 6 files is enough.

Each file should contain:

- A short title.
- The goal of the session.
- The actual prompt or prompts you sent.
- A summary of what you accepted.
- A summary of what you discarded.
- A summary of what you modified.

We are not looking for full transcripts.

We want curated examples that show your thought process.

---

## Code Ownership Check

Be ready, in a follow-up interview, to walk us through any file in the repository and explain:

- Why the code is the way it is.
- What alternatives you considered.
- What would break if a specific line changed.

Code you cannot defend is code that hurts your evaluation, regardless of who wrote it.

---

## What We Are Not Evaluating

We are not evaluating:

- Whether you used AI.
- How much you used AI.
- Which AI tool you picked.

Using AI heavily is fine.

Pretending you did not use AI is not.

---

## Bonus

Optional, but valued:

- Internationalization with at least English and Spanish.
- Dark mode toggle persisted in `localStorage`.
- Server-side pagination with debounced search.
- Optimistic updates with rollback on API failure.
- Skeleton loaders instead of spinners.
- A small Storybook with reusable presentational components.
- Husky + lint-staged + ESLint + Prettier configured.
- An end-to-end test flow with Cypress or Playwright.

Example E2E flow:

```txt
create user → see it in the list → edit it → deactivate it
```

---

## Evaluation Criteria

Your submission will be evaluated based on the following criteria:

### Code Quality

Readability, organization, TypeScript usage, and adherence to the Angular style guide.

### Component Architecture

Smart vs. presentational components, reusability, and proper separation of concerns.

### State Management

Correctness, predictability, and justification of the chosen approach.

### Data Handling

Effective form and API validation, error handling, and HTTP layer abstraction.

### UX & Accessibility

Responsive design, loading/empty/error states, keyboard navigation, and ARIA usage.

### Documentation

Clear and complete `README.md` and inline documentation.

### Repository Hygiene

Meaningful commit history, sensible folder structure, no committed secrets or build artifacts.

### AI Collaboration

Quality of `AI_USAGE.md` and `/prompts/`, ability to articulate what AI did well and where it failed, and demonstrated ownership of the final code.

### Overall Functionality

The app works as expected for all CRUD operations when run locally from a fresh clone.

---

## Submission Instructions

To submit your challenge, you must do a `POST` request to:

```txt
https://advana-challenge-check-api-cr-k4hdbggvoq-uc.a.run.app/frontend-engineer
```

Example request body:

```json
{
  "name": "Juan Perez",
  "mail": "juan.perez@example.com",
  "github_url": "https://github.com/juanperez/fe-challenge.git"
}
```

Send the request only once.

If your request was successful, you will receive this message:

```json
{
  "status": "OK",
  "detail": "your request was received"
}
```

> We recommend sending the challenge even if you did not manage to finish all the parts.
