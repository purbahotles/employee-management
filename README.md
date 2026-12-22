# Employee Management

A responsive employee management backoffice built with Angular 18 and Bootstrap 5. The application uses hard-coded employee data and browser session state, so it does not require a backend or database.

## Features

- Functional login page
- 120 dummy employee records
- AND-based name and status searching
- Sorting and configurable paging
- Add employee form with required and format validation
- Searchable list of 10 employee groups
- Employee detail page with Indonesian Rupiah formatting
- Preserved list search and pagination state
- Responsive desktop and mobile layouts

## Pages and required actions

The application has four pages, meeting the requirement of at least four:

1. **Login** — `/login`
2. **Employee list** — `/employees`
3. **Add employee** — `/employees/add`
4. **Employee detail** — `/employees/:id`

The employee list includes **Edit** and **Delete** dummy action buttons. They do not modify or remove employee data; they display a notification instead: Edit uses yellow and Delete uses red.

## Demo account

- Username: `admin`
- Password: `admin123`

## Environment

- Node.js 20.11.1 or newer
- npm 10 or newer
- Angular 18 with Angular CLI 18.2 (installed locally by npm)
- Bootstrap 5.3.9 and ngx-bootstrap 18.1.3

## Run locally

From the project root, install the dependencies and start the development server:

```bash
npm install
npm start
```

No global Angular CLI installation is required. Once the server is ready, open `http://localhost:4200/`.

## Production build

```bash
npm run build
```

The browser build output is generated in `dist/employee-management/browser`.
