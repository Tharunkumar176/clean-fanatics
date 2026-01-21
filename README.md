# Clean Fanatics - Home Services Booking System

## Overview

Thank you for taking the time to review my submission. I've built a complete booking lifecycle management system for a home services marketplace that demonstrates how I approach real-world product development.

This system handles the entire flow from when a customer books a cleaning service to when a provider completes the job - including all the edge cases that happen in between like cancellations, provider rejections, and no-shows. I've focused on building something that reflects production-quality thinking around state management, error handling, and system observability.

## Quick Start

To run the application:

```bash
npm run dev
```

The application will start at `http://localhost:3000`

The database initializes automatically with demo data on first run. For detailed setup instructions, please see [INSTRUCTIONS.md](INSTRUCTIONS.md).

---

## Design Decisions & Trade-offs

### Why I Built It This Way

**State Machine for Booking Lifecycle**

I used a strict state machine because booking states in real marketplaces are surprisingly complex. A booking can't just jump from "pending" to "completed" - there's a whole journey. Providers reject bookings, customers cancel, providers don't show up. Each of these needs to be a valid transition with proper tracking.

The state machine makes the business rules explicit. Instead of scattered if-statements checking "can we do this?", the state machine answers that question definitively. It also makes the code self-documenting - you can literally see the booking flow by looking at the transition rules.

**Event Sourcing (Simplified Version)**

Every state change gets logged as an immutable event. This wasn't just for the assignment - in production, you absolutely need this. When a customer says "I never cancelled that booking", you need to pull up the exact sequence of events and say "here's when it was cancelled, by whom, and from what state."

I kept it simple (just a table with events) rather than going full event sourcing with event replay. That would've been overkill for this scope.

**TypeScript Everywhere**

I chose TypeScript for both frontend and backend because type safety catches bugs before they happen. When you change the shape of a Booking object, TypeScript tells you every place that needs updating. Without it, you're playing whack-a-mole with runtime errors.

**SQLite Instead of PostgreSQL**

For a demo/assignment, SQLite is perfect. Zero configuration - no database server to install, no connection strings, no auth setup. It's just a file. The entire database state is in one .sqlite file that gets created automatically on first run.

In production, I'd use PostgreSQL for better concurrency and features, but for this scope SQLite was the right call. It also makes the submission simpler - no "install postgres and create these tables" instructions needed.

**Tab-Based UI Instead of Login**

The assignment didn't require real auth, so I used tabs to switch between Customer/Provider/Admin views. This is obviously not production-ready, but it makes demoing much easier. You can see all three perspectives without logging in and out.

In production, this would be proper JWT auth with role-based access control, but for demonstrating the booking logic, tabs work great.

**No Real-Time Updates**

I went with regular HTTP instead of WebSockets. Yes, in production you'd want real-time updates - a provider should see new bookings pop up instantly, customers should see status changes live. But WebSockets add complexity, and the core assignment was about booking lifecycle management, not real-time architecture.

To see updates, you refresh the page. Simple, works, doesn't distract from the main features.

---

## What I Prioritized vs What I Skipped

**Prioritized:**
- State machine correctness - invalid transitions should be impossible
- Event logging - complete audit trail of everything
- Error handling - graceful handling of cancellations, rejections, no-shows
- Admin override - because in production, you need a way to fix stuck bookings
- Type safety - TypeScript throughout to catch bugs early

**Consciously Skipped (to stay focused):**
- Real authentication - tabs instead of login (demo purposes)
- Provider availability checking - no calendar/scheduling logic
- Payment processing - out of scope for lifecycle management
- Email/SMS notifications - would be essential in prod, but not core to this assignment
- Geographic/location features - no radius search or provider proximity
- Unit tests - focused on getting a working system rather than test coverage

---

## Assumptions I Made

**About the Business Logic:**

1. **Retry Logic**: When a provider rejects or doesn't show up, the booking goes back to "pending" and increments a retry counter. I assumed there's no automatic limit - admins can keep retrying indefinitely or cancel it manually.

2. **Auto-Assignment**: I implemented simple random assignment among available providers. In production, you'd factor in location, ratings, availability, specialization - but for this demo, random assignment demonstrates the concept.

