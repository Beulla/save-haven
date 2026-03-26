# How to Run HavenLearn

## Prerequisites
- Node.js installed
- MongoDB Atlas connection string (already provided)

## Step 1: Start the Backend

Open a terminal and run:

```bash
cd /home/rcaa/Desktop/save-haven/backend
MONGO_URI="mongodb+srv://beullarugero6_db_user:I1QknQ55x55e0XXd@cluster0.etrpna6.mongodb.net/havenlearn" PORT=5000 JWT_SECRET=changeme npm start
```

You should see:
```
Server running on port 5000
```

**Keep this terminal open!** The backend must stay running.

## Step 2: Start the Frontend

Open a **NEW terminal window** and run:

```bash
cd /home/rcaa/Desktop/save-haven/frontend-react
npm start
```

This will:
- Start the React development server
- Automatically open your browser to `http://localhost:3000`
- If it doesn't open automatically, go to that URL manually

**Keep this terminal open too!**

## Step 3: Use the Application

1. The frontend will open at `http://localhost:3000`
2. Click "Sign Up" to create an account
3. Choose your role (child, educator, social_worker, guardian, or admin)
4. Fill in the form and create your account
5. You'll be automatically logged in and see your role-specific dashboard

## Troubleshooting

### Backend won't start / "next is not a function" error
If you see this error, you need to downgrade Mongoose for Node 18:

```bash
cd /home/rcaa/Desktop/save-haven/backend
npm install mongoose@7 mongodb@5
npm start
```

### Frontend won't start
Make sure you're in the `frontend-react` directory and have run `npm install`:

```bash
cd /home/rcaa/Desktop/save-haven/frontend-react
npm install
npm start
```

### Can't connect to backend
- Make sure the backend is running (check Terminal 1)
- Make sure backend shows "Server running on port 5000"
- Check that MongoDB Atlas connection is working

## Stopping the Servers

- Press `Ctrl+C` in each terminal to stop the servers
- Always stop both before closing terminals
