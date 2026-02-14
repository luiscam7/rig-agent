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
  headerDiv.textContent = role === "user" ? "You" : "🤖 Agent";

  const contentDiv = document.createElement("div");
  contentDiv.className = "message-content";
  contentDiv.textContent = content;

  messageDiv.appendChild(headerDiv);
  messageDiv.appendChild(contentDiv);
  messagesContainer.appendChild(messageDiv);

  // Scroll to bottom
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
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
