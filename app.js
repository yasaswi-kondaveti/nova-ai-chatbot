/* ============================================================
   NOVA CHATBOT — app.js
   Sections:
     1. Configuration
     2. State Variables
     3. DOM References
     4. API Key Management
     5. Input Handling
     6. Chat UI Functions
     7. Message Formatting
     8. API Call & Retry Logic
     9. Send Message (main function)
   ============================================================ */


/* ============================================================
   1. CONFIGURATION
   ============================================================ */

// The OpenRouter API endpoint
const API_URL = 'https://openrouter.ai/api/v1/chat/completions';

// System prompt — defines the bot's personality
const SYSTEM_PROMPT = 'You are Nova, a smart and friendly AI assistant. Be helpful, clear, and concise. Use markdown for code.';

// Max characters per message
const MAX_TOKENS = 1024;

// If the selected model fails, try these in order.
// 'openrouter/free' always works — it auto-picks any available free model.
const FALLBACK_MODELS = [
  'openrouter/free'
];


/* ============================================================
   2. STATE VARIABLES
   ============================================================ */

let apiKey   = localStorage.getItem('nova_or_key') || ''; // Saved API key
let messages = [];     // Full conversation history sent to API
let isLoading = false; // Prevents sending while waiting for response


/* ============================================================
   3. DOM REFERENCES — grab elements once at the top
   ============================================================ */
const chatEl      = document.getElementById('chat-container');
const inputEl     = document.getElementById('user-input');
const sendBtn     = document.getElementById('send-btn');
const keyInput    = document.getElementById('api-key-input');
const keyStatus   = document.getElementById('key-status');
const charCount   = document.getElementById('char-count');
const modelSelect = document.getElementById('model-select');


/* ============================================================
   4. API KEY MANAGEMENT
   ============================================================ */

// If a key was previously saved, pre-fill the input and show status
if (apiKey) {
  keyInput.value = apiKey;
  keyStatus.textContent = '✓ Key loaded';
  keyStatus.className = 'key-ok';
}

// Save key when button is clicked
document.getElementById('save-key-btn').onclick = () => {
  const val = keyInput.value.trim();

  // Basic validation — OpenRouter keys always start with sk-or-
  if (!val.startsWith('sk-or-')) {
    keyStatus.textContent = '✗ Should start with sk-or-...';
    keyStatus.className = 'key-err';
    return;
  }

  // Save to localStorage so it persists on page refresh
  apiKey = val;
  localStorage.setItem('nova_or_key', apiKey);

  keyStatus.textContent = '✓ Saved!';
  keyStatus.className = 'key-ok';
  setTimeout(() => keyStatus.textContent = '', 2000);
};


/* ============================================================
   5. INPUT HANDLING
   ============================================================ */

// Auto-expand textarea height as user types
inputEl.addEventListener('input', () => {
  inputEl.style.height = 'auto';
  inputEl.style.height = Math.min(inputEl.scrollHeight, 120) + 'px';
  charCount.textContent = `${inputEl.value.length} / 4000`;
});

// Send on Enter key (Shift+Enter adds a new line instead)
inputEl.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

// When a suggestion chip is clicked, fill the input and send
function useSuggestion(el) {
  inputEl.value = el.textContent;
  inputEl.dispatchEvent(new Event('input')); // Trigger height + char count update
  sendMessage();
}

// Clear all messages and reset to welcome screen
function clearChat() {
  messages = [];
  chatEl.innerHTML = `
    <div id="welcome">
      <div class="welcome-icon">
        <div class="welcome-icon-inner">◈</div>
        <div class="welcome-icon-ring"></div>
      </div>
      <h2>New Conversation</h2>
      <p>Choose a model above and start asking!</p>
      <div class="chips">
        <div class="chip" onclick="useSuggestion(this)">Explain a concept</div>
        <div class="chip" onclick="useSuggestion(this)">Write Python code</div>
        <div class="chip" onclick="useSuggestion(this)">Debug my code</div>
        <div class="chip" onclick="useSuggestion(this)">Summarize text</div>
      </div>
    </div>`;
}


/* ============================================================
   6. CHAT UI FUNCTIONS
   ============================================================ */

/**
 * Append a message bubble to the chat.
 * @param {string} role  - 'user' or 'ai'
 * @param {string} text  - Message content (supports markdown)
 */
function appendMsg(role, text) {
  // Remove welcome screen on first message
  const welcome = document.getElementById('welcome');
  if (welcome) welcome.remove();

  // Build: <div class="message user/ai">
  const wrap = document.createElement('div');
  wrap.className = `message ${role}`;

  // Avatar (shows initials or icon)
  const av = document.createElement('div');
  av.className = 'avatar';
  av.textContent = role === 'user' ? 'Y' : '◈';

  // Message bubble with formatted content
  const bub = document.createElement('div');
  bub.className = 'bubble';
  bub.innerHTML = formatText(text);

  wrap.appendChild(av);
  wrap.appendChild(bub);
  chatEl.appendChild(wrap);

  // Auto-scroll to latest message
  chatEl.scrollTop = chatEl.scrollHeight;
}

/**
 * Show the animated typing indicator (three bouncing dots).
 * Must call removeTyping() after the response arrives.
 */
