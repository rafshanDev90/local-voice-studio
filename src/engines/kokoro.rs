use async_trait::async_trait;
use kokoro_micro::TtsEngine as KokoroTts;
use tokio::sync::Mutex;

use super::traits::{ChunkRequest, EngineCapabilities, EngineError, TtsEngine};

/// Wraps `kokoro-micro` behind our `TtsEngine` trait.
///
/// On first use, model files are downloaded to `~/.cache/k/`
/// (`0.onnx` ~310 MB + `0.bin` ~27 MB). Enable the `cuda` feature on
/// `kokoro-micro` to run on the GPU; the default `Device::Auto` falls
/// back to CPU if CUDA is not available.
pub struct KokoroEngine {
    inner: Mutex<KokoroTts>,
    default_voice: String,
}

impl KokoroEngine {
    pub async fn new() -> Result<Self, EngineError> {
        tracing::info!("loading kokoro (first run downloads ~337 MB to ~/.cache/k/)");
        let inner = KokoroTts::new()
            .await
            .map_err(|e| EngineError::Backend(format!("kokoro init: {e}")))?;

        let default_voice = std::env::var("KOKORO_DEFAULT_VOICE")
            .unwrap_or_else(|_| "af_heart".to_string());
        tracing::info!(%default_voice, "kokoro ready");

        Ok(Self {
            inner: Mutex::new(inner),
            default_voice,
        })
    }
}

#[async_trait]
impl TtsEngine for KokoroEngine {
    fn capabilities(&self) -> EngineCapabilities {
        EngineCapabilities {
            id: "kokoro",
            sample_rate: 24_000,
            supports_cloning: false,
            supports_exaggeration: false,
            supports_cfg_weight: false,
        }
    }

    async fn synthesize(&self, req: &ChunkRequest) -> Result<Vec<f32>, EngineError> {
        let tts = self.inner.lock().await;

        // Use the voice name from the DB only if it is a known Kokoro voice;
        // otherwise fall back to the configured default.
        let known = tts.voices().iter().any(|v| v == &req.voice);
        let voice = if known {
            req.voice.as_str()
        } else {
            self.default_voice.as_str()
        };

        tts.synthesize_with_options(&req.text, Some(voice), req.speed, 1.0, None)
            .map_err(|e| EngineError::Backend(format!("kokoro synth: {e}")))
    }
}