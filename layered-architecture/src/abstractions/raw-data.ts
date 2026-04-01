import { DataFormat } from './data-format.js';

export interface RawData {
  body: string | Uint8Array;
  format: DataFormat;
  contentType?: string;
}
