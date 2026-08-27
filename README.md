# 🤖 Flask Backend with Google Gemini Generative AI Integration

A clean, modular, and beginner-friendly Python Flask backend designed to power an AI Chatbot. It connects your existing **HTML, CSS, and JavaScript** frontend to the **Google Gemini API** for Natural Language Processing (NLP), conversational context retention, and generative AI responses.

---

## 📁 Project Structure

```text
chetan/
├── app.py                      # Main Flask application entry point with CORS & error handlers
├── config.py                   # Centralized configuration, environment variables, & system prompt
├── requirements.txt            # Python dependencies (Flask, Flask-CORS, google-generativeai, python-dotenv)
├── .env.example                # Sample environment configuration template
├── .env                        # Local environment file (store your secret API key here)
│
├── routes/
│   ├── __init__.py             # Routes package initialization
│   └── chat.py                 # API endpoints (/api/chat, /api/health, /api/clear-chat)
│
├── services/
│   ├── __init__.py             # Services package initialization
│   └── gemini_service.py       # Gemini API client, multi-turn chat session & context retention
│
└── utils/
    ├── __init__.py             # Utils package initialization
    └── helpers.py              # Request validation, response envelopes & sanitization helpers
```

---

## 🚀 Quick Setup & Installation

### Step 1: Clone or Navigate to Project Directory
```powershell
cd d:\chetan
```

### Step 2: Create and Activate a Python Virtual Environment
Creating a virtual environment ensures dependencies remain isolated.

**On Windows (PowerShell):**
```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```
*(If you see an execution policy error on PowerShell, run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` first)*

**On macOS / Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

### Step 3: Install Dependencies
```powershell
pip install -r requirements.txt
```

### Step 4: Configure Your Gemini API Key
1. Get a free API key from [Google AI Studio](https://aistudio.google.com/).
2. Open the `.env` file in the project root:
   ```env
   GEMINI_API_KEY=AIzaSyYourActualGeminiApiKeyHere
   PORT=5000
   FLASK_DEBUG=True
   GEMINI_MODEL=gemini-1.5-flash
   ```
3. Save the file.

### Step 5: Start the Flask Server
```powershell
python app.py
```

You will see:
```text
============================================================
 🤖 Google Gemini Flask AI Chatbot Backend
 🚀 Server running at: http://localhost:5000
 🧠 Gemini Model:     gemini-1.5-flash
 📡 Endpoints:
    - POST http://localhost:5000/api/chat
    - GET  http://localhost:5000/api/health
    - POST http://localhost:5000/api/clear-chat
============================================================
```

---

## 📡 API Endpoints Reference

### 1. Send Message / Chat with AI
- **URL**: `/api/chat`
- **Method**: `POST`
- **Headers**: `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "message": "Hello! Explain quantum computing in simple terms."
  }
  ```
- **Success Response (`200 OK`)**:
  ```json
  {
    "success": true,
    "response": "Quantum computing is a type of computation that harnesses the collective properties of quantum states..."
  }
  ```
- **Error Response (`400 Bad Request` or `502 Bad Gateway`)**:
  ```json
  {
    "success": false,
    "error": "The 'message' field cannot be empty or contain only whitespace."
  }
  ```

---

### 2. Health Check
- **URL**: `/api/health`
- **Method**: `GET`
- **Success Response (`200 OK`)**:
  ```json
  {
    "success": true,
    "service": "Flask Gemini AI Chatbot Backend",
    "status": "healthy",
    "model": "gemini-1.5-flash",
    "api_key_configured": true
  }
  ```

---

### 3. Clear Chat History / Reset Conversation Context
- **URL**: `/api/clear-chat`
- **Method**: `POST`
- **Headers**: `Content-Type: application/json`
- **Request Body** *(optional)*:
  ```json
  {}
  ```
- **Success Response (`200 OK`)**:
  ```json
  {
    "success": true,
    "message": "Conversation history cleared successfully."
  }
  ```

---

## 🌐 Frontend JavaScript Integration (`fetch`)

Below is the complete JavaScript code to connect your existing HTML/CSS UI with the Flask API:

```javascript
// =============================================================================
// Chatbot Backend API Client
// =============================================================================

const API_BASE_URL = "http://localhost:5000/api";

/**
 * Sends a user message to the Flask Gemini backend and returns the AI response.
 * @param {string} userMessage - Text entered by the user.
 * @returns {Promise<string>} - AI-generated response text.
 */