3. **Concurrent Bookings**: I didn't prevent a provider from being assigned multiple overlapping bookings. In production, you'd check availability calendars, but that's a whole scheduling system. For this scope, providers can be double-booked.

4. **Cancellation Rules**: Both customers and admins can cancel at any time. In production, you might have time windows ("can't cancel within 2 hours of scheduled time") or cancellation fees. I kept it simple.

**About the Tech Stack:**

1. **No Migration System**: The database creates itself on startup with seed data. In production, you'd use a proper migration tool (like Knex or Prisma migrations), but for a demo, the auto-init approach is cleaner.

2. **Single Server Instance**: No load balancing or horizontal scaling concerns. SQLite is single-file, which doesn't work for distributed systems, but that's fine for this scope.

3. **No Rate Limiting**: APIs are wide open. Production would have rate limiting, request throttling, etc.

**About Data:**

1. **Seeded Demo Users**: The database comes with pre-loaded customers, providers, and services. Makes it easy to test immediately without having to create users first.

2. **No Data Validation for Addresses**: Addresses are just text fields. Production would validate against actual addresses, maybe integrate with Google Maps API.

3. **Simplified Service Model**: Services have a price and duration, that's it. Real marketplaces have complex pricing (peak hours, location-based, add-ons), but I kept it minimal.

---

## The Booking Flow (How Everything Connects)

Here's how a typical booking works:

1. **Customer creates booking** → Status: `pending`
2. **System assigns provider** (auto or manual) → Status: `assigned`  
   - Event logged: PROVIDER_ASSIGNED
3. **Provider accepts** → Can now start the job
4. **Provider starts job** → Status: `in_progress`
5. **Provider completes** → Status: `completed`

That's the happy path. Here's where it gets interesting:

**Provider Rejects:**
- Booking goes to `provider_rejected`
- Retry counter increments
- Booking returns to `pending` (system can auto-reassign)
- Event logged for audit trail

**Provider No-Show:**
- Admin marks as `provider_no_show`
- Same as rejection - retry counter increments, back to pending
- Different event type for reporting/analytics

**Customer Cancels:**
- Can happen from any state
- Goes directly to `cancelled` (terminal state)
- No retry logic - it's done

**Admin Override:**
- Admins can force any state transition
- Bypasses state machine rules
- Logged as MANUAL_OVERRIDE
- Safety valve for when things go wrong

---

## Project Structure

```
clean fanatics/
├── server/                 # Backend (Node.js + Express + TypeScript)
│   ├── src/
│   │   ├── index.ts       # Express server setup
│   │   ├── database.ts    # SQLite initialization and seed data
│   │   ├── stateMachine.ts # State transition validation
│   │   ├── bookingService.ts # Core business logic
│   │   └── routes/        # API endpoints
│   └── package.json
│
├── client/                # Frontend (React + TypeScript)
│   ├── src/
│   │   ├── App.tsx       # Main app with tab navigation
│   │   ├── components/   # Customer/Provider/Admin views
│   │   └── api.ts        # API client
│   └── package.json
│
└── README.md
```

---

## What I'd Change for Production

This is a working demo that shows the core concepts. If I were building this for real:

**Must-Haves:**
- Proper authentication (JWT tokens, role-based access)
- Real-time updates via WebSockets
- Provider availability calendars
- Location-based provider matching
- Email/SMS notifications
- Payment processing
- Comprehensive test suite

**Database:**
- Move to PostgreSQL for better concurrency
- Add proper migrations (Prisma or similar)
- Connection pooling
- Read replicas for scaling

**Architecture:**
- Separate event bus for state changes
- Queue system for retries and async tasks
- Caching layer (Redis) for frequent reads
- API rate limiting and auth middleware

But for demonstrating booking lifecycle management, state transitions, and error handling - this implementation gets the job done without the complexity of a full production system.

---

## Closing Thoughts

I built this system to demonstrate how I think about production software - focusing on state management, error handling, and maintainability. The architecture uses patterns that scale (state machines, event sourcing, TypeScript) while keeping the implementation practical for the scope of this assignment.

I hope this gives you a clear sense of my approach to building reliable systems. I'm excited to discuss any aspect of the implementation in more detail.

Thank you for your consideration!
