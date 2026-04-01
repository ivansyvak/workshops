import { Codec } from '../../abstractions/codec.js';
import { DataFormat } from '../../abstractions/data-format.js';
import { RawData } from '../../abstractions/raw-data.js';

export class JsonCodec implements Codec {
  supports(format: DataFormat): boolean {
    return format === 'json';
  }

  decode(data: RawData): unknown {
    if (typeof data.body !== 'string') {
      throw new Error('JSON codec expects string body');
    }

    return JSON.parse(data.body);
  }

  encode(data: unknown): RawData {
    return {
      format: 'json',
      body: JSON.stringify(data),
    };
  }
}