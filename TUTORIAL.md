# Next.js Backend Introduction Tutorial

## Session 1: Setting Up the Project

### Step 1: Create a New Next.js Project

```bash
npx create-next-app@latest nextjs-backend-intro
```

### Step 2: Project Configuration

When prompted, answer the following questions:

1. **"Would you like to use TypeScript?"** (Yes)

   - "It's JavaScript with superpowers. It helps catch common bugs and typos as we code, before we even run the application. It's the modern standard for building reliable apps."

2. **"Would you like to use ESLint?"** (Yes)

   - "This is a code spell-checker. It automatically finds and sometimes fixes style mistakes and common errors, keeping our code clean and consistent."

3. **"Would you like to use Tailwind CSS?"** (Yes)

   - "It's a modern way to style our app. It lets us add styles directly in our HTML with helper classes. We won't focus on it, but it's great to have."

4. **"Would you like to use the src/ directory?"** (No)

   - "It's just an extra folder for organization. For our workshop, saying 'No' gives us a simpler, flatter file structure which is easier to navigate."

5. **"Would you like to use App Router?"** (Yes)

   - "This is the new and recommended way Next.js handles pages. The backend features we're learning today are built specifically for the App Router, so this is essential."

6. **"Would you like to use Turbopack for development?"** (No)

   - "This is an experimental, super-fast engine for the development server. 🚀 It's exciting but still in beta, which means it might have bugs. We'll say 'No' to stick with the stable, default engine and ensure everything runs smoothly for our workshop. Turbopack is a high-speed tool that compiles and bundles your code to prepare it for the browser."

7. **"Would you like to customize the default import alias?"** (No)

   - "This is a shortcut for file paths. The default setting is perfect for us, so we'll just hit Enter to accept it without changing anything."

   ```typescript
   import Button from "../../components/Button"; // 😬 Awkward and can break if you move files
   import Button from "@/components/Button"; // ✅ Clean, simple, and won't break easily
   ```

### Step 3: Start the Development Server

```bash
npm run dev
```

Check that our app is running as expected with NextJS default page.

### Step 4: Create Your First API Endpoint

Create an "api" folder inside "app". Create a "hello" folder inside "api".

Create `app/api/hello/route.ts`:

```typescript
import { NextResponse } from "next/server";

// This function handles GET requests to /api/hello
export async function GET() {
  const responseData = {
    message: "Hello from our Server! 👋",
    timestamp: new Date().toLocaleTimeString("sv-SE"),
  };

  // Send back a JSON response
  return NextResponse.json(responseData);
}
```

### Step 5: Test Your API

Open in the browser: http://localhost:3000/api/hello

You should see your JSON data on the screen.

### Step 6: Connect Frontend to Backend

Update your homepage (`app/page.tsx`):

```tsx
"use client";

import { useState, useEffect } from "react";

// A type for our API response data
type HelloResponse = {
  message: string;
  timestamp: string;
};

export default function Home() {
  const [data, setData] = useState<HelloResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Fetch data from our own API endpoint
    fetch("/api/hello")
      .then((res) => res.json())
      .then((apiData) => {
        setData(apiData);
        setIsLoading(false);
      });
  }, []); // The empty array ensures this runs only once.

  return (
    <main style={{ fontFamily: "sans-serif", padding: "2rem" }}>
      <h1>Connecting Frontend to Backend</h1>
      <div>
        {isLoading ? (
          <p>Loading data from the server...</p>
        ) : (
          <blockquote>
            <p>"{data?.message}"</p>
            <footer>- Fetched at {data?.timestamp}</footer>
          </blockquote>
        )}
      </div>
    </main>
  );
}
```

### Understanding Client Components

This will fail initially because by default Next.js tries to do server-side rendering of the component, which is not compatible with components that use features that need to run in the client, such as:

- React Hooks for interactivity like `useState`, `useEffect` or `useReducer`
- Event Listeners, `onClick`, `onChange`, or `onSubmit`
- Browser only APIs, like `window`, `document` or `localStorage`

