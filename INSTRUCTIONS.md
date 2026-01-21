# Getting Started

Thank you for reviewing this submission! Below you'll find everything needed to get the application up and running on your local machine.

## What You'll Need

Before starting, please ensure you have **Node.js** installed (version 18 or higher). You can verify your installation by running:

```bash
node --version
```

If you don't have Node.js installed, you can download it from [nodejs.org](https://nodejs.org/).

---

## Running the Application

I've set this up to be as straightforward as possible. Here's how to get started:

### Step 1: Navigate to the Project

```bash
cd "clean fanatics"
```

### Step 2: Install Dependencies

First, install the root workspace dependencies:
```bash
npm install
```

Then install the backend dependencies:
```bash
cd server
npm install
cd ..
```

And finally, the frontend dependencies:
```bash
cd client
npm install
cd ..
```

### Step 3: Start the Application

From the project root, simply run:
```bash
npm run dev
```

This command will start both the backend and frontend simultaneously:
- Backend API runs on `http://localhost:5000`
- Frontend interface runs on `http://localhost:3000`

### Step 4: View in Browser

Once both servers are running, open your browser and go to:
```
http://localhost:3000
```

You should see the application load with demo data already populated, so you can start exploring right away.

---

## Exploring the Application

The interface is organized into three tabs, each representing a different user role:

**Customer Tab**  
Here you can create new service bookings and view existing ones. Try creating a booking with the "Auto-assign provider" option to see the automatic provider assignment in action.

**Provider Tab**  
This shows the provider's view of assigned jobs. You can accept or reject bookings, start jobs, and mark them as complete. This demonstrates the full provider workflow.

**Admin Tab**  
The admin view shows all bookings in the system with powerful override capabilities. Admins can manually assign providers, change any booking status (even invalid transitions), and view detailed statistics.

The database comes pre-seeded with demo data so you can test everything immediately:
- 1 customer (Customer 1)
- 3 providers (Provider 1, 2, and 3)
- 1 admin user
- 5 different cleaning services

Feel free to create bookings, assign providers, and explore all the state transitions and error handling scenarios.

---

## Alternative Setup (Optional)

If you'd prefer to run the frontend and backend in separate terminal windows for easier debugging:

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd client
npm run dev
```

Both approaches work identically; it's just a matter of preference.

---

## Troubleshooting

**If you see a "port already in use" error:**  
This means another application is using port 3000 or 5000. Please stop any other development servers and try again.

**If you encounter database-related errors:**  
You can reset the database by deleting the file and restarting:
```bash
rm server/database.sqlite
npm run dev
```
The database will automatically recreate itself with fresh demo data.

**If you see TypeScript compilation errors:**  
This usually means dependencies weren't installed correctly. Try reinstalling:
```bash
npm install
cd server && npm install && cd ..
cd client && npm install && cd ..
```

---

## Stopping the Application

When you're done testing, simply press `Ctrl + C` in the terminal where the application is running.

---

## Additional Notes

The application demonstrates a complete booking lifecycle with:
- State machine validation for booking transitions
- Event logging for complete audit trails
- Error handling for edge cases (cancellations, rejections, no-shows)
- Admin override capabilities for manual intervention
- Retry logic for failed provider assignments

I hope this provides a clear picture of my approach to building production-ready systems with proper state management and error handling. Please don't hesitate to reach out if you have any questions or encounter any issues getting the application running.

Thank you for your time and consideration!
