# HeyChat – Real-Time Chat Application with AI Assistant

HeyChat is a full-stack, real-time messaging application inspired by WhatsApp. Built using the MERN stack and Socket.IO, it enables users to communicate through instant messaging, share media and files, and interact with a personal AI assistant called **HeyAI**.

The application combines real-time communication, persistent conversation history, JWT-based authentication, and generative AI integration in a single platform.

## Live Demo

- **Application:** [HeyChat](https://heychat-neon.vercel.app)
- **Repository:** [GitHub](https://github.com/DwarkadhishKapse/HeyChat---Web-Chat-Application)

## Features

### Real-Time Messaging

- One-to-one instant messaging using Socket.IO
- Message delivery and seen indicators
- Message timestamps and stored conversation history
- Real-time typing indicators with usernames
- Online and offline user status
- Unread message counts
- Latest message preview in the chat sidebar
- Automatic scrolling to recent messages

### Media and File Sharing

- Image, video, and document sharing
- Cloudinary-based media storage
- Image and video previews
- Downloadable file attachments
- Emoji picker and emoji messaging
- Markdown rendering for formatted messages

### HeyAI – Personal AI Assistant

- Dedicated private AI conversation for each user
- Google Gemini API integration
- Context-aware responses using recent conversation history
- AI typing indicator
- Persistent AI conversation history in MongoDB
- Integration with the existing messaging interface
- Dedicated AI avatar and always-online display status

### Authentication and User Interface

- User registration and login
- JWT-based authentication
- Password hashing using bcryptjs
- Protected application routes
- Dark-themed, WhatsApp-inspired interface
- Chat background and reusable React components

## Tech Stack

| Category | Technologies |
| --- | --- |
| Frontend | React.js, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Real-Time Communication | Socket.IO |
| Authentication | JWT, bcryptjs |
| AI Integration | Google Gemini API |
| Media Storage | Cloudinary |
| API Communication | Axios, REST APIs |
| Deployment | Vercel, Render |
| Version Control | Git, GitHub |

## System Architecture

```mermaid
flowchart TD
    A[React Frontend] <-->|REST APIs| B[Node.js / Express Backend]
    A <-->|Socket.IO Events| C[Socket.IO Server]
    B <--> C
    B <-->|Read and Write| D[(MongoDB)]
    B <-->|Media Uploads| E[Cloudinary]
    B <-->|AI Context and Responses| F[Google Gemini API]
```

The frontend communicates with the backend through REST APIs for authentication, chat management, and message persistence. Socket.IO enables real-time message delivery, typing indicators, presence updates, and message status synchronization.

## How HeyAI Works

HeyAI is represented as a virtual user in the existing user model. Each registered user has a separate conversation with HeyAI, allowing the application to reuse its existing chat and message infrastructure.

1. The user sends a message to HeyAI.
2. The backend stores the message in MongoDB.
3. The AI service identifies the virtual user as the receiver.
4. The context builder retrieves up to 20 recent messages from that conversation.
5. The conversation context is sent to the Gemini API.
6. The generated response is stored as a regular message.
7. Socket.IO delivers the response to the frontend in real time.

This approach keeps AI conversations within the same messaging system without requiring a separate AI message collection.

## Database Design

| Collection | Purpose |
| --- | --- |
| Users | Stores user profiles, authentication details, and AI user identification. |
| Chats | Stores participants, latest message information, and unread message counts. |
| Messages | Stores text messages, media metadata, sender information, delivery status, and seen status. |

Both human and AI conversations use the same database models.

## Getting Started

### Prerequisites

- Node.js and npm
- Git
- MongoDB database or MongoDB Atlas account
- Google Gemini API key
- Cloudinary account

### 1. Clone the repository

```bash
git clone https://github.com/DwarkadhishKapse/HeyChat---Web-Chat-Application.git
cd HeyChat---Web-Chat-Application
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory and configure the required environment variables.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Start the backend development server:

```bash
npm run dev
```

### 3. Set up the frontend

Open a separate terminal from the project root:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend development server:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

> Environment variable names in the backend example are illustrative. Match them to the names used in the actual backend configuration. Ensure the backend CORS and frontend Socket.IO URL are configured for your local environment. Never commit API keys or `.env` files to GitHub.

## Deployment

| Service | Platform |
| --- | --- |
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Media Storage | Cloudinary |

## Key Learning Outcomes

Through this project, I gained practical experience in:

- Building full-stack applications using the MERN stack
- Designing real-time communication systems with Socket.IO
- Managing chat history, unread counts, and message status
- Integrating generative AI into an existing application architecture
- Building conversation context for AI-powered responses
- Implementing authentication and media upload workflows
- Deploying and debugging full-stack applications

## Future Enhancements

- Group conversations
- Message reactions, replies, and forwarding
- Voice messages
- Message search
- Message editing and deletion
- AI-powered conversation summaries
- Improved notification system

## Author

**Dwarkadhish Kapse**

GitHub: [DwarkadhishKapse](https://github.com/DwarkadhishKapse)

---

If you find this project useful or interesting, consider giving the repository a star.