**Why are Server Components the Default?**
Server Components are powerful because they can do work on the server before sending the page to the user. This means they can fetch data directly and they don't send unnecessary JavaScript to the browser, making your site load faster.

If we need any of the previously mentioned features, we just need to add this to our page/component:

```tsx
"use client";
```

Check that you are fetching correctly from the page. If you have a "This hydration error" this is probably because of some browser extension.

## Session 2: Interactive Backend

Last time, we built a simple backend that we could read data from. Today, we're going to make it interactive. We'll learn how to write data to our backend by handling user input from a form, and then we'll learn how to fetch specific pieces of data using dynamic URLs.

### Step 1: Create a Comments API

Create a new folder inside "api" called "comments". Inside this new folder, create a file `route.ts`:

```typescript
import { NextResponse } from "next/server";

// This is our temporary "in-memory database".
// It's just a simple array that will reset if the server restarts.
const comments = [
  { id: 1, text: "This is the first comment." },
  { id: 2, text: "What a great series!" },
];

// Handles GET requests to /api/comments to fetch all comments.
export async function GET() {
  return NextResponse.json(comments);
}

// Handles POST requests to /api/comments to add a new comment.
export async function POST(request: Request) {
  // We read the data the user sent in the request body.
  const { text } = await request.json();

  // Basic validation.
  if (!text) {
    return NextResponse.json(
      { error: "Comment text is required" },
      { status: 400 }
    );
  }

  const newComment = {
    id: comments.length + 1, // Create a new ID.
    text: text,
  };

  comments.push(newComment);

  // Return the new comment with a 201 "Created" status.
  return NextResponse.json(newComment, { status: 201 });
}
```

Notice we have two functions in one file. `GET` is for fetching data, and `POST` is for receiving new data. The key line in `POST` is `await request.json()`, which is how we access the information sent from the frontend.

### Step 2: Create the Guestbook Frontend

Inside the app folder, create a folder called "guestbook", and inside create a file called `page.tsx`:

```tsx
"use client"; // We need interactivity, so this must be a Client Component.

import { useState, useEffect, FormEvent } from "react";

type Comment = {
  id: number;
  text: string;
};

export default function GuestbookPage() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");

  // Function to get the latest comments from our API.
  const fetchComments = async () => {
    const response = await fetch("/api/comments");
    const data = await response.json();
    setComments(data);
  };

  // Fetch the initial comments when the page loads.
  useEffect(() => {
    fetchComments();
  }, []);

  // This function runs when the user submits the form.
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault(); // Prevents the page from reloading.

    // Send the new comment to our API endpoint.
    await fetch("/api/comments", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text: newComment }),
    });

    setNewComment(""); // Clear the input field.
    fetchComments(); // Reload the comments to show the new one.
  };

  return (
    <main
      style={{
        fontFamily: "sans-serif",
        padding: "2rem",
        maxWidth: "600px",
        margin: "auto",
      }}
    >
      <h1>Guestbook</h1>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Write a comment..."
          style={{ width: "80%", padding: "8px" }}
        />
        <button type="submit" style={{ padding: "8px" }}>
          Post
        </button>
      </form>
      <hr style={{ margin: "1rem 0" }} />
      <ul>
        {comments.map((comment) => (
          <li key={comment.id}>{comment.text}</li>
        ))}
      </ul>
    </main>
  );
}
```

The most important part here is the `handleSubmit` function. Notice the fetch call has new options: `method: 'POST'` tells the server we're sending data, and the body contains the comment text, which we convert to a JSON string.

### Step 3: Test Your Guestbook

Go to http://localhost:3000/guestbook

You should see the initial two comments. Try typing a new comment in the form and clicking "Post". It should appear in the list! 🎉

## Session 3: Adding a Real Database

Prisma is a modern database toolkit that makes working with databases easy and type-safe. Instead of writing complex SQL queries, you write JavaScript that looks like your data structure.

**Traditional SQL vs Prisma:**

```sql
-- Traditional SQL (complex and error-prone)
SELECT c.*, u.name FROM comments c
JOIN users u ON c.user_id = u.id
WHERE c.created_at > '2024-01-01'
ORDER BY c.created_at DESC
LIMIT 10;
```

