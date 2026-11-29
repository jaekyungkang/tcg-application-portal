# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)

## Managing Application Form Questions (Frontend + Backend)

When adding/removing fields in the application form (`src/Pages/ApplicationPage.js`), also update the backend to persist them.

1) Frontend steps
- Add field to the `formData` state in `ApplicationPage.js`
- Add input UI (e.g., `<input>`/`<select>`/`<textarea>`) and bind to `formData`
- Ensure field is appended in `handleSubmit` (we iterate keys, so new fields get included automatically)
- If editing, update the view/edit page similarly (`src/Pages/ApplicationComponents/ApplicationViewEdit.js`)

2) Backend steps
- Update `backend/models/Application.js` (Mongoose schema) with the new field name and type
- Update `backend/routes/applications.js`:
  - In POST `/api/applications` payload mapping, include the field from `req.body`
  - In PUT `/api/applications/email/:email`, include it in `updateData`

3) Files to touch
- Frontend: `frontend/src/Pages/ApplicationPage.js` (+ optionally `ApplicationViewEdit.js`)
- Backend: `backend/models/Application.js`, `backend/routes/applications.js`

4) Validation and limits
- Enforce word/character limits in the frontend handlers
- Optionally add backend validation (Mongoose validators) if needed

5) Testing
- Restart backend if schema changes (`cd backend && npm start`)
- Submit a test application and verify in Associate portal

## Google sign-in on the hosted portal

Google sign-in uses a popup first. If the browser blocks it, a same-tab sign-in returns the user to their original application or admin action. The Vercel configuration proxies Firebase's `/__/auth/` helper on the portal's own origin so browsers can use first-party storage.

Before enabling the same-origin helper on a deployment:

1. In Firebase Authentication, authorize the deployed portal hostname.
2. In the project's Google OAuth web client, register `https://<portal-host>/__/auth/handler` as an authorized redirect URI.
3. Set the frontend build variable `REACT_APP_FIREBASE_AUTH_DOMAIN` to that same hostname and redeploy. For a different Firebase project, also update the helper destination in `vercel.json`.

These settings are specific to the deployed domain. Test a sign-in with popups and third-party storage blocked, then verify the Apply, View My Application and admin sign-in return paths. An extension that blocks all connections to Google or Firebase must allow the identity provider for sign-in to complete.

[Firebase's redirect configuration guide](https://firebase.google.com/docs/auth/web/redirect-best-practices)
