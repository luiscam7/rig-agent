import { invoke } from "@tauri-apps/api/core";
import "./styles.css";

interface Message {
  role: string;
  content: string;
}

// Persona presets
const PERSONAS = {
  helpful: "You are a helpful AI assistant. You provide clear, accurate, and concise answers to questions.",
  creative: "You are a creative writer. You help craft engaging stories, poems, and creative content with vivid descriptions.",
  technical: "You are a technical expert. You provide detailed technical explanations and help solve programming and engineering problems.",
  friendly: "You are a friendly chatbot. You're casual, conversational, and always try to keep the mood light and positive.",
  custom: "",
};

// State
let isInitialized = false;
let currentPersona = "helpful";

// DOM Elements
const messagesContainer = document.getElementById("messages") as HTMLDivElement;
const messageInput = document.getElementById("message-input") as HTMLTextAreaElement;
const sendBtn = document.getElementById("send-btn") as HTMLButtonElement;
const clearBtn = document.getElementById("clear-btn") as HTMLButtonElement;
const settingsBtn = document.getElementById("settings-btn") as HTMLButtonElement;
const settingsPanel = document.getElementById("settings-panel") as HTMLDivElement;
const closeSettingsBtn = document.getElementById("close-settings") as HTMLButtonElement;
const saveSettingsBtn = document.getElementById("save-settings") as HTMLButtonElement;
const apiKeyInput = document.getElementById("api-key") as HTMLInputElement;
const modelSelect = document.getElementById("model-select") as HTMLSelectElement;
const personaSelect = document.getElementById("persona-select") as HTMLSelectElement;
const customPersonaGroup = document.getElementById("custom-persona-group") as HTMLDivElement;
const customPersonaInput = document.getElementById("custom-persona") as HTMLTextAreaElement;
const statusText = document.getElementById("status-text") as HTMLSpanElement;
const thinkingIndicator = document.getElementById("thinking-indicator") as HTMLDivElement;

// Event Listeners
sendBtn.addEventListener("click", sendMessage);
clearBtn.addEventListener("click", clearChat);
settingsBtn.addEventListener("click", () => settingsPanel.classList.add("open"));
closeSettingsBtn.addEventListener("click", () => settingsPanel.classList.remove("open"));
saveSettingsBtn.addEventListener("click", saveSettings);

messageInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

personaSelect.addEventListener("change", () => {
  if (personaSelect.value === "custom") {
    customPersonaGroup.style.display = "block";
  } else {
    customPersonaGroup.style.display = "none";
    currentPersona = personaSelect.value;
  }
});

// Auto-resize textarea
messageInput.addEventListener("input", () => {
  messageInput.style.height = "auto";
  messageInput.style.height = messageInput.scrollHeight + "px";
});

// Functions
async function saveSettings() {
  const apiKey = apiKeyInput.value.trim();
  const model = modelSelect.value;

  if (!apiKey) {
    alert("Please enter your HuggingFace API token");
    return;
  }

  try {
    saveSettingsBtn.disabled = true;
    saveSettingsBtn.textContent = "Initializing...";

    await invoke("init_agent", {
      request: {
        api_key: apiKey,
        model_name: model,
      },
    });

    // Set persona
    const persona =
      personaSelect.value === "custom"
        ? customPersonaInput.value.trim()
        : PERSONAS[personaSelect.value as keyof typeof PERSONAS];

    if (persona) {
      await invoke("set_persona", {
        request: { persona },
      });
    }

    isInitialized = true;
    statusText.textContent = `✅ Connected - Model: ${model}`;
    statusText.style.color = "var(--success)";
    settingsPanel.classList.remove("open");

    // Enable input
    messageInput.disabled = false;
    sendBtn.disabled = false;
    messageInput.focus();
  } catch (error) {
    alert(`Failed to initialize: ${error}`);
  } finally {
    saveSettingsBtn.disabled = false;
    saveSettingsBtn.textContent = "Save & Initialize";
  }
}