```typescript
// Prisma (simple and readable)
const comments = await prisma.comment.findMany({
  include: { user: true },
  where: { createdAt: { gt: new Date("2024-01-01") } },
  orderBy: { createdAt: "desc" },
  take: 10,
});
```

**What you get with Prisma:**

- ✅ **Auto-completion** - Your IDE knows what fields exist
- ✅ **Type safety** - TypeScript catches errors before runtime
- ✅ **Readable code** - Looks like JavaScript, not database syntax
- ✅ **Automatic types** - No need to manually define interfaces

SQLite is a lightweight database that doesn't require any setup - it's just a file on your computer (like `dev.db`). Unlike other databases that need separate servers, SQLite runs entirely within your application. It's perfect for learning because:

- **No installation required** - it's built into most systems
- **No server setup** - just a file that stores your data
- **Perfect for development** - easy to reset, backup, and share
- **Real database features** - supports all the database operations you'll need

### Step 1: Install Prisma and SQLite

```bash
npm install prisma @prisma/client
npm install -D prisma
```

### Step 2: Initialize Prisma

```bash
npx prisma init --datasource-provider sqlite
```

This creates a `prisma` folder with a `schema.prisma` file and a `.env` file.

### Step 3: Install dotenv dependency

```bash
npm install dotenv
```

### Step 4: Update Prisma Config file

You'll get a `prisma.config.ts` file, you need to add the dotenv import to load environment variables. Update the file to include the import at the top:

```typescript
import "dotenv/config";
```

### Step 5: Create .env file with DATABASE_URL

Create a new file called `.env` in your project root (same folder as `package.json`) and add this content:

```env
DATABASE_URL="file:./dev.db"
```

If we had a Database in a cloud, this is where we would put our url with credentials:

```env
# PostgreSQL
DATABASE_URL="postgresql://user:password@host:5432/database?sslmode=require"
```

### Step 6: Update Prisma schema

Update `prisma/schema.prisma` to use the standard Prisma client and add the Comment model:

```prisma
// This is your Prisma schema file,
// learn more about it in the docs: https://pris.ly/d/prisma-schema

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model Comment {
  id        Int      @id @default(autoincrement())
  text      String
  createdAt DateTime @default(now())
}
```

### Step 7: Create and run initial migration

```bash
npx prisma migrate dev --name init
```

This will:

- Create the SQLite database file (`dev.db`)
- Generate the migration files
- Apply the migration to create the Comment table
- Generate the Prisma Client automatically

### Step 8: Update Your API to Use the Database

Replace the content of `app/api/comments/route.ts`:

```typescript
import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Handles GET requests to /api/comments to fetch all comments.
export async function GET() {
  try {
    const comments = await prisma.comment.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(comments);
  } catch (error) {
    return NextResponse.json(
      { error: `Failed to fetch comments: ${error}` },
      { status: 500 }
    );
  }
}

// Handles POST requests to /api/comments to add a new comment.
export async function POST(request: Request) {
  try {
    const { text } = await request.json();

    // Basic validation.
    if (!text) {
      return NextResponse.json(
        { error: "Comment text is required" },
        { status: 400 }
      );
    }

    const newComment = await prisma.comment.create({
      data: { text },
    });

    return NextResponse.json(newComment, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: `Failed to fetch comments: ${error}` },
      { status: 500 }
    );
  }
}
```

### Step 9: Update Your Frontend Types

Update your guestbook page to handle the new database structure, starting with the Comment type:

```tsx
//BEFORE
type Comment = {
  id: number;
  text: string;
};

// AFTER
type Comment = {
  id: number;
  text: string;
  createdAt: string; // Now we have timestamps!
};
```

### Step 10: Test Your Database Integration

1. Restart your development server: `npm run dev`
2. Go to http://localhost:3000/guestbook
3. Add a new comment
4. Restart your server and refresh the page
5. Your comments should still be there

### Step 11: Explore Your Database

You can view your database using Prisma Studio:

```bash
npx prisma studio
```

This opens a web interface where you can see all your comments and even edit them directly

