import type { FrontPlan, Pieces } from '../plan';
import { S10, S12, S13, S27, S3, S4, S6, S8 } from './singerModern';
import { S11, S15, S16, S17, S18, S20, S26, S28, S30 } from './singerPieces';
import { gather } from './viertelKit';

/** Singerstraße between Stock-im-Eisen-Platz and Seilerstätte, read off photographs; see ../README.md. */
const all: { fronts: FrontPlan[]; pieces: Pieces } = gather([S11, S15, S16, S17, S18, S20, S26, S28, S30, S3, S4, S6, S8, S10, S12, S13, S27]);
export const { fronts, pieces } = all;
