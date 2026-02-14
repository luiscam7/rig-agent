use crate::agent::{AgentState, Message};
use serde::{Deserialize, Serialize};
use std::sync::{Arc, RwLock};
use tauri::State;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AppState {
    #[serde(skip)]
    pub agent: Arc<RwLock<Option<AgentState>>>,
}

impl Default for AppState {
    fn default() -> Self {
        Self {
            agent: Arc::new(RwLock::new(None)),
        }
    }
}

#[derive(Debug, Serialize, Deserialize)]
pub struct InitRequest {
    pub api_key: String,
    pub model_name: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct SendMessageRequest {
    pub message: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct SetPersonaRequest {
    pub persona: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct SetModelRequest {
    pub model_name: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ErrorResponse {
    pub error: String,
}

#[tauri::command]
pub async fn init_agent(
    state: State<'_, AppState>,
    request: InitRequest,
) -> Result<String, String> {
    let agent = AgentState::new(&request.api_key, &request.model_name);

    let mut agent_lock = state
        .agent
        .write()
        .map_err(|e| format!("Failed to lock agent state: {}", e))?;

    *agent_lock = Some(agent);

    Ok("Agent initialized successfully".to_string())
}

#[tauri::command]
pub async fn send_message(
    state: State<'_, AppState>,
    request: SendMessageRequest,
) -> Result<String, String> {
    // Clone the agent before the await point to avoid holding the lock
    let agent = {
        let agent_lock = state
            .agent
            .read()
            .map_err(|e| format!("Failed to lock agent state: {}", e))?;

        agent_lock
            .as_ref()
            .ok_or("Agent not initialized. Please set your API key first.")?
            .clone()
    };

    let response = agent
        .send_message(&request.message)
        .await
        .map_err(|e| format!("Failed to send message: {}", e))?;

    Ok(response)
}

#[tauri::command]
pub async fn set_persona(
    state: State<'_, AppState>,
    request: SetPersonaRequest,
) -> Result<String, String> {
    let mut agent_lock = state
        .agent
        .write()
        .map_err(|e| format!("Failed to lock agent state: {}", e))?;

    let agent = agent_lock
        .as_mut()
        .ok_or("Agent not initialized. Please set your API key first.")?;

    agent.set_persona(request.persona);

    Ok("Persona updated successfully".to_string())
}

#[tauri::command]
pub async fn set_model(
    state: State<'_, AppState>,
    request: SetModelRequest,
) -> Result<String, String> {
    let mut agent_lock = state
        .agent
        .write()
        .map_err(|e| format!("Failed to lock agent state: {}", e))?;

    let agent = agent_lock
        .as_mut()
        .ok_or("Agent not initialized. Please set your API key first.")?;

    agent.set_model(request.model_name);

    Ok("Model updated successfully".to_string())
}

#[tauri::command]
pub async fn get_history(state: State<'_, AppState>) -> Result<Vec<Message>, String> {
    let agent = {
        let agent_lock = state
            .agent
            .read()
            .map_err(|e| format!("Failed to lock agent state: {}", e))?;

        agent_lock
            .as_ref()
            .ok_or("Agent not initialized. Please set your API key first.")?
            .clone()
    };

    let history = agent
        .get_history()
        .map_err(|e| format!("Failed to get history: {}", e))?;

    Ok(history)
}

#[tauri::command]
pub async fn clear_history(state: State<'_, AppState>) -> Result<String, String> {
    let agent = {
        let agent_lock = state
            .agent
            .read()
            .map_err(|e| format!("Failed to lock agent state: {}", e))?;

        agent_lock
            .as_ref()
            .ok_or("Agent not initialized. Please set your API key first.")?
            .clone()
    };

    agent
        .clear_history()
        .map_err(|e| format!("Failed to clear history: {}", e))?;

    Ok("History cleared successfully".to_string())
}
