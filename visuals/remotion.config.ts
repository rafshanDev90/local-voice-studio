// Remotion CLI defaults for Visual Forge.
// The SSR APIs in scripts/render-probe.mjs do not read this file and pass
// equivalent options directly.

import {Config} from '@remotion/cli/config';

Config.setCodec('h264');
Config.setAudioCodec('aac');
Config.setVideoImageFormat('jpeg');
Config.setPixelFormat('yuv420p');
Config.setConcurrency(1);
Config.setOverwriteOutput(true);
