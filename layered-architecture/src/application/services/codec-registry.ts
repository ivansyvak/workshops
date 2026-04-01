import { DataFormat } from '../../abstractions/data-format.js';
import { Codec } from '../../abstractions/codec.js';

export class CodecRegistry {
  constructor(private readonly codecs: Codec[]) {}

  get(format: DataFormat): Codec {
    const codec = this.codecs.find(item => item.supports(format));

    if (!codec) {
      throw new Error(`Codec for format "${format}" not found`);
    }

    return codec;
  }
}