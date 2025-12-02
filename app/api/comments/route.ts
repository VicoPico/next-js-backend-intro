import { NextRequest, NextResponse } from "next/server";

// Hardcoded comments storage (in memory)
let comments = [
  {
    id: 1,
    author: "Victor Gomez",
    content: "This is the first comment! 😊",
    timestamp: new Date().toLocaleTimeString("sv-SE"),
  },
  {
    id: 2,
    author: "Richard Illes Kosmala",
    content: "This is the second comment! 🚀",
    timestamp: new Date().toLocaleTimeString("sv-SE"),
  },
  {
    id: 3,
    author: "Alianne Elm",
    content: "This is the third comment! ✌️",
    timestamp: new Date().toLocaleTimeString("sv-SE"),
  },
  {
    id: 4,
    author: "Olle Johansson",
    content: "This is the fourth comment! 🔥",
    timestamp: new Date().toLocaleTimeString("sv-SE"),
  },
  {
    id: 4,
    author: "Olle Johansson",
    content: "This is the fifth comment! 🌟",
    timestamp: new Date().toLocaleTimeString("sv-SE"),
  },
];

let nextId = 5;

// GET endpoint - Show comments in browser
export async function GET() {
  const responseData = {
    message: "Comments from our Server! 💬",
    timestamp: new Date().toLocaleTimeString("sv-SE"),
    totalComments: comments.length,
    comments: comments,
  };

  // Send back a JSON response that will show nicely in browser
  return NextResponse.json(responseData);
}

// POST endpoint - Add new comment
export async function POST(request: NextRequest) {
  const body = await request.json();

  // Create a new comment object
  const newComment = {
    id: nextId++,
    author: body.author || "Anonymous",
    content: body.content || "No content provided",
    timestamp: new Date().toLocaleTimeString("sv-SE"),
  };

  comments.push(newComment);

  const responseData = {
    message: "New comment added successfully! ✅",
    timestamp: new Date().toLocaleTimeString("sv-SE"),
    newComment: newComment,
    totalComments: comments.length,
  };

  return NextResponse.json(responseData);
}
