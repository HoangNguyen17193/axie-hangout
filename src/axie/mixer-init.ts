import { initAxieMixer } from '@axieinfinity/mixer';

let initialized = false;

export async function ensureMixerInitialized(): Promise<void> {
  if (initialized) return;

  const [GenesData, SamplesData, VariantsData, AnimationsData] = await Promise.all([
    import('@axieinfinity/mixer/dist/data/axie-2d-v3-stuff-genes.json'),
    import('@axieinfinity/mixer/dist/data/axie-2d-v3-stuff-samples.json'),
    import('@axieinfinity/mixer/dist/data/axie-2d-v3-stuff-variant.json'),
    import('@axieinfinity/mixer/dist/data/axie-2d-v3-stuff-animations.json'),
  ]);

  initAxieMixer(
    GenesData.default ?? GenesData,
    SamplesData.default ?? SamplesData,
    VariantsData.default ?? VariantsData,
    AnimationsData.default ?? AnimationsData,
  );

  initialized = true;
}
