declare module '@axieinfinity/mixer' {
  export function initAxieMixer(
    genesData: unknown,
    samplesData: unknown,
    variantsData: unknown,
    animationsData: unknown,
  ): void;

  export interface AxieBuilderResult {
    skeletonDataAsset: unknown;
    combo: Map<string, string>;
    variant: string;
  }

  export function getAxieSpineFromGenes(
    genes: string,
    meta: Map<string, string>,
    skipAnimation: boolean,
  ): AxieBuilderResult;

  export function getAxieColorPartShift(variant: string): unknown;
  export function getVariantAttachmentPath(
    slotName: string,
    path: string,
    variant: string,
    partColorShift: unknown,
  ): string;
}

declare module '@axieinfinity/mixer/dist/data/*.json' {
  const value: unknown;
  export default value;
}
