import { Codec } from '../../abstractions/codec.js';
import { DataFormat } from '../../abstractions/data-format.js';
import { RawData } from '../../abstractions/raw-data.js';

export class BinaryCodec implements Codec {
  supports(format: DataFormat): boolean {
    return format === 'binary';
  }

  decode(data: RawData): unknown {
    if (!(data.body instanceof Uint8Array)) {
      throw new Error('Binary codec expects Uint8Array body');
    }

    return {
      bytes: data.body,
    };
  }

  encode(data: unknown): RawData {
    if (!(data instanceof Uint8Array) && (!data || typeof data !== 'object' || !('bytes' in data) || !(data.bytes instanceof Uint8Array))) {
      throw new Error('Binary codec encode expects Uint8Array or object with bytes property');
    }

    const bytes: Uint8Array = data instanceof Uint8Array ? data : (data as { bytes: Uint8Array }).bytes;

    return {
      format: 'binary',
      body: bytes,
    };
  }
}