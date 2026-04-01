import { DataFormat } from './data-format.js';
import { RawData } from './raw-data.js';

export interface Codec<TDecoded = unknown> {
  supports(format: DataFormat): boolean;
  decode(data: RawData): TDecoded;
  encode(data: TDecoded): RawData;
}