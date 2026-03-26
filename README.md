## HavenLearn

**HavenLearn** is a child-centered platform for learning recovery, emotional support, and safe reporting for vulnerable children.

### Backend (API + MongoDB)

- **Install dependencies**
  - `cd /home/rcaa/Desktop/save-haven/backend`
  - `npm install`
- **Configure MongoDB**
  - Make sure MongoDB is running locally or use a MongoDB Atlas connection string.
  - Set the environment variables before starting the server, for example:

```bash
export MONGO_URI="mongodb://localhost:27017/havenlearn"
export PORT=5000
export JWT_SECRET="changeme"
npm start
```

- **Health check**
  - Open `http://localhost:5000/api/health`
  - You should see a JSON response with `"db": "connected"` when MongoDB is reachable.

### Frontend (child-friendly web UI)

- Files are in the `frontend` folder.
- To open the app, start a simple static server or open `frontend/index.html` directly in a browser.
  - Example using Python:

```bash
cd /home/rcaa/Desktop/save-haven/frontend
python3 -m http.server 4173
```

- Then visit `http://localhost:4173` in your browser while the backend is running on port `5000`.

### Main features mapped to SRS

- **User registration and login with roles**: children, educators, social workers, guardians, admin.
- **Child profile creation** for child accounts.
- **Learning modules**: educators can create modules, children can list them by grade.
- **Reporting system**: children can submit anonymous or non-anonymous safety reports.
- **Messaging**: simple messaging between users by user id.
- **Progress tracking**: children can view their progress records.