async function sendMessage() {
  if (!isInitialized) {
    alert("Please configure the agent first (click settings icon)");
    return;
  }

  const message = messageInput.value.trim();
  if (!message) return;

  // Add user message to UI
  addMessageToUI("user", message);
  messageInput.value = "";
  messageInput.style.height = "auto";

  // Disable input while processing
  messageInput.disabled = true;
  sendBtn.disabled = true;
  thinkingIndicator.style.display = "flex";

  try {
    const response = await invoke<string>("send_message", {
      request: { message },
    });

    addMessageToUI("agent", response);
  } catch (error) {
    addMessageToUI("agent", `Error: ${error}`);
  } finally {
    messageInput.disabled = false;
    sendBtn.disabled = false;
    thinkingIndicator.style.display = "none";
    messageInput.focus();
  }
}

function addMessageToUI(role: string, content: string) {
  const messageDiv = document.createElement("div");
  messageDiv.className = `message ${role}`;

  const headerDiv = document.createElement("div");
  headerDiv.className = "message-header";

  const nameSpan = document.createElement("span");
  nameSpan.textContent = role === "user" ? "You" : "🤖 Agent";
  headerDiv.appendChild(nameSpan);

  const timestampSpan = document.createElement("span");
  timestampSpan.className = "message-timestamp";
  timestampSpan.textContent = formatTimestamp(new Date());
  headerDiv.appendChild(timestampSpan);

  const contentDiv = document.createElement("div");
  contentDiv.className = "message-content";

  // For agent messages, render markdown; for user messages, use plain text
  if (role === "agent") {
    contentDiv.innerHTML = renderMarkdown(content);
  } else {
    contentDiv.textContent = content;
  }

  // Add copy button
  const copyBtn = document.createElement("button");
  copyBtn.className = "copy-btn";
  copyBtn.innerHTML = "📋 Copy";
  copyBtn.onclick = () => copyToClipboard(content, copyBtn);

  messageDiv.appendChild(headerDiv);
  messageDiv.appendChild(contentDiv);
  messageDiv.appendChild(copyBtn);
  messagesContainer.appendChild(messageDiv);

  // Scroll to bottom with smooth animation
  setTimeout(() => {
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }, 10);
}

function formatTimestamp(date: Date): string {
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}

function renderMarkdown(text: string): string {
  let html = text;

  // Code blocks (triple backticks)
  html = html.replace(/```(\w+)?\n([\s\S]*?)```/g, (_, lang, code) => {
    return `<pre><code>${escapeHtml(code.trim())}</code></pre>`;
  });

  // Inline code
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');

  // Bold
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/__(.+?)__/g, '<strong>$1</strong>');

  // Italic
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
  html = html.replace(/_(.+?)_/g, '<em>$1</em>');

  // Links
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>');

  // Headers
  html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>');
  html = html.replace(/^# (.+)$/gm, '<h1>$1</h1>');

  // Blockquotes
  html = html.replace(/^> (.+)$/gm, '<blockquote>$1</blockquote>');

  // Unordered lists
  html = html.replace(/^\* (.+)$/gm, '<li>$1</li>');
  html = html.replace(/^- (.+)$/gm, '<li>$1</li>');
  html = html.replace(/(<li>.*<\/li>\n?)+/g, '<ul>$&</ul>');

  // Ordered lists
  html = html.replace(/^\d+\. (.+)$/gm, '<li>$1</li>');

  // Paragraphs
  html = html.split('\n\n').map(para => {
    if (para.trim() && !para.startsWith('<')) {
      return `<p>${para}</p>`;
    }
    return para;
  }).join('\n');

  return html;
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

async function copyToClipboard(text: string, button: HTMLButtonElement) {
  try {
    await navigator.clipboard.writeText(text);
    const originalText = button.innerHTML;
    button.innerHTML = "✓ Copied!";
    button.classList.add("copied");

    setTimeout(() => {
      button.innerHTML = originalText;
      button.classList.remove("copied");
    }, 2000);
  } catch (err) {
    console.error('Failed to copy:', err);
    button.innerHTML = "✗ Failed";
    setTimeout(() => {
      button.innerHTML = "📋 Copy";
    }, 2000);
  }
}

async function clearChat() {
  if (!isInitialized) return;

  if (confirm("Clear chat history?")) {
    try {
      await invoke("clear_history");
      messagesContainer.innerHTML = "";
      addMessageToUI("agent", "Chat history cleared. How can I help you?");
    } catch (error) {
      alert(`Failed to clear history: ${error}`);
    }
  }
}

// Initialize
messageInput.disabled = true;
sendBtn.disabled = true;

// Check for saved API key (optional - could add localStorage support)
console.log("Rig Agent initialized. Please configure in settings.");
