# 🦀 Rig Agent - Desktop AI Agent

A modern desktop AI agent built with **Tauri 2**, **Rust**, and **rig-core** framework, powered by open-source models from HuggingFace.

![Rig Agent](screenshots/placeholder.png)

## ✨ Features

- 🤖 **Conversational AI** - Natural chat interface with context-aware responses
- 🛠️ **Tool Use** - Built-in tools (current time, calculator) with extensible architecture
- 🎭 **Persona System** - Switch between different AI personalities
- 🔄 **Conversation History** - Maintains context across messages
- 🌐 **Open Source Models** - Uses HuggingFace Inference API (Mistral, Llama, Phi-4, Gemma)
- 🎨 **Modern UI** - Clean, dark-themed interface with real-time streaming indicators
- 🚀 **Cross-platform** - Works on macOS, Windows, and Linux

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or later) - [Download](https://nodejs.org/)
- **Rust** (latest stable) - [Install via rustup](https://rustup.rs/)
- **Tauri CLI** - Installed automatically via npm
- **HuggingFace Account** - [Sign up](https://huggingface.co/join)

## 🔑 Getting HuggingFace API Token

1. Go to [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens)
2. Click "New token"
3. Give it a name (e.g., "rig-agent")
4. Select "Read" access
5. Copy the token (starts with `hf_...`)

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/luiscam7/rig-agent.git
cd rig-agent
```

### 2. Install dependencies

```bash
npm install
```

### 3. Run the app

```bash
npm run tauri dev
```

### 4. Configure the agent

1. Click the ⚙️ settings icon
2. Enter your HuggingFace API token
3. Select a model (default: Mistral 7B Instruct)
4. Choose a persona or create a custom one
5. Click "Save & Initialize"

### 5. Start chatting!

Type your message and press Enter (Shift+Enter for new lines).

## 🏗️ Architecture

### Tech Stack

```
┌─────────────────────────────────────┐
│         Frontend (Vanilla TS)       │
│  - Chat UI, Settings, State Mgmt    │
└──────────────┬──────────────────────┘
               │ Tauri IPC
┌──────────────▼──────────────────────┐
│         Tauri 2 (Rust)              │
│  - IPC Commands, State Management   │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│          Rig-Core Agent             │
│  - LLM Integration                  │
│  - Tool Execution                   │
│  - Conversation Context             │
└──────────────┬──────────────────────┘
               │ HTTP API
┌──────────────▼──────────────────────┐
│      HuggingFace Inference API      │
│  - Model Inference (Mistral, etc.)  │
└─────────────────────────────────────┘
```

### Project Structure

```
rig-agent/
├── src/                      # Frontend source
│   ├── index.html           # Main HTML
│   ├── main.ts              # TypeScript entry
│   └── styles.css           # Styling
├── src-tauri/               # Rust backend
│   ├── src/
│   │   ├── main.rs         # Entry point
│   │   ├── lib.rs          # Tauri app setup
│   │   ├── agent.rs        # Rig agent implementation
│   │   ├── commands.rs     # Tauri IPC commands
│   │   └── tools.rs        # Agent tools (time, calc)
│   ├── Cargo.toml          # Rust dependencies
│   └── tauri.conf.json     # Tauri configuration
├── .env.example            # Environment template
├── LICENSE                 # MIT License
└── README.md              # This file
```

### Rust Backend

The Rust backend uses `rig-core` to build an AI agent with the following components:

**Agent Module** (`agent.rs`):
- Manages agent state and configuration
- Handles HuggingFace client initialization
- Maintains conversation history
- Builds context from previous messages

**Tools Module** (`tools.rs`):
- `GetCurrentTimeTool` - Returns current date/time
- `CalculatorTool` - Evaluates arithmetic expressions
- Extensible architecture for adding custom tools

**Commands Module** (`commands.rs`):
- Tauri IPC command handlers
- Thread-safe state management
- Error handling and validation

### Tauri Commands

| Command | Description |
|---------|-------------|
| `init_agent` | Initialize agent with API key and model |
| `send_message` | Send a message and get response |
| `set_persona` | Update agent's system prompt |
| `set_model` | Change the model |
| `get_history` | Retrieve conversation history |
| `clear_history` | Clear conversation history |

## 🤖 Supported Models

The app supports any model available via HuggingFace Inference API. Pre-configured models:

- **Mistral 7B Instruct** - `mistralai/Mistral-7B-Instruct-v0.3` (default)
- **Llama 3 8B Instruct** - `meta-llama/Meta-Llama-3-8B-Instruct`
- **Phi-4** - `microsoft/Phi-4`
- **Gemma 2 9B** - `google/gemma-2-9b-it`

You can add more models by editing the dropdown in `src/index.html`.

## 🎭 Personas

Pre-configured personas:

- **Helpful Assistant** - Clear, accurate, concise responses
- **Creative Writer** - Engaging stories and creative content
- **Technical Expert** - Detailed technical explanations
- **Friendly Chatbot** - Casual, conversational, positive
- **Custom** - Define your own system prompt

## 🛠️ Building for Production

```bash
npm run tauri build
```

This creates:
- **macOS**: `.dmg` installer in `src-tauri/target/release/bundle/dmg/`
- **Windows**: `.msi` installer in `src-tauri/target/release/bundle/msi/`
- **Linux**: `.deb`, `.AppImage` in `src-tauri/target/release/bundle/`

## 🧪 Development

### Run tests

```bash
cd src-tauri
cargo test
```

### Lint

```bash
cargo clippy
```

### Format

```bash
cargo fmt
```

## 📝 Adding Custom Tools

1. Create a new tool in `src-tauri/src/tools.rs`:

```rust
use rig::tool::Tool;
use serde_json::json;

#[derive(Debug, Clone)]
pub struct MyCustomTool;

impl Tool for MyCustomTool {
    const NAME: &'static str = "my_tool";

    fn definition(&self, _prompt: String) -> rig::tool::ToolDefinition {
        rig::tool::ToolDefinition {
            name: Self::NAME.to_string(),
            description: "Description of what the tool does".to_string(),
            parameters: json!({
                "type": "object",
                "properties": {
                    "param1": {
                        "type": "string",
                        "description": "Parameter description"
                    }
                },
                "required": ["param1"]
            }),
        }
    }

    async fn call(
        &self,
        args: Option<serde_json::Value>,
    ) -> Result<String, Box<dyn std::error::Error + Send + Sync>> {
        // Your tool logic here
        Ok("Tool result".to_string())
    }
}
```

2. Register it in `agent.rs`:

```rust
let agent = self
    .client
    .agent(&self.model_name)
    .preamble(&self.persona)
    .tool(GetCurrentTimeTool)
    .tool(CalculatorTool)
    .tool(MyCustomTool) // Add your tool
    .build();
```

## 🐛 Troubleshooting

### Agent not responding
- Check your HuggingFace API token is valid
- Ensure you have internet connection
- Some models may be slower - wait 10-30 seconds

### Build errors
- Update Rust: `rustup update`
- Clear cache: `cargo clean` and `npm clean-install`

### Model loading fails
- HuggingFace models can be slow on first request
- Try a different model from the dropdown
- Check [HuggingFace status](https://status.huggingface.co/)

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Rig](https://github.com/0xPlaygrounds/rig) - Rust LLM framework
- [Tauri](https://tauri.app/) - Desktop app framework
- [HuggingFace](https://huggingface.co/) - Model hosting and inference

## 📧 Contact

Luis Camargo - [@luiscam7](https://github.com/luiscam7)

Project Link: [https://github.com/luiscam7/rig-agent](https://github.com/luiscam7/rig-agent)

---

Built with 🦀 Rust and ❤️