## What We've Accomplished

- ✅ **Real Database**: Your data now persists between server restarts
- ✅ **Type Safety**: Prisma gives you full TypeScript support for your database
- ✅ **Automatic Timestamps**: Comments now have creation dates
- ✅ **Database Migrations**: Easy to add new fields or tables
- ✅ **Database GUI**: Prisma Studio for easy database management

## Troubleshooting

### Issue: "Missing required environment variable: DATABASE_URL"

**Solution**: Make sure your `.env` file exists in the project root and contains:

```env
DATABASE_URL="file:./dev.db"
```

If you have a `prisma.config.ts` file, add this import at the top:

```typescript
import "dotenv/config";
```

### Issue: "Prisma Client has not been generated yet"

**Solution**: Run:

```bash
npx prisma generate
```

### Issue: "Database does not exist"

**Solution**: Run:

```bash
npx prisma migrate dev --name init
```

### Issue: "Cannot find module '@prisma/client'"

**Solution**: Install the client:

```bash
npm install @prisma/client
```

### Issue: Comments disappear after server restart

**Solution**: Make sure you've completed all the database setup steps and are using the updated API routes with Prisma, not the in-memory array.

## Session 4: Real-time Updates with Server-Sent Events

Today, we're going to make our guestbook update in real-time! When someone adds a comment, it will automatically appear for all users viewing the page - no refresh needed. We'll use Server-Sent Events (SSE), a simple and powerful technology for real-time updates.

**What you'll learn:**

- Server-Sent Events (SSE) for real-time communication
- Event streams in Next.js
- Frontend EventSource API
- Real-time data synchronization
- Broadcasting updates to multiple clients

### Step 1: Create a Real-time Events API Endpoint

**Understanding Next.js Routing Structure**

In Next.js, the folder structure directly creates the URL routes. Here's how it works:

```
app/
  api/
    comments/
      route.ts          → Creates: /api/comments
      events/
        route.ts        → Creates: /api/comments/events
```

**Important**: These are **TWO SEPARATE endpoints**:

- `/api/comments` - Your existing endpoint for GET/POST comments
- `/api/comments/events` - A NEW endpoint specifically for real-time event streaming

When you fetch `/api/comments`, it does NOT automatically call `/api/comments/events`. They are completely independent routes. The frontend will explicitly connect to the events endpoint using `EventSource`.

**Why put it in the comments folder?**

- Organization: It's related to comments, so keeping it nearby makes sense
- Could be anywhere: You could also create `/api/events/route.ts` if you prefer
- The folder structure is just for organization - the URL path is what matters

**Common Questions:**

**Q: Does fetching `/api/comments` automatically run `/api/comments/events`?**  
A: No! They are completely separate endpoints. You must explicitly connect to `/api/comments/events` using `EventSource`.

**Q: Why do we need a separate endpoint?**  
A: Regular HTTP requests are request/response - you ask, you get an answer, connection closes. Server-Sent Events need a persistent connection that stays open, which requires a different endpoint.

**Q: Can I put the events route somewhere else?**  
A: Yes! You could create `/api/events/route.ts` instead. The URL would be `/api/events` instead of `/api/comments/events`. The folder structure just determines the URL path.

**Q: How does the broadcast function work?**  
A: It's just a regular JavaScript function that loops through all stored connections and sends each one a message. The `connections` Set stores all active connections, and `broadcastComment()` sends to all of them.

Create a new file `app/api/comments/events/route.ts`:

