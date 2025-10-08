import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import cors from 'cors';

// Load environment variables from .env file
dotenv.config();

const app = express();

// Enable CORS for all routes
app.use(cors({
  origin: 'http://localhost:5173', // Allow requests from Vue frontend
  methods: ['GET', 'POST'], // Allow specific HTTP methods
  credentials: true // Allow credentials (cookies, authorization headers, etc.)
}));

// Root route handler
app.get("/", (req: Request, res: Response) => {
  res.json({ message: "Server is running! Visit /session to test the OpenAI API endpoint." });
});

// An endpoint which would work with the client code above - it returns
// the contents of a REST API request to this protected endpoint
app.get("/session", async (req: Request, res: Response) => {
  try {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not set in environment variables');
    }

    const r = await fetch("https://api.openai.com/v1/realtime/sessions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-realtime-preview",
        voice: "alloy",
      }),
    });

    if (!r.ok) {
      const errorData = await r.text();
      console.error('OpenAI API Error:', errorData);
      throw new Error(`OpenAI API error! status: ${r.status}, message: ${errorData}`);
    }

    const data = await r.json();
    res.json(data);
  } catch (error) {
    console.error('Detailed Error:', error);
    res.status(500).json({ 
      error: 'Internal Server Error',
      details: error instanceof Error ? error.message : 'Unknown error occurred'
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
}); 