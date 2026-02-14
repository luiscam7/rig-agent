# Development Guide

## Project Overview

Rig Agent is a desktop AI assistant built with:
- **Tauri 2**: Cross-platform desktop framework
- **Rust**: Backend using `rig-core` v0.30
- **HuggingFace Inference API**: Model provider
- **Vanilla TypeScript**: Lightweight frontend

## Quick Start

```bash
# Install dependencies
npm install

# Run in development
npm run tauri dev

# Build for production
npm run tauri build
```

## Architecture

### Backend (Rust)

**Agent Module** (`src-tauri/src/agent.rs`):
- `AgentState`: Maintains conversation state, API key, model config
- `create_client()`: Creates HuggingFace client
- `send_message()`: Sends prompts with conversation history
- `build_context()`: Constructs context from recent messages (last 10)

**Commands Module** (`src-tauri/src/commands.rs`):
- `init_agent`: Initialize with API key and model
- `send_message`: Send user message, get AI response
- `set_persona`: Update system prompt
- `set_model`: Change model
- `get_history`: Retrieve conversation history
- `clear_history`: Clear conversation

**Tools Module** (`src-tauri/src/tools.rs`):
- Calculator and time tools (currently not integrated)
- Ready for future tool integration

### Frontend (TypeScript)

**State Management**:
- `isInitialized`: Tracks if agent is configured
- `currentPersona`: Active persona preset

**Persona Presets**:
- Helpful Assistant
- Creative Writer
- Technical Expert
- Friendly Chatbot
- Custom (user-defined)

**UI Components**:
- Settings panel (slide-in from right)
- Chat interface with message bubbles
- Thinking indicator during processing
- Status bar showing connection state

## Configuration

### HuggingFace Models

The app supports any HuggingFace Inference API compatible model. Pre-configured:
- `mistralai/Mistral-7B-Instruct-v0.3` (default)
- `meta-llama/Meta-Llama-3-8B-Instruct`
- `microsoft/Phi-4`
- `google/gemma-2-9b-it`

To add more models, edit `src/index.html` dropdown options.

### API Token

Get your token from: https://huggingface.co/settings/tokens
- Requires "Read" access
- Store securely (not committed to git)

## Development Tips

### Hot Reload
Tauri dev mode supports hot reload for frontend changes. Rust changes require restart.

### Debugging
- Frontend: Browser DevTools (right-click → Inspect)
- Rust: Use `println!` or proper logging

### Testing Rust Code
```bash
cd src-tauri
cargo test
```

### Formatting
```bash
cd src-tauri
cargo fmt
cargo clippy
```

## Future Enhancements

### Tool Integration
The `tools.rs` module is ready for integration. To enable tools:

1. Import tools in `agent.rs`
2. Use `rig-core` tool API (v0.30+)
3. Register tools with agent builder

Example structure is in place for:
- `get_current_time()`: Returns current datetime
- `calculate()`: Basic arithmetic evaluator

### Streaming Responses
Rig-core supports streaming. Can be added by:
1. Using streaming completion API
2. Updating frontend to handle chunks
3. Displaying partial responses in real-time

### Vector Store / RAG
Rig has companion crates for vector stores:
- `rig-lancedb`
- `rig-qdrant`
- `rig-mongodb`

Can add document indexing and retrieval.

### Multi-turn Conversations
Current implementation maintains history but sends full context each time.
Could optimize with:
- Conversation summarization
- Sliding window context
- Token budget management

## Troubleshooting

### Compilation Errors
- Clear build: `cd src-tauri && cargo clean`
- Update Rust: `rustup update`

### Runtime Errors
- Check HuggingFace API token is valid
- Ensure model name is correct
- Some models are slow (30s+ response time)

### UI Issues
- Clear browser cache
- Check console for JavaScript errors
- Verify Tauri IPC commands are registered

## Architecture Decisions

### Why not native rig-core tools?
Rig-core v0.30 has a complex Tool trait. For simplicity, we implemented a basic prompt-based agent first. Tools can be added as the API stabilizes.

### Why Arc<RwLock> for state?
Tauri commands require `Send + Sync`. RwLock provides thread-safe access. We clone the state before async operations to avoid holding locks across await points.

### Why vanilla TS instead of React?
Smaller bundle size, faster load times, simpler architecture for this use case.

## Contributing

1. Fork the repo
2. Create a feature branch
3. Make changes
4. Test locally
5. Submit PR

## License

MIT - see LICENSE file
