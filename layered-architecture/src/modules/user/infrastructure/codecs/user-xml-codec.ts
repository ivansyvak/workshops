import { Codec } from '../../../../abstractions/codec.js';
import { DataFormat } from '../../../../abstractions/data-format.js';
import { RawData } from '../../../../abstractions/raw-data.js';
import { UserDto } from '../../dtos/user-dto.js';

export class UserXmlCodec implements Codec<UserDto> {
  supports(format: DataFormat): boolean {
    return format === 'xml';
  }

  decode(data: RawData): UserDto {
    if (typeof data.body !== 'string') {
      throw new Error('User XML codec expects string body');
    }

    // Простий XML парсинг для User
    const xml = data.body;

    // Витягуємо дані за допомогою регулярних виразів (для простоти)
    const idMatch = xml.match(/<id>(\d+)<\/id>/);
    const nameMatch = xml.match(/<name>([^<]+)<\/name>/);
    const emailMatch = xml.match(/<email>([^<]+)<\/email>/);

    if (!idMatch || !nameMatch || !emailMatch) {
      throw new Error('Invalid User XML structure');
    }

    return {
      id: parseInt(idMatch[1], 10),
      name: nameMatch[1],
      email: emailMatch[1],
    };
  }

  encode(data: UserDto): RawData {
    const xml = `<user>
  <id>${data.id}</id>
  <name>${data.name}</name>
  <email>${data.email}</email>
</user>`;

    return {
      format: 'xml',
      body: xml,
    };
  }
}