```typescript
import { Comment } from "@prisma/client";

// Store active connections (in production, use Redis or similar)
// Each time someone opens /api/comments/events, we add their connection here
const connections = new Set<ReadableStreamDefaultController>();

// Function to broadcast new comment to EVERYONE who is currently listening
export function broadcastComment(comment: Comment) {
  // Server-Sent Events format: "data: {json}\n\n"
  // The double newline (\n\n) is REQUIRED - it tells the client "this event is complete"
  const message = `data: ${JSON.stringify(comment)}\n\n`;

  connections.forEach((controller) => {
    try {
      // Enqueue adds data to the stream, which sends it to the client
      controller.enqueue(new TextEncoder().encode(message));
    } catch {
      // If sending fails, the connection is probably closed, remove from list
      connections.delete(controller);
    }
  });
}

// Handles GET requests to /api/comments/events
// When a client connects here, we keep the connection open and send events over time
export async function GET() {
  // ReadableStream allows us to send data continuously, not just once
  // Unlike a normal API response that sends data and closes, this stays open
  const stream = new ReadableStream({
    start(controller) {
      // When a client connects, add their connection controller to our Set
      connections.add(controller);

      // Send a welcome message immediately so the client knows they're connected
      const welcome = `data: ${JSON.stringify({
        type: "connected",
        message: "Connected to real-time updates",
      })}\n\n`;
      controller.enqueue(new TextEncoder().encode(welcome));

      // Handle client disconnect
      const cleanup = () => {
        // Remove from our Set when they disconnect
        connections.delete(controller);
        try {
          controller.close();
        } catch {
          // Already closed, that's fine
        }
      };

      // Keep connection alive with periodic ping
      // Some browsers/proxies close idle connections after ~30 seconds
      // Sending a ping every 30 seconds keeps the connection alive
      setTimeout(() => {
        const ping = setInterval(() => {
          try {
            const pingMessage = `data: ${JSON.stringify({ type: "ping" })}\n\n`;
            controller.enqueue(new TextEncoder().encode(pingMessage));
          } catch {
            // Connection closed, stop pinging and clean up
            clearInterval(ping);
            cleanup();
          }
        }, 30000); // Ping every 30 seconds
      }, 0);
    },
  });

  // Return the stream with special headers for Server-Sent Events
  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream", // Tells browser this is an SSE stream
      "Cache-Control": "no-cache", // Don't cache this response
      Connection: "keep-alive", // Keep the connection open
    },
  });
}
```

### Step 2: Update Comments API to Broadcast Events

**How the Two Endpoints Work Together**

Remember, we now have TWO separate endpoints:

1. **`/api/comments`** (existing):

   - `GET` - Fetches all comments (normal request/response)
   - `POST` - Creates a new comment (normal request/response)

2. **`/api/comments/events`** (new):
   - `GET` - Opens a persistent connection for real-time updates
   - This stays open and sends events over time

**The Flow:**

1. Frontend connects to `/api/comments/events` (opens persistent connection)
2. User posts a comment → Frontend sends POST to `/api/comments`
3. `/api/comments` creates the comment in database
4. `/api/comments` calls `broadcastComment()` to notify all connected clients
5. All clients listening to `/api/comments/events` receive the new comment instantly

**Why import from `./events/route`?**

- We're importing the `broadcastComment` function from the events route file
- This is just a regular JavaScript import - nothing special about it
- The function is exported from `events/route.ts`, so we can use it in `route.ts`
- This allows `/api/comments` to send messages to all clients connected to `/api/comments/events`

Update `app/api/comments/route.ts` to import and use the broadcast function:

```typescript
import { PrismaClient } from "@prisma/client";
import { NextResponse } from "next/server";
import { broadcastComment } from "./events/route";

const prisma = new PrismaClient();

// Handles GET requests to /api/comments to fetch all comments.
export async function GET() {
  try {
    const comments = await prisma.comment.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(comments);
  } catch (error) {
    return NextResponse.json(
      { error: `Failed to fetch comments: ${error}` },
      { status: 500 }
    );
  }
}

// Handles POST requests to /api/comments to add a new comment.
export async function POST(request: Request) {
  try {
    const { text } = await request.json();

    if (!text) {
      return NextResponse.json(
        { error: "Comment text is required" },
        { status: 400 }
      );
    }

    const newComment = await prisma.comment.create({
      data: { text },
    });

    // NEW // Broadcast the new comment to all connected clients
    broadcastComment(newComment);

    return NextResponse.json(newComment, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: `Failed to create comment: ${error}` },
      { status: 500 }
    );
  }
}
```

### Step 3: Update Frontend to Listen for Real-time Updates

**Understanding EventSource**

