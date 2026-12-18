# Student Admission & Document Management API

RESTful API built to manage new student registration, authentication, PDF document uploads, and administrative validation workflows.

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Language:** TypeScript / JavaScript
- **Database:** MongoDB (Mongoose ODM)
- **Authentication & Security:** JWT (JSON Web Tokens), bcrypt
- **File Handling:** express-fileupload

## Key Features

- **Role-Based Authentication:** Secure registration and login for applicants and administrators using encrypted passwords (`bcrypt`) and token-based middleware (`JWT`).
- **Document Management:** Restricted PDF file upload per user with dynamic directory generation and status tracking (`pending`, `approved`, `rejected`).
- **Admin Validation & Announcements:** Endpoints for administrators to review uploaded files, update verification statuses, and publish admission announcements.

## API Endpoints Overview

| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/users/create` | Register a new applicant | Public |
| `POST` | `/api/users/login` | Authenticate user and return JWT | Public |
| `POST` | `/api/file/upload` | Upload applicant PDF documents | Private (Applicant) |
| `PUT` | `/api/file/verify-file/:id` | Approve or reject uploaded documents | Private (Admin) |
| `GET` | `/api/post` | Retrieve published announcements | Private |
| `POST` | `/api/post/` | Create a new announcement | Private (Admin) |


## Installation & Local Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/JessicaSerra
   cd backend-gestion-estudiantes
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Run the server:**
   ```bash
   node index.js
   ```
   *(If running from compiled TypeScript output, use `node dist/index.js`)*
