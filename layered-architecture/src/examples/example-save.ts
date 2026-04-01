import { DataProvider } from "../abstractions/data-provider.js";
import { Mapper } from "../abstractions/mapper.js";
import { CodecRegistry } from "../application/services/codec-registry.js";
import { httpDataProvider, codecRegistry, userMapper } from "../index.js";
import { User, UserDto } from "../modules/user/index.js";

// 📋 Application Layer - сервіс для збереження користувача
export class UserSaver<TRequest> {
  constructor(
    private readonly dataProvider: DataProvider<TRequest>,
    private readonly codecRegistry: CodecRegistry,
    private readonly mapper: Mapper<UserDto, User>,
  ) {}

  async save(user: User, request: TRequest): Promise<void> {
    // 🔄 Процес: Domain → Application → Infrastructure
    const dto = this.mapper.toDTO(user);           // Domain → DTO
    const codec = this.codecRegistry.get('json');  // Отримати кодек
    const rawData = codec.encode(dto);             // DTO → RawData

    await this.dataProvider.save(request, rawData); // Зберегти через провайдер
  }
}

// 🎯 Presentation Layer - приклад використання
async function saveUser(user: User): Promise<void> {
  const saver = new UserSaver(
    httpDataProvider,
    codecRegistry,
    userMapper
  );

  const request = {
    url: 'https://api.example.com/users',
    method: 'POST' as const,
    format: 'json' as const,
  };

  await saver.save(user, request);
}

// Приклад: створити та зберегти користувача
const newUser = new User(999, 'john.doe@example.com', 'John', 'Doe');
await saveUser(newUser);