`EventSource` is a browser API (built into JavaScript) that:

- Opens a persistent connection to a server endpoint
- Automatically reconnects if the connection is lost
- Receives events in real-time as the server sends them
- Only works for server-to-client communication (one-way)

**Key Points:**

- `new EventSource('/api/comments/events')` explicitly connects to the events endpoint
- This is a SEPARATE connection from your normal fetch requests
- The connection stays open as long as the page is open
- When the server sends an event, `onmessage` fires automatically

**Why we still call `fetchComments()` initially:**

- EventSource only receives NEW events (after connection)
- We need to fetch existing comments when the page loads
- After that, new comments arrive via EventSource automatically

Update your guestbook page (`app/guestbook/page.tsx`):

```tsx
"use client";

import { useState, useEffect, FormEvent } from "react";

type Comment = {
  id: number;
  text: string;
  createdAt: string;
};

export default function GuestbookPage() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [isConnected, setIsConnected] = useState(false);

  const fetchComments = async () => {
    const response = await fetch("/api/comments");
    const data = await response.json();
    setComments(data);
  };

  // NEW //
  useEffect(() => {
    // Fetch initial comments
    fetchComments();

    // Set up Server-Sent Events connection
    const eventSource = new EventSource("/api/comments/events");

    eventSource.onopen = () => {
      setIsConnected(true);
      console.log("Connected to real-time updates");
    };

    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);

      // Check if it's a comment object (has id, text, createdAt)
      if (data.id && data.text && data.createdAt) {
        // Add the new comment to the top of the list
        setComments((prev) => [data, ...prev]);
      } else if (data.type === "connected") {
        console.log(data.message);
      } else if (data.type === "ping") {
        // Keep connection alive
      }
    };

    eventSource.onerror = () => {
      setIsConnected(false);
      console.log("Connection lost, attempting to reconnect...");
    };

    // Cleanup on unmount
    return () => {
      eventSource.close();
    };
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    await fetch("/api/comments", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text: newComment }),
    });

    setNewComment("");
    // Note: We don't need to call fetchComments() anymore!
    // The new comment will arrive via Server-Sent Events
  };

  return (
    <main
      style={{
        fontFamily: "sans-serif",
        padding: "2rem",
        maxWidth: "600px",
        margin: "auto",
      }}
    >
      <h1>
        Guestbook{" "}
        {isConnected && (
          <span style={{ color: "green", fontSize: "0.8em" }}>● Live</span>
        )}
      </h1>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Write a comment..."
          style={{ width: "80%", padding: "8px" }}
        />
        <button type="submit" style={{ padding: "8px" }}>
          Post
        </button>
      </form>
      <hr style={{ margin: "1rem 0" }} />
      <ul>
        {comments.map((comment) => (
          <li key={comment.id} style={{ marginBottom: "0.5rem" }}>
            {comment.text}
            <small style={{ color: "#666", marginLeft: "8px" }}>
              {new Date(comment.createdAt).toLocaleString()}
            </small>
          </li>
        ))}
      </ul>
    </main>
  );
}
```

### Step 4: Test Real-time Updates

1. Restart your development server: `npm run dev`
2. Open http://localhost:3000/guestbook in two different browser windows (or tabs)
3. Add a comment in one window
4. Watch it appear automatically in the other window! 🎉

### What We've Accomplished

- ✅ **Real-time Communication**: Comments appear instantly for all users
- ✅ **Server-Sent Events**: Learned SSE for one-way server-to-client updates
- ✅ **Event Broadcasting**: Multiple clients receive updates simultaneously
- ✅ **Connection Management**: Proper handling of connections and disconnections
- ✅ **Live Status Indicator**: Visual feedback when connected

### How It Works - Step by Step

Let's trace through what happens when someone posts a comment:

**Initial Setup (when page loads):**

1. Frontend calls `fetch('/api/comments')` → Gets all existing comments
2. Frontend creates `new EventSource('/api/comments/events')` → Opens persistent connection
3. Server adds this connection to the `connections` Set
4. Server sends welcome message: `{ type: 'connected' }`

