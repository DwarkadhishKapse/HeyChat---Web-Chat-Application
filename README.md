# HeyChat – Real-Time Chat Application with AI Assistant

HeyChat is a full-stack, real-time messaging application inspired by WhatsApp. Built using the MERN stack and Socket.IO, it enables users to communicate through instant messaging, share media and files, and interact with a personal AI assistant called **HeyAI**.

The application combines real-time communication, persistent conversation history, JWT-based authentication, and generative AI integration in a single platform.

## Live Demo

- **Application:** [HeyChat](https://heychat-coral.vercel.app/)
- **Repository:** [GitHub](https://github.com/DwarkadhishKapse/HeyChat---Web-Chat-Application)

## Features

### Real-Time Messaging

- One-to-one instant messaging using Socket.IO
- Message delivery and seen indicators
- Message timestamps and stored conversation history
- Real-time typing indicators with usernames
- Live online and offline indicators in chat headers and the sidebar. An account stays online while any of its sessions are connected.
- Animated feedback while text messages are sending
- Unread message counts
- Latest message preview in the chat sidebar
- Conversation search by contact name or latest message, plus an unread filter
- A searchable People directory that updates when someone signs up and excludes your own account
- New direct conversations appear for both participants as soon as they are opened
- Automatic history and sidebar refresh after reconnecting
- Retryable sends that preserve the current draft and prevent duplicate messages
- Automatic scrolling to recent messages

### Media and File Sharing

- Image, video, and document sharing
- Cloudinary-based media storage for supported files up to 10 MB
- Image and video previews
- Image, video, and attachment upload progress, followed by a finishing state while the server saves the message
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
- Dedicated AI avatar and assistant label

### Authentication and User Interface

- User registration and login
- JWT-based authentication
- Password hashing using bcryptjs
- Protected application routes
- Conversation access restricted to participants
- Responsive sign-in and sign-up pages, mobile-friendly chat navigation, and sign-out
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

- Node.js 22.12 or later and npm
- Git
- MongoDB database or MongoDB Atlas account
- Google Gemini API key for HeyAI replies
- Cloudinary account for attachments

### 1. Clone the repository

```bash
git clone https://github.com/DwarkadhishKapse/HeyChat---Web-Chat-Application.git
cd HeyChat---Web-Chat-Application
```

### 2. Set up the backend

```bash
cd backend
npm ci
```

Create a `.env` file inside the backend directory and configure the required environment variables.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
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
npm ci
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

Both apps include a `.env.example` template. Text chat requires MongoDB and a JWT signing secret. Set the Gemini key to enable HeyAI replies and the Cloudinary credentials to enable attachments. Keep real credentials in local environment files or your hosting provider’s secret store.

## Checks

From the repository root, run `npm --prefix frontend test`, `npm --prefix frontend run lint`, and `npm --prefix frontend run build`. GitHub Actions also runs the backend tests and syntax checks.

## Deployment

| Service | Platform |
| --- | --- |
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Media Storage | Cloudinary |

Set the Vercel project root to `frontend` and set `VITE_API_URL` to the public Render backend origin. On Render, set the root directory to `backend`, use `npm ci` as the build command, and use `npm start` as the start command. Set `CLIENT_URL` on Render to the allowed frontend origins, separated by commas. Deploy the backend first so the current frontend has the attachment and real-time endpoints it expects.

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
