use std::fs;
use std::path::{Path, PathBuf};

pub fn chunk_path(cache_dir: &Path, voice: &str, text: &str, speed: f32) -> PathBuf {
    let mut hasher = blake3::Hasher::new();
    hasher.update(voice.as_bytes());
    hasher.update(&[0]);
    hasher.update(text.as_bytes());
    hasher.update(&[0]);
    hasher.update(&speed.to_le_bytes());
    cache_dir.join(format!("{}.bin", hasher.finalize().to_hex()))
}

pub fn read_pcm(path: &Path) -> std::io::Result<Vec<f32>> {
    let bytes = fs::read(path)?;
    if bytes.len() % 4 != 0 {
        return Err(std::io::Error::new(
            std::io::ErrorKind::InvalidData,
            "PCM cache length is not divisible by 4",
        ));
    }
    Ok(bytes
        .chunks_exact(4)
        .map(|chunk| f32::from_le_bytes(chunk.try_into().unwrap()))
        .collect())
}

pub fn write_pcm(path: &Path, pcm: &[f32]) -> std::io::Result<()> {
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent)?;
    }
    let mut bytes = Vec::with_capacity(pcm.len() * 4);
    for sample in pcm {
        bytes.extend_from_slice(&sample.to_le_bytes());
    }
    fs::write(path, bytes)
}
