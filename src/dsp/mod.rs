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

pub fn wav_mono16_bytes(samples: &[f32], sample_rate: u32) -> anyhow::Result<Vec<u8>> {
    let data_len = samples.len() as u32 * 2;
    let riff_len = 36 + data_len;
    let mut wav = Vec::with_capacity(44 + data_len as usize);
    wav.extend_from_slice(b"RIFF");
    wav.extend_from_slice(&riff_len.to_le_bytes());
    wav.extend_from_slice(b"WAVEfmt ");
    wav.extend_from_slice(&16u32.to_le_bytes());
    wav.extend_from_slice(&1u16.to_le_bytes());
    wav.extend_from_slice(&1u16.to_le_bytes());
    wav.extend_from_slice(&sample_rate.to_le_bytes());
    wav.extend_from_slice(&(sample_rate * 2).to_le_bytes());
    wav.extend_from_slice(&2u16.to_le_bytes());
    wav.extend_from_slice(&16u16.to_le_bytes());
    wav.extend_from_slice(b"data");
    wav.extend_from_slice(&data_len.to_le_bytes());
    for &s in samples {
        let clamped = s.clamp(-1.0, 1.0);
        wav.extend_from_slice(&((clamped * i16::MAX as f32) as i16).to_le_bytes());
    }
    Ok(wav)
}