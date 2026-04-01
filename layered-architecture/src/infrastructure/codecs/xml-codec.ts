import { Codec } from '../../abstractions/codec.js';
import { DataFormat } from '../../abstractions/data-format.js';
import { RawData } from '../../abstractions/raw-data.js';

export class XmlCodec implements Codec {
  supports(format: DataFormat): boolean {
    return format === 'xml';
  }

  decode(data: RawData): unknown {
    if (typeof data.body !== 'string') {
      throw new Error('XML codec expects string body');
    }

    return {
      rawXml: data.body,
    };
  }

  encode(data: unknown): RawData {
    if (typeof data !== 'string') {
      throw new Error('XML codec encode expects string data');
    }

    return {
      format: 'xml',
      body: data,
    };
  }
}