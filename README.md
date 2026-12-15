# Second Stage 🏆

## Project status

**This is a legacy project and is no longer in use.** Its functionality was migrated to a PHP and MySQL version:

[Current PHP/MySQL version](https://github.com/iegarcia/second-stage-php)

## Overview

Second Stage is a web platform for managing and evaluating submissions to the BritCham Argentina Sustainable Leadership Award. It was designed for administrators, judges, and auditors to manage users, evaluate initiatives and reports, view rankings, and export results.

## Main structure

```text
src/
  App.jsx
  App.css
  index.css
  main.jsx
  assets/
    img/
    js/
  components/
  context/
  errors/
  firebase/
  pages/
  services/
```

## How it works

### Authentication and roles

Users sign in with an email address and password. The authentication context (`AuthContext`) manages the signed-in user and their role: administrator, judge, or auditor.

The interface provides different sections according to the user's role:

- **Administrators:** control panel, judge and auditor management, rankings, and data exports.
- **Judges and auditors:** assigned evaluation forms and reports.

### Evaluations and forms

Judges can evaluate submissions in several categories:

- Initial initiative evaluation
- Sustainability reports
- Integrated reports
- Innovation in sustainability reporting

Each form has its own criteria and validation. Evaluation data and scores are stored in Firebase.

### Rankings, exports, and user management

Administrators can view category rankings and export results as PDF or Excel files. Judges can check evaluation statuses and view submission details.

Administrators can register judges and auditors and trigger email notifications. Users can change their passwords and update their information.

## Code organization

- **`App.jsx`:** application root, routes, and global contexts.
- **`main.jsx`:** React entry point.
- **`components/`:** reusable interface components, including alerts, modals, charts, and buttons.
- **`context/`:** shared authentication and application data.
- **`pages/`:** evaluation forms, administration, reports, and rankings.
- **`services/`:** Firebase access, exports, and integrations with external services.
- **`firebase/`:** Firebase client configuration.
- **`errors/`:** centralized error messages.
- **`assets/js/functions.js`:** shared helpers, validation, and constants.

## Data flow

1. A user signs in.
2. The application displays sections based on the user's role.
3. Judges complete evaluations, or administrators manage users and review results.
4. The application stores evaluation data in Firebase and retrieves submission data through the WordPress REST API.
5. Administrators can view rankings and export data.

## Main technologies

- React with Vite
- React Bootstrap
- Firebase Authentication and Cloud Firestore
- `xlsx` and `jspdf` for data exports

## Run locally

1. Install dependencies:

   ```sh
   npm install
   ```

2. Start the development server:

   ```sh
   npm start
   ```

3. Open the local URL shown by Vite, usually `http://localhost:5173`.
