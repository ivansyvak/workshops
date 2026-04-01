import { Codec } from '../../../../abstractions/codec.js';
import { DataFormat } from '../../../../abstractions/data-format.js';
import { RawData } from '../../../../abstractions/raw-data.js';
import { UserDto } from '../../dtos/user-dto.js';

export class UserBinaryCodec implements Codec<UserDto> {
  supports(format: DataFormat): boolean {
    return format === 'binary';
  }

  decode(data: RawData): UserDto {
    if (!(data.body instanceof Uint8Array)) {
      throw new Error('User binary codec expects Uint8Array body');
    }

    const buffer = data.body;
    const view = new DataView(buffer.buffer, buffer.byteOffset);

    let offset = 0;

    // Читаємо id (4 байти, little-endian)
    const id = view.getUint32(offset, true);
    offset += 4;

    // Читаємо довжину name (4 байти)
    const nameLength = view.getUint32(offset, true);
    offset += 4;

    // Читаємо name
    const nameBytes = buffer.slice(offset, offset + nameLength);
    const name = new TextDecoder().decode(nameBytes);
    offset += nameLength;

    // Читаємо довжину email (4 байти)
    const emailLength = view.getUint32(offset, true);
    offset += 4;

    // Читаємо email
    const emailBytes = buffer.slice(offset, offset + emailLength);
    const email = new TextDecoder().decode(emailBytes);

    return {
      id,
      name,
      email,
    };
  }

  encode(data: UserDto): RawData {
    const nameBytes = new TextEncoder().encode(data.name);
    const emailBytes = new TextEncoder().encode(data.email);

    // Розраховуємо розмір буфера: 4 (id) + 4 (nameLength) + name + 4 (emailLength) + email
    const bufferSize = 4 + 4 + nameBytes.length + 4 + emailBytes.length;
    const buffer = new Uint8Array(bufferSize);
    const view = new DataView(buffer.buffer);

    let offset = 0;

    // Записуємо id (4 байти, little-endian)
    view.setUint32(offset, data.id, true);
    offset += 4;

    // Записуємо довжину name (4 байти)
    view.setUint32(offset, nameBytes.length, true);
    offset += 4;

    // Записуємо name
    buffer.set(nameBytes, offset);
    offset += nameBytes.length;

    // Записуємо довжину email (4 байти)
    view.setUint32(offset, emailBytes.length, true);
    offset += 4;

    // Записуємо email
    buffer.set(emailBytes, offset);

    return {
      format: 'binary',
      body: buffer,
    };
  }
}