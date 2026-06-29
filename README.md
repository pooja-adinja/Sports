# Local Sports & Indoor Games Partner Finder Platform

## How to Run the Application

The application is composed of two parts: a **Next.js Frontend** and a **Node.js/Express Backend**. 

### The Easiest Way to Start (Windows)
1. Open PowerShell in this root directory (`C:\Local_Sports_&_Indoor_Games_Partner_Finder_Platform`).
2. Run the start script:
   ```powershell
   .\start-app.ps1
   ```
This will open two new terminal windows—one running the backend API on port `5000` and one running the frontend on port `3000`. You can then visit `https://13.51.161.117:3000` in your browser.

---

### Starting Manually
If you prefer to start them manually or the script doesn't work:

**1. Start the Backend:**
```powershell
cd backend
npm run dev
```

**2. Start the Frontend (in a new terminal):**
```powershell
cd frontend
npm run dev
```

---

## Database Configuration

**By default, the backend runs an "In-Memory" MongoDB database** using `mongodb-memory-server`. This ensures the app works immediately without you needing to configure a database.
*Note: Because it is in-memory, user accounts and play requests will be cleared every time you stop the backend server.*

**To use a REAL persistent MongoDB database:**
1. Install [MongoDB Community Server](https://www.mongodb.com/try/download/community) on your machine, or create a free cloud cluster on [MongoDB Atlas](https://www.mongodb.com/atlas/database).
2. Open `backend/config/db.js` and modify the connection logic to use your `.env` connection string:
   ```javascript
   const connectDB = async () => {
     try {
       // Replace the MemoryServer logic with this:
       const conn = await mongoose.connect(process.env.MONGO_URI);
       console.log(`MongoDB Connected: ${conn.connection.host}`);
     } catch (error) { ... }
   }
   ```
3. Update `backend/.env` with your `MONGO_URI`.