async function sendMessageToBackend(userMessage) {
  // Validate input locally before making the network call
  if (!userMessage || !userMessage.trim()) {
    throw new Error("Message cannot be empty.");
  }

  try {
    const response = await fetch(`${API_BASE_URL}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: userMessage.trim()
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || `Server returned error ${response.status}`);
    }

    return data.response;
  } catch (error) {
    console.error("Chatbot API Error:", error);
    throw error;
  }
}

/**
 * Resets the conversation session on the backend.
 * @returns {Promise<boolean>}
 */
async function clearBackendChatHistory() {
  try {
    const response = await fetch(`${API_BASE_URL}/clear-chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
    });

    const data = await response.json();
    return data.success === true;
  } catch (error) {
    console.error("Error clearing chat history:", error);
    return false;
  }
}

/**
 * Checks if the backend server is reachable and running.
 * @returns {Promise<boolean>}
 */
async function checkBackendHealth() {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    const data = await response.json();
    return data.success === true && data.status === "healthy";
  } catch (error) {
    console.error("Backend health check failed:", error);
    return false;
  }
}
```

### Example: Hooking into your existing Send Button & Chat UI

```javascript
// Example binding with standard UI elements (replace IDs with your UI's IDs)
const chatInput = document.getElementById("chat-input");
const sendButton = document.getElementById("send-btn");
const messagesContainer = document.getElementById("chat-messages");

async function handleSendMessage() {
  const messageText = chatInput.value.trim();
  if (!messageText) return;

  // 1. Render user message in UI
  appendMessage(messageText, "user");
  chatInput.value = "";

  // 2. Show typing / loading indicator in UI
  const typingIndicator = showTypingIndicator();

  try {
    // 3. Call Flask Backend
    const aiReply = await sendMessageToBackend(messageText);

    // 4. Remove typing indicator & render AI reply
    removeTypingIndicator(typingIndicator);
    appendMessage(aiReply, "bot");
  } catch (err) {
    removeTypingIndicator(typingIndicator);
    appendMessage(`⚠️ Error: ${err.message}`, "error");
  }
}

// Attach event listener
if (sendButton) {
  sendButton.addEventListener("click", handleSendMessage);
}
if (chatInput) {
  chatInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  });
}
```

---

## 🔄 End-to-End Execution Flow

```text
┌────────────────────────┐
│  1. User Types Message │
│    & Clicks "Send"     │
└───────────┬────────────┘
            │
            ▼
┌────────────────────────────────────────────────────────┐
│  2. Frontend (JavaScript fetch())                      │
│     - Validates non-empty input                        │
│     - Sends POST http://localhost:5000/api/chat        │
│     - Payload: {"message": "..."}                      │
└───────────┬────────────────────────────────────────────┘
            │
            ▼
┌────────────────────────────────────────────────────────┐
│  3. Flask Backend (routes/chat.py)                     │
│     - CORS validates origin                            │
│     - helpers.validate_chat_input() checks payload     │
│     - Forwards message to gemini_service               │
└───────────┬────────────────────────────────────────────┘
            │
            ▼
┌────────────────────────────────────────────────────────┐
│  4. Gemini Service (services/gemini_service.py)        │
│     - Loads active multi-turn ChatSession              │
│     - Sends prompt with system instructions to Gemini  │
│     - Manages conversation context & follow-ups        │
└───────────┬────────────────────────────────────────────┘
            │
            ▼
┌────────────────────────────────────────────────────────┐
│  5. Google Gemini Generative AI Cloud API              │
│     - Natural Language Processing (NLP) inference      │
│     - Context-aware generation & Markdown formatting   │
│     - Returns generated text candidate                 │
└───────────┬────────────────────────────────────────────┘
            │
            ▼
┌────────────────────────────────────────────────────────┐
│  6. Flask API Response (app.py / helpers.py)           │
│     - Packages text into standard JSON envelope        │
│     - Status 200: {"success": true, "response": "..."} │
└───────────┬────────────────────────────────────────────┘
            │
            ▼
┌────────────────────────────────────────────────────────┐
│  7. Chatbot UI (JavaScript)                            │
│     - Receives JSON response                           │
│     - Hides loading spinner                            │
│     - Renders AI response in the chat bubble UI        │
└────────────────────────────────────────────────────────┘
```
