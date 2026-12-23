use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Voice {
    pub id: String,
    pub name: String,
    pub engine: String,
    pub language: String,
    pub default_speed: f32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(tag = "event", rename_all = "snake_case")]
pub enum JobEvent {
    Progress {
        job_id: String,
        completed_chunks: u32,
        total_chunks: u32,
    },
    Completed {
        job_id: String,
        audio_url: String,
        duration_ms: u32,
    },
    Failed {
        job_id: String,
        error: String,
    },
}

#[derive(Debug, Deserialize)]
pub struct TtsRequest {
    pub voice_id: String,
    pub text: String,
    #[serde(default = "default_format")]
    pub format: String,
    #[serde(default = "default_mode")]
    pub mode: String,
    #[serde(default)]
    pub params: TtsParams,
}

fn default_format() -> String { "wav".into() }
fn default_mode() -> String { "async".into() }

#[derive(Debug, Default, Deserialize)]
pub struct TtsParams {
    pub speed: Option<f32>,
    pub exaggeration: Option<f32>,
    pub cfg_weight: Option<f32>,
}