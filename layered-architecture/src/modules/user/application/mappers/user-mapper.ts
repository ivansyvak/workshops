import { Mapper } from '../../../../abstractions/mapper.js';
import { UserDto } from '../../dtos/user-dto.js';
import { User } from '../../domain/models/user.js';

export class UserMapper extends Mapper<UserDto, User> {
  fromDTO(dto: UserDto): User {
    // Розділяємо ім'я на firstName та lastName
    const nameParts = dto.name.split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    return new User(dto.id, dto.email, firstName, lastName);
  }

  toDTO(domain: User): UserDto {
    return {
      id: domain.id,
      name: `${domain.firstName} ${domain.lastName}`.trim(),
      email: domain.email,
    };
  }
}