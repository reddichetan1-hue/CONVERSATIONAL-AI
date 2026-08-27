/* ==========================================================================
   FLOW AI - JAVASCRIPT APP CONTROLLER & LOGIC
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const chatInput = document.getElementById('chat-input');
  const sendBtn = document.getElementById('send-btn');
  const messagesContainer = document.getElementById('messages-container');
  const welcomeSection = document.getElementById('welcome-section');
  const typingIndicator = document.getElementById('typing-indicator');
  const chatBody = document.getElementById('chat-body');

  const themeToggle = document.getElementById('theme-toggle');
  const newChatBtn = document.getElementById('new-chat-btn');
  const historyItems = document.querySelectorAll('.history-item');
  const suggestionCards = document.querySelectorAll('.suggestion-card');

  const menuToggleBtn = document.getElementById('menu-toggle-btn');
  const mobileCloseBtn = document.getElementById('mobile-close-btn');
  const sidebar = document.getElementById('sidebar');
  const sidebarBackdrop = document.getElementById('sidebar-backdrop');
  
  const micBtn = document.getElementById('mic-btn');
  const attachBtn = document.getElementById('attach-btn');
  const apiStatusBadge = document.getElementById('api-status-badge');
  const statusText = document.getElementById('status-text');

  // App State
  let activeChatId = 'chat-1';
  let isGenerating = false;
  let isFlaskBackendLive = false;
  let isRecording = false;

  // Conversations Store
  const conversationsStore = {
    'chat-1': [
      { sender: 'user', text: 'Hello, can you help me with generating an application idea for my project today?' },
      { sender: 'ai', text: 'You can tell me more about what you want to build, and I can help you brainstorm and evaluate ideas. What industry, technology stack, or specific target audience do you have in mind?' }
    ],
    'chat-2': [
      { sender: 'user', text: 'Draft 3 email subject lines for an AI launch.' },
      { sender: 'ai', text: 'Here are 3 high-converting subject lines:\n1. 🚀 Next-Gen Flow AI is Here – Transform Your Workflow Today\n2. The Future of AI Coding & Writing Has Arrived\n3. Say Goodbye to Repetitive Tasks with Flow AI Pro' }
    ],
    'chat-3': [
      { sender: 'user', text: 'Can you help debug a Python async script?' },
      { sender: 'ai', text: 'Certainly! Please paste your Python script and the traceback error log so I can analyze it.' }
    ]
  };

  /* --------------------------------------------------------------------------
     1. Initialization & Backend Connection Check
     -------------------------------------------------------------------------- */
  initTheme();
  checkFlaskBackendStatus();
  loadConversation(activeChatId);

  // Auto-resize input textarea
  chatInput.addEventListener('input', () => {
    chatInput.style.height = 'auto';
    chatInput.style.height = Math.min(chatInput.scrollHeight, 140) + 'px';
    
    // Enable/disable send button
    if (chatInput.value.trim().length > 0) {
      sendBtn.classList.remove('disabled');
    } else {
      sendBtn.classList.add('disabled');
    }
  });

  /* --------------------------------------------------------------------------
     2. Event Listeners: Sending Messages
     -------------------------------------------------------------------------- */
  // Click Send Button
  sendBtn.addEventListener('click', () => {
    handleSendMessage();
  });

  // Enter Key Handler (Shift + Enter for multi-line)
  chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  });

  // Click Suggestion Cards
  suggestionCards.forEach(card => {
    card.addEventListener('click', () => {
      const promptText = card.getAttribute('data-prompt');
      if (promptText) {
        chatInput.value = promptText;
        chatInput.style.height = 'auto';
        sendBtn.classList.remove('disabled');
        handleSendMessage();
      }
    });
  });

  /* --------------------------------------------------------------------------
     3. Message Handling Logic
     -------------------------------------------------------------------------- */
  function handleSendMessage() {
    const text = chatInput.value.trim();
    if (!text || isGenerating) return;

    // Reset input area
    chatInput.value = '';
    chatInput.style.height = 'auto';
    sendBtn.classList.add('disabled');

    // Hide welcome screen if visible
    if (!welcomeSection.classList.contains('hidden')) {
      welcomeSection.classList.add('hidden');
    }

    // Append User Message to UI & Store
    appendMessage('user', text);
    saveMessageToStore(activeChatId, 'user', text);

    // Scroll down
    scrollToBottom();

    // Show Typing Indicator & Generate AI Response
    showTypingIndicator();
    isGenerating = true;

    // If Flask backend is available, query live API, else simulate
    if (isFlaskBackendLive) {
      fetchFlaskGeminiResponse(text);
    } else {
      setTimeout(() => {
        const aiResponseText = generateSimulatedAIResponse(text);
        hideTypingIndicator();
        typewriterEffect('ai', aiResponseText);
      }, 1200);
    }
  }

  /* --------------------------------------------------------------------------
     4. Dynamic DOM Rendering Functions
     -------------------------------------------------------------------------- */
  function appendMessage(sender, text) {
    const row = document.createElement('div');
    row.className = `message-row ${sender}`;

    if (sender === 'user') {
      row.innerHTML = `
        <div class="message-bubble">
          <p>${escapeHTML(text)}</p>
        </div>
      `;
    } else {
      row.innerHTML = `
        <div class="ai-msg-avatar">
          <i class="fa-solid fa-brain-circuit"></i>
        </div>
        <div class="message-bubble">
          ${formatMarkdownText(text)}
          <div class="msg-actions">
            <button class="msg-action-btn copy-btn" title="Copy Message"><i class="fa-regular fa-copy"></i></button>
            <button class="msg-action-btn like-btn" title="Good Response"><i class="fa-regular fa-thumbs-up"></i></button>
            <button class="msg-action-btn dislike-btn" title="Bad Response"><i class="fa-regular fa-thumbs-down"></i></button>
          </div>
        </div>
      `;
    }

    messagesContainer.appendChild(row);

    // Attach Copy Event Handler
    if (sender === 'ai') {
      const copyBtn = row.querySelector('.copy-btn');
      if (copyBtn) {
        copyBtn.addEventListener('click', () => {
          navigator.clipboard.writeText(text);
          copyBtn.innerHTML = '<i class="fa-solid fa-check"></i>';
          setTimeout(() => {
            copyBtn.innerHTML = '<i class="fa-regular fa-copy"></i>';
          }, 2000);
        });
      }
    }
  }

  // Typewriter Streaming Animation for AI Response
  function typewriterEffect(sender, text) {
    const row = document.createElement('div');
    row.className = `message-row ${sender}`;

    row.innerHTML = `
      <div class="ai-msg-avatar">
        <i class="fa-solid fa-brain-circuit"></i>
      </div>
      <div class="message-bubble">
        <div class="stream-content"></div>
        <div class="msg-actions">
          <button class="msg-action-btn copy-btn" title="Copy Message"><i class="fa-regular fa-copy"></i></button>
          <button class="msg-action-btn like-btn" title="Good Response"><i class="fa-regular fa-thumbs-up"></i></button>
          <button class="msg-action-btn dislike-btn" title="Bad Response"><i class="fa-regular fa-thumbs-down"></i></button>
        </div>
      </div>
    `;

    messagesContainer.appendChild(row);
    const contentDiv = row.querySelector('.stream-content');
    
    let index = 0;
    const speed = 12; // ms per char

    function type() {
      if (index < text.length) {
        index += 2; // type 2 chars per tick for smooth pace
        contentDiv.innerHTML = formatMarkdownText(text.substring(0, index));
        scrollToBottom();
        setTimeout(type, speed);
      } else {
        contentDiv.innerHTML = formatMarkdownText(text);
        saveMessageToStore(activeChatId, 'ai', text);
        isGenerating = false;
        scrollToBottom();
      }
    }

    type();
  }

  function showTypingIndicator() {
    typingIndicator.classList.remove('hidden');
    scrollToBottom();
  }

  function hideTypingIndicator() {
    typingIndicator.classList.add('hidden');
  }

  function scrollToBottom() {
    chatBody.scrollTo({
      top: chatBody.scrollHeight,
      behavior: 'smooth'
    });
  }

  /* --------------------------------------------------------------------------
     5. Conversation & History Navigation
     -------------------------------------------------------------------------- */
  function loadConversation(chatId) {
    activeChatId = chatId;
    messagesContainer.innerHTML = '';

    // Highlight active history item
    historyItems.forEach(item => {
      if (item.getAttribute('data-id') === chatId) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    const messages = conversationsStore[chatId];
    if (messages && messages.length > 0) {
      welcomeSection.classList.add('hidden');
      messages.forEach(msg => appendMessage(msg.sender, msg.text));
      scrollToBottom();
    } else {
      welcomeSection.classList.remove('hidden');
    }
  }

  // History Item Click Handlers
  historyItems.forEach(item => {
    item.addEventListener('click', () => {
      const chatId = item.getAttribute('data-id');
      loadConversation(chatId);
      closeMobileSidebar();
    });
  });

  // "+ New Chat" Button Handler
  newChatBtn.addEventListener('click', () => {
    const newId = 'chat-' + (Object.keys(conversationsStore).length + 1);
    conversationsStore[newId] = [];
    
    // Add temporary new history item
    const todayGroup = document.querySelector('.history-group .group-title').parentElement;
    const newItem = document.createElement('div');
    newItem.className = 'history-item active';
    newItem.setAttribute('data-id', newId);
    newItem.innerHTML = `
      <i class="fa-regular fa-message item-icon"></i>
      <span class="item-title">New Conversation</span>
      <div class="item-actions"><i class="fa-solid fa-ellipsis-vertical"></i></div>
    `;

    newItem.addEventListener('click', () => loadConversation(newId));
    todayGroup.insertBefore(newItem, todayGroup.children[1]);

    loadConversation(newId);
    closeMobileSidebar();
  });

  function saveMessageToStore(chatId, sender, text) {
    if (!conversationsStore[chatId]) {
      conversationsStore[chatId] = [];
    }
    conversationsStore[chatId].push({ sender, text });

    // Update history title if it's the first user message
    const activeItem = document.querySelector(`.history-item[data-id="${chatId}"]`);
    if (activeItem && sender === 'user' && conversationsStore[chatId].length === 1) {
      const titleSpan = activeItem.querySelector('.item-title');
      if (titleSpan) {
        titleSpan.textContent = text.length > 24 ? text.substring(0, 24) + '...' : text;
      }
    }
  }

  /* --------------------------------------------------------------------------
     6. Theme Switcher (Light / Dark Mode)
     -------------------------------------------------------------------------- */
  function initTheme() {
    const savedTheme = localStorage.getItem('flow_ai_theme');
    if (savedTheme === 'light') {
      document.body.classList.add('light-mode');
      document.body.classList.remove('dark-mode');
    } else {
      document.body.classList.add('dark-mode');
      document.body.classList.remove('light-mode');
    }
  }

  themeToggle.addEventListener('click', () => {
    if (document.body.classList.contains('light-mode')) {
      document.body.classList.remove('light-mode');
      document.body.classList.add('dark-mode');
      localStorage.setItem('flow_ai_theme', 'dark');
    } else {
      document.body.classList.remove('dark-mode');
      document.body.classList.add('light-mode');
      localStorage.setItem('flow_ai_theme', 'light');
    }
  });

  /* --------------------------------------------------------------------------
     7. Mobile Sidebar Drawer Controls
     -------------------------------------------------------------------------- */
  menuToggleBtn.addEventListener('click', () => {
    sidebar.classList.add('open');
    sidebarBackdrop.classList.add('active');
  });

  mobileCloseBtn.addEventListener('click', closeMobileSidebar);
  sidebarBackdrop.addEventListener('click', closeMobileSidebar);

  function closeMobileSidebar() {
    sidebar.classList.remove('open');
    sidebarBackdrop.classList.remove('active');
  }

  /* --------------------------------------------------------------------------
     8. Extra UI Features (Mic Simulation & File Upload)
     -------------------------------------------------------------------------- */
  micBtn.addEventListener('click', () => {
    if (!isRecording) {
      isRecording = true;
      micBtn.classList.add('recording');
      chatInput.placeholder = 'Listening... Speak now...';
      
      // Simulate speech recognition result after 2.5s
      setTimeout(() => {
        isRecording = false;
        micBtn.classList.remove('recording');
        chatInput.placeholder = 'Message Flow AI...';
        chatInput.value = 'Explain how neural networks process natural language';
        chatInput.dispatchEvent(new Event('input'));
      }, 2500);
    } else {
      isRecording = false;
      micBtn.classList.remove('recording');
      chatInput.placeholder = 'Message Flow AI...';
    }
  });

  attachBtn.addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        chatInput.value += ` [Attached File: ${file.name}] `;
        chatInput.dispatchEvent(new Event('input'));
      }
    };
    input.click();
  });

  /* --------------------------------------------------------------------------
     9. AI Response Engine (Simulated & Flask Gemini Fetch)
     -------------------------------------------------------------------------- */
  async function checkFlaskBackendStatus() {
    try {
      const res = await fetch('/api/health', { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        if (data.status === 'ok') {
          isFlaskBackendLive = true;
          statusText.textContent = 'Gemini Live API';
          apiStatusBadge.style.borderColor = 'rgba(0, 230, 118, 0.4)';
          apiStatusBadge.style.color = '#00e676';
        }
      }
    } catch (e) {
      // Backend not running, use fallback simulated engine
      isFlaskBackendLive = false;
      statusText.textContent = 'Simulated AI Engine';
    }
  }

  async function fetchFlaskGeminiResponse(userPrompt) {
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: userPrompt })
      });
      const data = await res.json();
      hideTypingIndicator();
      if (data.response) {
        typewriterEffect('ai', data.response);
      } else {
        typewriterEffect('ai', 'Error received from Gemini backend. Falling back to default assistant logic.');
      }
    } catch (err) {
      hideTypingIndicator();
      const fallbackText = generateSimulatedAIResponse(userPrompt);
      typewriterEffect('ai', fallbackText);
    }
  }

  function generateSimulatedAIResponse(prompt) {
    const query = prompt.toLowerCase();

    if (query.includes('idea') || query.includes('application') || query.includes('project')) {
      return `Here are 3 innovative application ideas tailored for modern AI & web developers:\n\n` +
             `1. **FlowDesk AI**: Smart contextual workspace assistant that auto-summarizes browser tabs, active projects, and code commits into actionable daily briefs.\n` +
             `2. **DevPulse Analytics**: Real-time AI code reviewer that monitors Git diffs and suggests architecture improvements with zero setup.\n` +
             `3. **Cognitive Notes**: Glassmorphic markdown editor with instant Gemini RAG search over your personal PDF library.\n\n` +
             `Which one would you like to explore or prototype first?`;
    }

    if (query.includes('write') || query.includes('email') || query.includes('campaign')) {
      return `Here is a high-converting launch email draft:\n\n` +
             `**Subject:** Meet Flow AI – The Assistant Built for Your Creative Flow 🚀\n\n` +
             `Hi [Name],\n\n` +
             `We are thrilled to introduce **Flow AI Pro v2.5**! Designed with a sleek glassmorphic UI and powered by Google Gemini, Flow AI turns complex ideas into finished projects faster than ever.\n\n` +
             `**Key Features:**\n` +
             `- Instant data analysis & Q3 trend reports\n` +
             `- Code debugging & snippet generation\n` +
             `- Ambient theme customization\n\n` +
             `[Try Flow AI Today ->]\n\nBest regards,\nThe Flow AI Team`;
    }

    if (query.includes('analyze') || query.includes('data') || query.includes('trend')) {
      return `### Q3 Market Analysis & Growth Drivers\n\n` +
             `Based on current industry data, here are the key insights:\n\n` +
             `- 📈 **Generative AI Adoption**: Grew by **42% YoY** across enterprise software.\n` +
             `- 🎨 **UI/UX Paradigms**: Glassmorphism and ambient dark modes experienced a **65% increase** in user satisfaction ratings.\n` +
             `- ⚡ **Response Speed**: Latency reduction under 300ms increased session retention by **3.5x**.\n\n` +
             `Would you like a visual chart breakdown of these metrics?`;
    }

    if (query.includes('quantum') || query.includes('learn')) {
      return `**Quantum Computing Principles Explained Simply:**\n\n` +
             `1. **Classical Bit**: Like a light switch that is strictly **0 (Off)** or **1 (On)**.\n` +
             `2. **Qubit (Quantum Bit)**: Like a spinning coin on a table. While spinning, it is simultaneously **both Heads and Tails (Superposition)**.\n` +
             `3. **Entanglement**: Two qubits become linked so that measuring one instantly determines the state of the other, no matter how far apart they are!\n\n` +
             `This allows quantum computers to solve complex encryption and molecular modeling problems millions of times faster!`;
    }

    return `Thank you for asking about "${escapeHTML(prompt)}"! As **Flow AI**, I am ready to assist you with writing, code optimization, data analysis, or strategic brainstorming. Let me know if you would like me to generate code, write a summary, or outline a project architecture!`;
  }

  /* --------------------------------------------------------------------------
     10. Utility Helper Functions
     -------------------------------------------------------------------------- */
  function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
      tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
  }

  function formatMarkdownText(text) {
    let formatted = escapeHTML(text);

    // Code blocks ```code```
    formatted = formatted.replace(/```([\s\S]*?)```/g, (match, p1) => {
      return `<pre><code>${p1.trim()}</code></pre>`;
    });

    // Inline code `code`
    formatted = formatted.replace(/`([^`]+)`/g, '<code>$1</code>');

    // Bold **text**
    formatted = formatted.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

    // Newlines to <br>
    formatted = formatted.replace(/\n/g, '<br>');

    return formatted;
  }
});
