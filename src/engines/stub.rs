use async_trait::async_trait;
use super::traits::*;

/// Placeholder engine: returns silence. Replace with KokoroOnnxEngine next.
pub struct StubEngine;

#[async_trait]
impl TtsEngine for StubEngine {
    fn capabilities(&self) -> EngineCapabilities {
        EngineCapabilities {
            id: "stub",
            sample_rate: 24_000,
            supports_cloning: false,
            supports_exaggeration: false,
            supports_cfg_weight: false,
        }
    }

    async fn synthesize(&self, req: &ChunkRequest) -> Result<Vec<f32>, EngineError> {
        // ~0.5s of silence at 24 kHz so the pipeline has something to stitch.
        let n = 24_000 / 2;
        tracing::debug!("stub synth: {} chars -> {} samples", req.text.len(), n);
        Ok(vec![0.0; n])
    }
}