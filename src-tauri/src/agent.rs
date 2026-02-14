use anyhow::{Context, Result};
use rig::client::{CompletionClient, ProviderClient};
use rig::completion::Prompt;
use rig::providers::huggingface;
use serde::{Deserialize, Serialize};
use std::sync::{Arc, RwLock};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Message {
    pub role: String,
    pub content: String,
}

#[derive(Debug, Clone)]
pub struct AgentState {
    api_key: String,
    model_name: String,
    persona: String,
    history: Arc<RwLock<Vec<Message>>>,
}

impl AgentState {
    pub fn new(api_key: &str, model_name: &str) -> Self {
        Self {
            api_key: api_key.to_string(),
            model_name: model_name.to_string(),
            persona: "You are a helpful AI assistant.".to_string(),
            history: Arc::new(RwLock::new(Vec::new())),
        }
    }

    fn create_client(&self) -> Result<huggingface::Client> {
        huggingface::Client::new(&self.api_key)
            .context("Failed to create HuggingFace client")
    }

    pub fn set_persona(&mut self, persona: String) {
        self.persona = persona;
    }

    pub fn set_model(&mut self, model_name: String) {
        self.model_name = model_name;
    }

    pub fn get_history(&self) -> Result<Vec<Message>> {
        let history = self
            .history
            .read()
            .map_err(|e| anyhow::anyhow!("Failed to read history: {}", e))?;
        Ok(history.clone())
    }

    pub fn clear_history(&self) -> Result<()> {
        let mut history = self
            .history
            .write()
            .map_err(|e| anyhow::anyhow!("Failed to write history: {}", e))?;
        history.clear();
        Ok(())
    }

    fn add_to_history(&self, role: &str, content: &str) -> Result<()> {
        let mut history = self
            .history
            .write()
            .map_err(|e| anyhow::anyhow!("Failed to write history: {}", e))?;
        history.push(Message {
            role: role.to_string(),
            content: content.to_string(),
        });
        Ok(())
    }

    pub async fn send_message(&self, message: &str) -> Result<String> {
        // Add user message to history
        self.add_to_history("user", message)?;

        // Create client and build agent
        let client = self.create_client()?;
        let agent = client
            .agent(&self.model_name)
            .preamble(&self.persona)
            .build();

        // Build the prompt with context from history
        let prompt_text = self.build_context()?;

        // Get completion
        let response = agent
            .prompt(&prompt_text)
            .await
            .context("Failed to get response from agent")?;

        // Add assistant response to history
        self.add_to_history("assistant", &response)?;

        Ok(response)
    }

    fn build_context(&self) -> Result<String> {
        let history = self
            .history
            .read()
            .map_err(|e| anyhow::anyhow!("Failed to read history: {}", e))?;

        let mut context = String::new();

        // Add previous messages as context (limit to last 10 for token efficiency)
        let recent_history = if history.len() > 10 {
            &history[history.len() - 10..]
        } else {
            &history[..]
        };

        for msg in recent_history {
            if msg.role == "user" {
                context.push_str(&format!("User: {}\n", msg.content));
            } else {
                context.push_str(&format!("Assistant: {}\n", msg.content));
            }
        }

        Ok(context)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_agent_creation() {
        let state = AgentState::new("test_key", "test_model");
        assert_eq!(state.model_name, "test_model");
        assert_eq!(state.persona, "You are a helpful AI assistant.");
    }

    #[test]
    fn test_history_management() {
        let state = AgentState::new("test_key", "test_model");
        state.add_to_history("user", "Hello").unwrap();
        state.add_to_history("assistant", "Hi there!").unwrap();

        let history = state.get_history().unwrap();
        assert_eq!(history.len(), 2);
        assert_eq!(history[0].role, "user");
        assert_eq!(history[0].content, "Hello");

        state.clear_history().unwrap();
        let history = state.get_history().unwrap();
        assert_eq!(history.len(), 0);
    }
}
