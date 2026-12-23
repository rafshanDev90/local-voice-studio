use async_trait::async_trait;
use serde::Serialize;

#[derive(Debug, Clone)]
pub struct ChunkRequest {
    pub text: String,
    pub voice_id: String,
    pub voice: String,
    pub speed: f32,
    pub exaggeration: f32,
    pub cfg_weight: f32,
}

#[derive(Debug, thiserror::Error)]
pub enum EngineError {
    #[error("not implemented")]
    NotImplemented,
    #[error("backend error: {0}")]
    Backend(String),
}

#[derive(Debug, Clone, Serialize)]
pub struct EngineCapabilities {
    pub id: &'static str,
    pub sample_rate: u32,
    pub supports_cloning: bool,
    pub supports_exaggeration: bool,
    pub supports_cfg_weight: bool,
}

#[async_trait]
pub trait TtsEngine: Send + Sync {
    fn capabilities(&self) -> EngineCapabilities;
    async fn synthesize(&self, req: &ChunkRequest) -> Result<Vec<f32>, EngineError>;
}