**When Someone Posts a Comment:**

1. User submits form → Frontend sends `POST /api/comments` with comment text
2. Server receives POST at `/api/comments` route
3. Server saves comment to database using Prisma
4. Server calls `broadcastComment({ type: 'new-comment', comment: newComment })`
5. `broadcastComment()` loops through ALL connections in the `connections` Set
6. For each connection, it sends: `data: {"type":"new-comment","comment":{...}}\n\n`
7. **All connected clients** (including the one who posted!) receive this event
8. Frontend's `eventSource.onmessage` fires with the event data
9. Frontend updates state: `setComments((prev) => [data.comment, ...prev])`
10. React re-renders → New comment appears in the UI

**Key Concepts:**

- **Two Separate Connections:**

  - Regular HTTP: `fetch('/api/comments')` - request/response, then closes
  - Event Stream: `EventSource('/api/comments/events')` - stays open, receives events

- **Server-Sent Events Format:**

  ```
  data: {"type":"new-comment","comment":{"id":1,"text":"Hello"}}\n\n
  ```

  - Must start with `data: `
  - Must end with `\n\n` (double newline)
  - Browser automatically parses this format

- **Connection Management:**

  - Each browser tab/window = one connection in the Set
  - When tab closes → connection removed from Set
  - Multiple users = multiple connections, all receive broadcasts

- **Why It's "Real-time":**
  - No polling (checking every few seconds)
  - Server pushes data immediately when it happens
  - Instant updates for all connected users

### Production Considerations

- Use Redis or a message queue for connection management across multiple servers
- Implement reconnection logic with exponential backoff
- Add authentication to the event stream
- Consider WebSockets for bidirectional communication if needed

## Session 5: File Uploads & Image Handling

Today, we're going to enhance our guestbook by allowing users to upload images along with their comments. This is a common feature in modern web applications and teaches you how to handle file uploads securely.

**What you'll learn:**

- Handling file uploads in Next.js API routes
- File validation and security
- Storing files (local filesystem)
- Displaying images in your frontend
- File size and type restrictions

### Step 1: Update Prisma Schema

Add an optional image field to the Comment model:

```prisma
model Comment {
  id        Int      @id @default(autoincrement())
  text      String
  imageUrl  String?  // Optional image path
  createdAt DateTime @default(now())
}
```

### Step 2: Create Migration

```bash
npx prisma migrate dev --name add_image_url
```

### Step 3: Install Required Dependencies

We'll use `formidable` to handle file uploads:

```bash
npm install formidable
npm install -D @types/formidable
```

### Step 4: Create Upload Directory

Create a `public/uploads` directory in your project root. This is where we'll store uploaded images.

```bash
mkdir -p public/uploads
```

**Important**: Add `public/uploads` to your `.gitignore` file to avoid committing user-uploaded files.

### Step 5: Update API Route for File Uploads

Replace the content of `app/api/comments/route.ts`:

```typescript
import { PrismaClient } from "@prisma/client";
import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";

const prisma = new PrismaClient();

// Handles GET requests to /api/comments to fetch all comments.
export async function GET() {
  try {
    const comments = await prisma.comment.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(comments);
  } catch (error) {
    return NextResponse.json(
      { error: `Failed to fetch comments: ${error}` },
      { status: 500 }
    );
  }
}

// Handles POST requests to /api/comments to add a new comment with optional image.
export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const text = formData.get("text") as string;
    const imageFile = formData.get("image") as File | null;

    // Basic validation.
    if (!text) {
      return NextResponse.json(
        { error: "Comment text is required" },
        { status: 400 }
      );
    }

    let imageUrl: string | null = null;

    // Handle image upload if provided
    if (imageFile && imageFile.size > 0) {
      // Validate file type
      const allowedTypes = [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/gif",
        "image/webp",
      ];
      if (!allowedTypes.includes(imageFile.type)) {
        return NextResponse.json(
          { error: "Invalid file type. Only images are allowed." },
          { status: 400 }
        );
      }

      // Validate file size (max 5MB)
      const maxSize = 5 * 1024 * 1024; // 5MB in bytes
      if (imageFile.size > maxSize) {
        return NextResponse.json(
          { error: "File too large. Maximum size is 5MB." },
          { status: 400 }
        );
      }

      // Create uploads directory if it doesn't exist
      const uploadsDir = join(process.cwd(), "public", "uploads");
      if (!existsSync(uploadsDir)) {
        await mkdir(uploadsDir, { recursive: true });
      }

      // Generate unique filename
      const timestamp = Date.now();
      const filename = `${timestamp}-${imageFile.name}`;
      const filepath = join(uploadsDir, filename);

      // Convert File to Buffer and save
      const bytes = await imageFile.arrayBuffer();
      const buffer = Buffer.from(bytes);
      await writeFile(filepath, buffer);

      // Store the URL path (relative to public folder)
      imageUrl = `/uploads/${filename}`;
    }

    const newComment = await prisma.comment.create({
      data: { text, imageUrl },
    });

    return NextResponse.json(newComment, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: `Failed to create comment: ${error}` },
      { status: 500 }
    );
  }
}
```

