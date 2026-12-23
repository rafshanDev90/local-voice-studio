pub mod traits;
pub mod stub;

use std::collections::HashMap;
use std::sync::Arc;
use traits::TtsEngine;

pub struct EngineRegistry {
    engines: HashMap<&'static str, Arc<dyn TtsEngine>>,
}

impl EngineRegistry {
    pub fn new() -> Self {
        let mut engines: HashMap<&'static str, Arc<dyn TtsEngine>> = HashMap::new();
        engines.insert("kokoro", Arc::new(stub::StubEngine));
        Self { engines }
    }

    pub fn get(&self, id: &str) -> Option<Arc<dyn TtsEngine>> {
        self.engines.get(id).cloned()
    }
}

impl Default for EngineRegistry {
    fn default() -> Self { Self::new() }
}
