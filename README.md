# TaskFlow

A MERN task dashboard built for the Frigga Cloud Labs software developer internship assessment.

## Problem and approach

A list of reminders makes it hard to tell what is urgent, what has started and what is finished. TaskFlow stores each task once in MongoDB. The dashboard counts tasks by status and lets you narrow the list without changing the totals.

- Create, read and edit tasks. Deleting a task requires confirmation.
- Search titles without matching case, combine status and priority filters, sort deadlines in either direction and reset the view.
- Use the sidebar to jump to one status. On smaller screens, open the menu in the top bar.
- See loading, empty, retry and save feedback. Missing deadlines sort last.

## Run locally

Use Node.js 22.18 or later on the 22.x line, npm, Git and a MongoDB Atlas cluster. Open the repository root in VS Code. The commands below use PowerShell.

1. Install the locked dependencies in both folders.

```powershell
npm.cmd ci --prefix server
npm.cmd ci --prefix client
```

2. In Atlas, create a database user with read/write access to the taskflow database. Allow your current IP in the cluster's network access settings. Copy the Node.js driver connection string.
3. If you cloned the repository, create the local configuration file.

```powershell
if (!(Test-Path server/.env)) { Copy-Item server/.env.example server/.env }
```

4. Edit `server/.env` locally. Replace the example with your Atlas URI, including the database name. URL-encode special characters in the username and password. Keep the URI out of the client, screenshots and Git.

```dotenv
MONGODB_URI=mongodb+srv://USER:PASSWORD@CLUSTER/taskflow?retryWrites=true&w=majority
PORT=5000
```

5. Start Express in one terminal. It waits for MongoDB before listening. Restart after editing the environment file.

```powershell
npm.cmd run dev --prefix server
```

6. Start Vite in another terminal and open the local address it prints, normally http://localhost:5173.

```powershell
npm.cmd run dev --prefix client
```

Vite forwards /api to http://127.0.0.1:5000. If you change PORT, set `$env:API_TARGET = 'http://127.0.0.1:YOUR_PORT'` in the client terminal before starting Vite. Visit http://127.0.0.1:5000/api/tasks to check the default API directly. An empty database returns [].

## Architecture and file guide

```text
client/
  index.html                HTML page containing the React root
  vite.config.js            React plugin and development API proxy
  src/
    main.jsx                Mounts React in the page
    App.jsx                 Exposes Dashboard as the root component
    pages/Dashboard.jsx     Loads tasks, counts statuses and handles mutations
    components/
      Navbar.jsx            Menu button, workspace name and local date
      Sidebar.jsx           Dashboard and status navigation
      StatsCard.jsx         Reusable count and icon
      TaskList.jsx          Filters, feedback and visible task rows
      TaskCard.jsx          One task, badges and action buttons
      TaskForm.jsx          Native dialog for add, edit and delete
    services/taskService.js Axios requests to Express
    options.js              Choices, filtering and sorting
    index.css               Shared CSS and responsive layouts
server/
  server.js                 Connects to MongoDB and starts HTTP
  app.js                    Express JSON parser, routes and errors
  config/db.js              Mongoose connection and startup timeout
  routes/taskRoutes.js      Maps HTTP methods and validates IDs
  controllers/taskController.js
                            Checks input and runs database queries
  models/Task.js            Schema, defaults, validation and timestamps
  middleware/errorMiddleware.js
                            Converts exceptions into JSON errors
  api.test.js               API and connection tests
  browser-check.js          End-to-end browser checks
```

### How to explain a save

1. React renders the form using the selected task or the defaults. The browser submits field values to Dashboard.
2. The Axios service chooses POST for a new task or PUT for an existing ID. Vite routes the request to Express during development.
3. Express parses JSON. The controller checks field names, types and calendar dates. Mongoose applies schema rules and writes to MongoDB.
4. The server returns the stored document. Dashboard uses that response to update React state. React renders fresh counts and applies the current filters. Creating a task clears filters so the new row is visible.
5. Refreshing the page runs GET again. The browser can reconstruct the list because MongoDB holds the saved documents.

Lucide supplies icons. CSS Grid lays out the cards and rows. Dates represent calendar days, stored at midnight UTC and displayed in UTC to prevent a timezone change from shifting the deadline.

## REST API

Send JSON with Content-Type application/json. A document includes _id, createdAt and updatedAt, managed by MongoDB and Mongoose.

| Method | Path | Success |
| --- | --- | --- |
| POST | /api/tasks | 201 with the new document |
| GET | /api/tasks | 200 with an array, newest first |
| GET | /api/tasks/:id | 200 with one document |
| PUT | /api/tasks/:id | 200 with the updated document. Supply one or more editable fields |
| DELETE | /api/tasks/:id | 200 with the deleted document |

Example POST body

```json
{
  "title": "Review the release checklist",
  "description": "Check the deployment steps",
  "priority": "High",
  "status": "Pending",
  "dueDate": "2027-01-10"
}
```

Title must contain 1–120 characters after trimming. Description allows up to 2,000 characters. Priority accepts Low, Medium (default) or High. Status accepts Pending (default), In Progress or Completed. Send dueDate as YYYY-MM-DD or null. GET returns an ISO timestamp for a saved date.

Errors have a message field. Expect 400 for invalid input, malformed JSON or an invalid ID, 404 for a missing document or route, 413 for oversized JSON and 500 for unexpected failures.

## Testing

```powershell
npm.cmd run lint --prefix client
npm.cmd run build --prefix client
npm.cmd test --prefix server
npm.cmd run check:browser --prefix server
```

The server tests start a temporary MongoDB process independent of Atlas. The first run downloads a MongoDB binary, approximately 600 MB on Windows. The API suite checks connection failure, CRUD, malformed input, blank titles, invalid dates, priorities and IDs, and missing tasks. The browser check requires Microsoft Edge and both dependency sets. It starts Vite and Express, creates temporary tasks, checks counts after reload, tests search, filters, sorting, editing and delete confirmation, and writes screenshots to docs/. Test data is discarded on shutdown.

For an Atlas smoke test, create a task, restart Express, refresh the page and verify the same task appears. Edit its status and check both affected counts. Delete the test task when finished.

## Screenshots

The browser check generates [desktop](docs/dashboard.png), [tablet](docs/tablet.png) and [mobile](docs/mobile.png) views using isolated test records.

## Code0 AI development experience

Codex assisted with implementation and testing. Code0 usage has not been verified. For the assessment, document a real Code0 session here, including the prompt, the suggestion you evaluated and how you checked it.

## Known limitations

- This is a single shared workspace without authentication. Keep it local until access controls are in place.
- The client loads all tasks and filters in memory. Large collections would benefit from pagination and server-side filtering.
- Other browsers see changes after refresh. There is no live synchronization.
- Production hosting must route /api to Express and serve the built client from client/dist. The Vite proxy is for development.