### Step 6: Update Frontend to Support Image Uploads

Update your guestbook page (`app/guestbook/page.tsx`):

```tsx
"use client";

import { useState, useEffect, FormEvent } from "react";

type Comment = {
  id: number;
  text: string;
  imageUrl: string | null;
  createdAt: string;
};

export default function GuestbookPage() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const fetchComments = async () => {
    const response = await fetch("/api/comments");
    const data = await response.json();
    setComments(data);
  };

  useEffect(() => {
    fetchComments();
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("text", newComment);
    if (selectedImage) {
      formData.append("image", selectedImage);
    }

    await fetch("/api/comments", {
      method: "POST",
      body: formData,
    });

    setNewComment("");
    setSelectedImage(null);
    setImagePreview(null);
    fetchComments();
  };

  return (
    <main
      style={{
        fontFamily: "sans-serif",
        padding: "2rem",
        maxWidth: "600px",
        margin: "auto",
      }}
    >
      <h1>Guestbook</h1>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Write a comment..."
          style={{ width: "80%", padding: "8px", marginBottom: "8px" }}
        />
        <div style={{ marginBottom: "8px" }}>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            style={{ marginBottom: "8px" }}
          />
          {imagePreview && (
            <img
              src={imagePreview}
              alt="Preview"
              style={{
                maxWidth: "200px",
                maxHeight: "200px",
                display: "block",
                marginTop: "8px",
              }}
            />
          )}
        </div>
        <button type="submit" style={{ padding: "8px" }}>
          Post
        </button>
      </form>
      <hr style={{ margin: "1rem 0" }} />
      <ul style={{ listStyle: "none", padding: 0 }}>
        {comments.map((comment) => (
          <li
            key={comment.id}
            style={{
              marginBottom: "1rem",
              padding: "1rem",
              border: "1px solid #ccc",
              borderRadius: "4px",
            }}
          >
            <p>{comment.text}</p>
            {comment.imageUrl && (
              <img
                src={comment.imageUrl}
                alt="Comment attachment"
                style={{
                  maxWidth: "100%",
                  marginTop: "8px",
                  borderRadius: "4px",
                }}
              />
            )}
            <small style={{ color: "#666" }}>
              {new Date(comment.createdAt).toLocaleString()}
            </small>
          </li>
        ))}
      </ul>
    </main>
  );
}
```

### Step 7: Test Your Image Upload

1. Restart your development server: `npm run dev`
2. Go to http://localhost:3000/guestbook
3. Try adding a comment with an image
4. Verify the image appears in your comment list

### What We've Accomplished

- ✅ **File Upload Handling**: Accept and process image files
- ✅ **File Validation**: Type and size checking
- ✅ **Secure Storage**: Files stored in public/uploads
- ✅ **Image Display**: Show images in comments
- ✅ **User Experience**: Image preview before upload

### Security Notes

- Always validate file types and sizes
- Consider using cloud storage (AWS S3, Cloudinary) for production
- Sanitize filenames to prevent path traversal attacks
- In production, use proper authentication before allowing uploads
