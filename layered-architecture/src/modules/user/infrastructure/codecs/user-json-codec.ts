import { Codec } from '../../../../abstractions/codec.js';
import { DataFormat } from '../../../../abstractions/data-format.js';
import { RawData } from '../../../../abstractions/raw-data.js';
import { UserDto } from '../../dtos/user-dto.js';

export class UserJsonCodec implements Codec<UserDto> {
  supports(format: DataFormat): boolean {
    return format === 'json';
  }

  decode(data: RawData): UserDto {
    if (typeof data.body !== 'string') {
      throw new Error('User JSON codec expects string body');
    }

    const parsed = JSON.parse(data.body);

    // Перевіряємо структуру UserDto
    if (typeof parsed.id !== 'number' ||
        typeof parsed.name !== 'string' ||
        typeof parsed.email !== 'string') {
      throw new Error('Invalid User JSON structure');
    }

    return parsed as UserDto;
  }

  encode(data: UserDto): RawData {
    return {
      format: 'json',
      body: JSON.stringify(data),
    };
  }
}