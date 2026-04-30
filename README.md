# NexusChat - Real Time Chat App with AI Bot

NexusChat is a modern, real-time chat application built with the MERN stack (MongoDB, Express, Node.js) and Socket.io. It features user authentication, multiple chat rooms, live typing indicators, and an intelligent AI chat bot powered by Google Gemini!

## Features

- **Real-Time Messaging**: Instant message delivery using Socket.io.
- **Multiple Rooms**: Chat in different rooms like General, Tech, or Random.
- **AI Integration**: Chat with NexusBot, an intelligent AI assistant integrated via the Google Gemini API.
- **User Authentication**: Secure login and registration using JSON Web Tokens (JWT) and bcrypt.
- **Premium UI**: Modern, responsive, dark-themed glassmorphism design.
- **Live Typing Indicators**: See when other users are typing.
- **Online Users Tracking**: See who is currently online in the chat room.

## Tech Stack

- **Frontend**: HTML5, Vanilla CSS, Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose)
- **Real-Time Communication**: Socket.io
- **AI**: Google Gemini API (`@google/genai`)

## Local Setup

1. Clone the repository
   ```bash
   git clone https://github.com/shaibanfarazkhan/nexuschat-technohacks.git
   cd chat-app
   ```
2. Install dependencies
   ```bash
   npm install
   ```
3. Set up environment variables
   Create a `.env` file in the root directory and add the following:
   ```env
   PORT=3000
   MONGO_URI=mongodb://127.0.0.1:27017/chat-app
   JWT_SECRET=your_super_secret_jwt_key
   GEMINI_API_KEY=your_google_gemini_api_key
   ```
4. Start the server
   ```bash
   npm start
   ```
5. Open your browser and navigate to `http://localhost:3000`
