import { TextureAtlas } from 'pixi-spine';
import { AtlasAttachmentLoader, SkeletonJson, Spine } from '@pixi-spine/runtime-3.8';
import { Texture, utils as PixiUtils, Assets } from 'pixi.js';
import {
  getAxieSpineFromGenes,
  getAxieColorPartShift,
  getVariantAttachmentPath,
} from '@axieinfinity/mixer';
import { AXIE_CDN_BASE, AXIE_SCALE } from '../config';

export interface AxieBuildResult {
  spine: Spine;
  variant: string;
  combo: Map<string, string>;
}

interface ImageToLoad {
  key: string;
  url: string;
}

function extractImagePaths(
  skeletonData: Record<string, unknown>,
  variant: string,
): ImageToLoad[] {
  const sd = skeletonData as {
    skins: Array<{ attachments: Record<string, Record<string, { path?: string }>> }>;
  };
  const skinAttachments = sd.skins[0].attachments;
  const partColorShift = getAxieColorPartShift(variant);
  const images: ImageToLoad[] = [];
  const seen = new Set<string>();

  for (const slotName in skinAttachments) {
    const slotAtts = skinAttachments[slotName];
    for (const attName in slotAtts) {
      const path = slotAtts[attName].path || attName;
      if (seen.has(path)) continue;
      seen.add(path);
      const imagePath = getVariantAttachmentPath(slotName, path, variant, partColorShift);
      images.push({ key: path, url: AXIE_CDN_BASE + imagePath });
    }
  }
  return images;
}

async function loadImages(images: ImageToLoad[]): Promise<Record<string, Texture>> {
  const textures: Record<string, Texture> = {};
  const toLoad: ImageToLoad[] = [];

  for (const img of images) {
    const existing = PixiUtils.TextureCache[img.key];
    if (existing) {
      textures[img.key] = existing;
    } else {
      toLoad.push(img);
    }
  }

  if (toLoad.length > 0) {
    const bundleId = 'axie-' + Date.now();
    const bundleAssets: Record<string, string> = {};
    for (const img of toLoad) {
      bundleAssets[img.key] = img.url;
    }
    Assets.addBundle(bundleId, bundleAssets);
    const loaded = await Assets.loadBundle(bundleId);
    for (const img of toLoad) {
      textures[img.key] = loaded[img.key] as Texture;
    }
  }

  for (const img of images) {
    if (!textures[img.key]) {
      textures[img.key] = Texture.from(img.url);
    }
  }

  return textures;
}

export async function buildAxieSpine(
  genes: string,
  meta?: Map<string, string>,
): Promise<AxieBuildResult> {
  const m = meta ?? new Map<string, string>();
  const { skeletonDataAsset, combo, variant } = getAxieSpineFromGenes(genes, m, false);

  const images = extractImagePaths(skeletonDataAsset as Record<string, unknown>, variant);
  const allTextures = await loadImages(images);

  const spineAtlas = new TextureAtlas();
  // Texture type mismatch between pixi.js and @pixi-spine duplicate @pixi/core deps
  spineAtlas.addTextureHash(allTextures as Record<string, unknown> as Parameters<TextureAtlas['addTextureHash']>[0], false);

  const spineAtlasLoader = new AtlasAttachmentLoader(spineAtlas);
  const spineJsonParser = new SkeletonJson(spineAtlasLoader);
  const spineData = spineJsonParser.readSkeletonData(skeletonDataAsset);

  const spine = new Spine(spineData);
  spine.scale.set(AXIE_SCALE);

  return { spine, variant, combo };
}
