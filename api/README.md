# Lab equipment loans API

Express and SQLite. Nabeel Ahmad, FA23-BCS-140, variant 0 (lab equipment / loan).

`npm install`, then `npm start`. It listens on http://localhost:4000 and creates `campus-loans.db` with demo data.
`npm test` runs the API tests.

Test users, all with the password `pass1234`: `student1`, `student2`, `staff1`, `admin1`.

## /api/v1 (final exam contract)

| Method and path | Who | Notes |
|---|---|---|
| POST `/auth/login` | everyone | `username`, `password`. Returns `accessToken` and `user` with `role` |
| GET `/resources?page=&limit=&q=` | everyone | Also takes `category`. Returns `data` and `meta` |
| GET `/resources/:id` | everyone | 404 if not found |
| POST `/bookings` | student | `resourceId`, `quantity`, `purpose`, `dueDate`. 201, 409 or 422 |
| GET `/bookings/mine` | student | |
| PATCH `/bookings/:id/status` | staff | `status`. Forward only, otherwise 409 |
| GET `/bookings` | staff | Added for the staff page |
| GET `/health` | everyone | |

Status order: `pending`, `confirmed`, `completed`. A loan can be `cancelled` until it is completed.

## What was added to the midterm project

- The `/api/v1` routes above. The midterm API had none of them.
- Public browsing with paging and search. The midterm list needed a login and returned everything.
- 422 answers that name each wrong field, and a readable message with every 409.
- Return date and purpose on a loan. Category, description and location on equipment.
- Hashed passwords (they were stored as plain text), and no signing key in the code.
- Taking units and writing the loan happen in one transaction, so two students cannot get the last unit.
- JSON logs with a correlation id, a health check and automated tests.

The midterm routes (`/auth/login`, `/labequipments`, `/loans`) and the Socket.IO events still work as described in
`docs/CHANGES.docx`. Passwords changed to `pass1234`, as the final asks.
