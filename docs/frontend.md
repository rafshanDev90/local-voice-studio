# Frontend Design

The interface is a Karasuno-inspired, sports-match synthesis console. It is adapted for Voice Forge rather than copied as a game:

- **Hero:** sets the energetic visual tone and court identity.
- **Call the play:** script, voice, mode, and pace controls.
- **Scoreboard:** live engine/request status and measured response time.
- **Playback:** browser-native WAV controls and download.
- **Rally feed:** concise success, loading, and error feedback.

The visual system uses black, Karasuno orange, court gold, and restrained blue accents. Typography is condensed/impact-oriented for headings and monospaced for system metadata.

## API behavior

- Sync requests call `/api/v1/tts` and consume the response as a WAV blob.
- Async requests call `/api/v1/tts`, then poll the returned `audio_url` until output is available.
- The UI revokes previous object URLs before creating a new one.

## Development

```bash
cd frontend
npm run dev
```

The frontend defaults to `http://127.0.0.1:5173`.