function showTyping() {
  const welcome = document.getElementById('welcome');
  if (welcome) welcome.remove();

  const wrap = document.createElement('div');
  wrap.className = 'message ai';
  wrap.id = 'typing'; // ID so we can remove it later

  const av = document.createElement('div');
  av.className = 'avatar';
  av.textContent = '◈';

  const bub = document.createElement('div');
  bub.className = 'bubble typing-bubble';
  bub.innerHTML = `
    <div class="typing-dot"></div>
    <div class="typing-dot"></div>
    <div class="typing-dot"></div>`;

  wrap.appendChild(av);
  wrap.appendChild(bub);
  chatEl.appendChild(wrap);
  chatEl.scrollTop = chatEl.scrollHeight;
}

/** Remove the typing indicator from the DOM. */
function removeTyping() {
  const t = document.getElementById('typing');
  if (t) t.remove();
}


/* ============================================================
   7. MESSAGE FORMATTING (basic Markdown → HTML)
   ============================================================ */

/**
 * Convert markdown-like syntax to safe HTML for display.
 * Handles: code blocks, inline code, bold, italic, line breaks.
 */
function formatText(t) {
  // ```code blocks``` → <pre><code>
  t = t.replace(/```(\w*)\n?([\s\S]*?)```/g, (_, lang, code) =>
    `<pre><code>${escapeHtml(code.trim())}</code></pre>`);

  // `inline code` → <code>
  t = t.replace(/`([^`]+)`/g, '<code>$1</code>');

  // **bold** → <strong>
  t = t.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

  // *italic* → <em>
  t = t.replace(/\*(.*?)\*/g, '<em>$1</em>');

  // Newlines → <br>
  t = t.replace(/\n/g, '<br>');

  return t;
}

/**
 * Escape HTML special characters to prevent XSS in code blocks.
 */
function escapeHtml(s) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}


/* ============================================================
   8. API CALL & RETRY LOGIC
   ============================================================ */

/**
 * Make a single API call to OpenRouter.
 * @param {string} model  - Model ID string
 * @param {Array}  msgs   - Conversation history array
 * @returns {Object}      - { reply, model }
 * @throws {Error}        - On HTTP error or empty response
 */
async function callAPI(model, msgs) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'HTTP-Referer': window.location.origin || 'https://nova-chatbot.netlify.app',
      'X-Title': 'Nova Chatbot'
    },
    body: JSON.stringify({
      model,
      max_tokens: MAX_TOKENS,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...msgs // Spread full conversation history for context
      ]
    })
  });

  const data = await response.json();

  // Throw a readable error if request failed
  if (!response.ok) {
    throw new Error(data.error?.message || `HTTP ${response.status}`);
  }

  // Extract the reply text
  const reply = data.choices?.[0]?.message?.content;
  if (!reply) throw new Error('Empty response from model.');

  return { reply, model };
}


/* ============================================================
   9. SEND MESSAGE — main function triggered by button / Enter
   ============================================================ */
async function sendMessage() {
  const text = inputEl.value.trim();

  // Don't send if empty or already waiting
  if (!text || isLoading) return;

  // Make sure the user has set an API key
  if (!apiKey) {
    keyStatus.textContent = '✗ Enter your OpenRouter key first!';
    keyStatus.className = 'key-err';
    keyInput.focus();
    return;
  }

  // --- Lock UI while waiting ---
  isLoading = true;
  sendBtn.disabled = true;
  inputEl.value = '';
  inputEl.style.height = 'auto';
  charCount.textContent = '0 / 4000';

  // Add user message to history and render it
  messages.push({ role: 'user', content: text });
  appendMsg('user', text);
  showTyping();

  // Build the model list: selected first, then fallbacks (no duplicates)
  const selectedModel = modelSelect.value;
  const tryModels = [
    selectedModel,
    ...FALLBACK_MODELS.filter(m => m !== selectedModel)
  ];

  let lastErr = null;
  let success = false;

  // Try each model in order until one works
  for (const model of tryModels) {
    try {
      const { reply, model: usedModel } = await callAPI(model, messages);

      // Add AI reply to history
      messages.push({ role: 'assistant', content: reply });
      removeTyping();

      // If we fell back to a different model, show a note
      const note = (usedModel !== selectedModel)
        ? `\n\n*[Switched to ${usedModel.split('/')[1]} — original model unavailable]*`
        : '';

      appendMsg('ai', reply + note);
      success = true;
      break; // Stop trying models

    } catch (err) {
      lastErr = err;

      // Don't retry on auth errors — the key itself is wrong
      if (err.message.includes('401') || err.message.includes('Invalid API')) break;

      // Otherwise try the next fallback model
      continue;
    }
  }

  // If all models failed, show a helpful error message
  if (!success) {
    removeTyping();

    let hint = '**Tip:** Try selecting a different model, or check your key at openrouter.ai/keys';
    if (lastErr?.message?.includes('401')) {
      hint = '**Your API key is invalid.** Get a free key at openrouter.ai/keys';
    }
    if (lastErr?.message?.includes('402')) {
      hint = '**Account issue.** Check your OpenRouter account at openrouter.ai';
    }

    appendMsg('ai', `⚠️ **All models failed.**\n\n**Error:** ${lastErr?.message}\n\n${hint}`);

    // Remove the failed user message from history so user can retry cleanly
    messages.pop();
  }

  // --- Unlock UI ---
  isLoading = false;
  sendBtn.disabled = false;
  inputEl.focus();
}
