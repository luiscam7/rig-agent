# Changelog

All notable changes to this project will be documented in this file.

## [0.1.0] - 2026-02-14

### Added
- Initial release of Rig Agent desktop application
- Tauri 2 desktop framework integration
- Rust backend using rig-core v0.30
- HuggingFace Inference API integration
- Conversational AI agent with context management
- Multi-model support (Mistral, Llama, Phi-4, Gemma)
- Persona system with 5 presets
- Custom system prompt support
- Conversation history management
- Dark-themed responsive UI
- Settings panel with API token configuration
- Real-time thinking indicator
- Message history display
- Clear chat functionality

### Supported Models
- Mistral 7B Instruct v0.3
- Meta Llama 3 8B Instruct
- Microsoft Phi-4
- Google Gemma 2 9B

### Features
- **Conversation Context**: Maintains last 10 messages for context
- **Persona Switching**: Multiple AI personalities to choose from
- **Model Selection**: Easy switching between models
- **History Management**: View and clear conversation history
- **Responsive UI**: Works on all screen sizes
- **Cross-platform**: macOS, Windows, Linux support

### Technical Stack
- Frontend: Vanilla TypeScript + HTML/CSS
- Backend: Rust with Tauri 2
- AI Framework: rig-core 0.30
- Model Provider: HuggingFace Inference API
- Async Runtime: Tokio

### Known Limitations
- Tool integration not yet enabled (framework in place)
- No streaming responses yet
- Context limited to last 10 messages
- No vector store/RAG integration
- HuggingFace models can be slow (10-30s response time)

### Future Roadmap
- [ ] Enable tool use (calculator, time, etc.)
- [ ] Add streaming responses
- [ ] Implement conversation summarization
- [ ] Add vector store integration for RAG
- [ ] Support for local models (Ollama)
- [ ] Export conversation history
- [ ] Keyboard shortcuts
- [ ] Custom themes
- [ ] Multi-language support

---

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
