pub mod kokoro;
pub mod stub;
pub mod traits;

use std::collections::HashMap;
use std::sync::Arc;
use traits::TtsEngine;

pub struct EngineRegistry {
    engines: HashMap<&'static str, Arc<dyn TtsEngine>>,
}

impl EngineRegistry {
    pub async fn new() -> anyhow::Result<Self> {
        let mut engines: HashMap<&'static str, Arc<dyn TtsEngine>> = HashMap::new();

        let kokoro = kokoro::KokoroEngine::new()
            .await
            .map_err(|e| anyhow::anyhow!(e))?;
        engines.insert("kokoro", Arc::new(kokoro));

        // Keep the stub registered for cheap smoke tests.
        engines.insert("stub", Arc::new(stub::StubEngine));

        Ok(Self { engines })
    }

    pub fn get(&self, id: &str) -> Option<Arc<dyn TtsEngine>> {
        self.engines.get(id).cloned()
    }
}