// Peak normalize to -1.0 dBFS and write a 16-bit PCM mono WAV.
use std::path::Path;
use hound::{WavSpec, WavWriter};

pub fn peak_normalize(samples: &mut [f32], target_db: f32) -> anyhow::Result<()> {
    let peak = samples.iter().fold(0.0_f32, |m, &s| m.max(s.abs()));
    if peak > 0.0 {
        let target_lin = 10f32.powf(target_db / 20.0);
        let gain = target_lin / peak;
        for s in samples.iter_mut() { *s *= gain; }
    }
    Ok(())
}

pub fn write_wav_mono16(path: &Path, samples: &[f32], sample_rate: u32) -> anyhow::Result<()> {
    let spec = WavSpec {
        channels: 1,
        sample_rate,
        bits_per_sample: 16,
        sample_format: hound::SampleFormat::Int,
    };
    let mut w = WavWriter::create(path, spec)?;
    for &s in samples {
        let clamped = s.clamp(-1.0, 1.0);
        w.write_sample((clamped * i16::MAX as f32) as i16)?;
    }
    w.finalize()?;
    Ok(())
}