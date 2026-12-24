use async_trait::async_trait;
use kokoro_micro::{Device, TtsEngine as KokoroTts};
use tokio::sync::Mutex;
use std::time::Instant;

use super::traits::{ChunkRequest, EngineCapabilities, EngineError, TtsEngine};

/// Wraps `kokoro-micro` behind our `TtsEngine` trait.
///
/// On first use, model files are downloaded to `~/.cache/k/`
/// (`0.onnx` ~310 MB + `0.bin` ~27 MB). Build with the `cuda` feature to
/// enable the CUDA execution provider. `KOKORO_DEVICE` selects
/// `auto`, `cpu`, `gpu`, or `gpu:<index>`; it defaults to `gpu` in `cuda`
/// builds (fail instead of silently running on CPU) and `cpu` otherwise.
pub struct KokoroEngine {
    inner: Mutex<KokoroTts>,
    default_voice: String,
}

impl KokoroEngine {
    pub async fn new() -> Result<Self, EngineError> {
        // `cuda` builds default to strict GPU selection so a broken CUDA
        // install fails loudly instead of silently dropping back to CPU.
        // Set KOKORO_DEVICE=auto to allow that fallback, or cpu to force CPU.
        let device_name = std::env::var("KOKORO_DEVICE").unwrap_or_else(|_| {
            if cfg!(feature = "cuda") {
                "gpu".to_string()
            } else {
                "cpu".to_string()
            }
        });
        let device = Device::parse(&device_name)
            .map_err(|e| EngineError::Backend(format!("KOKORO_DEVICE: {e}")))?;

        tracing::info!(%device, "loading kokoro (first run downloads ~337 MB to ~/.cache/k/)");
        let inner = KokoroTts::new_on_device(device)
            .await
            .map_err(|e| EngineError::Backend(format!("kokoro init: {e}")))?;

        let default_voice = std::env::var("KOKORO_DEFAULT_VOICE")
            .unwrap_or_else(|_| "af_heart".to_string());
        let warmup_started = Instant::now();
        let warmup = inner
            .synthesize_with_options("Warmup.", Some(&default_voice), 1.0, 1.0, None)
            .map_err(|e| EngineError::Backend(format!("kokoro warmup: {e}")))?;
        tracing::info!(
            %default_voice,
            backend = %inner.backend(),
            warmup_ms = warmup_started.elapsed().as_millis(),
            warmup_samples = warmup.len(),
            "kokoro ready"
        );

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