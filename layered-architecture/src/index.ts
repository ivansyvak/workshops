/**
 * # Layered Architecture - Порядок проходження даних через шари
 *
 * ## 🔄 ЗАВАНТАЖЕННЯ ДАНИХ (Infrastructure → Application → Domain)
 *
 * 🌐 ЗОВНІШНІЙ СВІТ → ⚙️ INFRASTRUCTURE → 📋 APPLICATION → 🏛️ DOMAIN
 *
 * 1. **Infrastructure Layer**: HttpDataProvider отримує дані з зовнішнього джерела
 *    - API повертає: {"id":1,"name":"John Doe","email":"john@example.com"}
 *    - Результат: RawData {format:'json', body:string}
 *
 * 2. **Application Layer**: CodecRegistry + ExternalDataLoader координують процес
 *    - CodecRegistry знаходить відповідний кодек (UserJsonCodec)
 *    - UserJsonCodec перетворює RawData → UserDto
 *    - Результат: UserDto {id:1, name:"John Doe", email:"john@example.com"}
 *
 * 3. **Domain Layer**: UserMapper створює domain об'єкти
 *    - UserMapper перетворює UserDto → User (domain model)
 *    - Результат: User {id:1, email:"john@example.com", firstName:"John", lastName:"Doe"}
 *
 * ## 🔄 ЗБЕРЕЖЕННЯ ДАНИХ (Domain → Application → Infrastructure)
 *
 * 🏛️ DOMAIN → 📋 APPLICATION → ⚙️ INFRASTRUCTURE → 🌐 ЗОВНІШНІЙ СВІТ
 *
 * 1. **Domain Layer**: UserMapper перетворює domain об'єкти
 *    - UserMapper перетворює User → UserDto
 *    - Результат: UserDto {id:1, name:"John Doe", email:"john@example.com"}
 *
 * 2. **Application Layer**: CodecRegistry знаходить кодек для збереження
 *    - UserJsonCodec перетворює UserDto → RawData
 *    - Результат: RawData {format:'json', body:'{"id":1,"name":"John Doe",...}'}
 *
 * 3. **Infrastructure Layer**: HttpDataProvider надсилає дані
 *    - Надсилає HTTP запит з RawData до зовнішнього API
 *
 * ## 🎯 КЛЮЧОВІ ПРИНЦИПИ:
 * - Infrastructure завжди зовнішній шар (спілкується з зовнішнім світом)
 * - Application координує процес між Infrastructure та Domain
 * - Domain - ядро бізнес-логіки, не залежить від зовнішніх деталей
 * - Presentation використовує Application сервіси
 *
 * ## 📋 ПРИКЛАД ВИКОРИСТАННЯ:
 * ```typescript
 * const user = await loadUser(1);        // Завантаження
 * console.log(user.fullName);            // "John Doe"
 * await saveUser(user);                  // Збереження
 * ```
 */

import { HttpDataProvider } from './infrastructure/providers/http-data-provider.js';
import { FsDataProvider } from './infrastructure/providers/fs-data-provider.js';
import { UserJsonCodec } from './modules/user/infrastructure/codecs/user-json-codec.js';
import { UserXmlCodec } from './modules/user/infrastructure/codecs/user-xml-codec.js';
import { UserBinaryCodec } from './modules/user/infrastructure/codecs/user-binary-codec.js';
import { CodecRegistry } from './application/services/codec-registry.js';
import { ExternalDataLoader } from './application/services/external-data-loader.js';
import { UserMapper } from './modules/user/application/mappers/user-mapper.js';
import { UserDto } from './modules/user/dtos/user-dto.js';
import { User } from './modules/user/domain/models/user.js';

// ⚙️ INFRASTRUCTURE LAYER: Створюємо кодеки для різних форматів даних
// Ці класи знають, як перетворювати дані між RawData та UserDto
const jsonCodec = new UserJsonCodec();
const xmlCodec = new UserXmlCodec();
const binaryCodec = new UserBinaryCodec();

// 📋 APPLICATION LAYER: Реєстр кодеків - централізоване управління кодеками
// Application шар координує вибір відповідного кодека для кожного формату
const codecRegistry = new CodecRegistry([jsonCodec, xmlCodec, binaryCodec]);

// ⚙️ INFRASTRUCTURE LAYER: Провайдери даних - спілкування з зовнішнім світом
// Ці класи знають, як отримувати/зберігати дані з різних джерел (HTTP, File System)
const httpDataProvider = new HttpDataProvider();
const fsDataProvider = new FsDataProvider();

// 📋 APPLICATION LAYER: Маппер - перетворення між DTO та Domain моделями
// Application шар містить логіку мапінгу між різними представленнями даних
const userMapper = new UserMapper();

// 📋 APPLICATION LAYER: Лоадер - високорівневий сервіс для завантаження даних
// Координує роботу між провайдером, реєстром кодеків та маппером
const userLoader = new ExternalDataLoader<
  { url: string; format: 'json' },  // Тип запиту до провайдера
  UserDto,                          // Проміжний тип (DTO)
  User                              // Кінцевий тип (Domain Model)
>(
  httpDataProvider,    // ⚙️ Infrastructure: як отримувати дані
  codecRegistry,       // 📋 Application: які кодеки доступні
  userMapper          // 📋 Application: як мапити дані
);

// 🎯 PRESENTATION LAYER: Функції для використання додатком
// Клієнтський код використовує Application сервіси через простий API

/**
 * Завантажує одного користувача з зовнішнього API
 * @param userId - ID користувача
 * @returns Promise<User> - domain об'єкт користувача
 */
async function loadUser(userId: number): Promise<User> {
  // Створюємо запит до Infrastructure шару
  const request = {
    url: `https://jsonplaceholder.typicode.com/users/${userId}`,
    format: 'json' as const,
  };

  // 🔄 Потік: Infrastructure → Application → Domain
  return await userLoader.load(request);
}

/**
 * Завантажує всіх користувачів з зовнішнього API
 * @returns Promise<User[]> - масив domain об'єктів користувачів
 */
async function loadAllUsers(): Promise<User[]> {
  // Створюємо запит до Infrastructure шару
  const request = {
    url: 'https://jsonplaceholder.typicode.com/users',
    format: 'json' as const,
  };

  // Для масиву користувачів обробляємо напряму
  const rawData = await httpDataProvider.fetch(request);
  if (typeof rawData.body !== 'string') {
    throw new Error('Expected string body for JSON');
  }

  const decodedData = JSON.parse(rawData.body) as UserDto[];

  // 🔄 Потік: Infrastructure → Application → Domain
  // Потім конвертуємо кожен DTO в Domain модель
  return decodedData.map(dto => userMapper.fromDTO(dto));
}

// 🎯 PRESENTATION LAYER: Приклад використання архітектури
// Демонструє повний цикл роботи з даними через всі шари
async function main() {
  try {
    console.log('🎯 PRESENTATION: Завантаження користувача з ID 1:');
    const user = await loadUser(1);
    console.log('🏛️ DOMAIN:', user);
    console.log('📋 APPLICATION: Повне ім\'я:', user.fullName);

    console.log('\n🎯 PRESENTATION: Завантаження всіх користувачів:');
    const users = await loadAllUsers();
    console.log(`📋 APPLICATION: Завантажено ${users.length} користувачів`);
    console.log('🏛️ DOMAIN:', users.slice(0, 2)); // Показуємо перших 2

    console.log('\n🎯 PRESENTATION: Демонстрація кодеків:');
    const testUser: UserDto = {
      id: 999,
      name: 'Test User',
      email: 'test@example.com',
    };

    // ⚙️ INFRASTRUCTURE: Демонструємо роботу кодеків
    console.log('📋 APPLICATION: Оригінальний DTO:', testUser);

    // JSON кодек
    const jsonCodec = codecRegistry.get('json');
    const jsonRawData = jsonCodec.encode(testUser);
    console.log('⚙️ INFRASTRUCTURE: JSON RawData:', jsonRawData);

    const decodedFromJson = jsonCodec.decode(jsonRawData);
    console.log('📋 APPLICATION: Декодовано з JSON:', decodedFromJson);

    // XML кодек
    const xmlCodec = codecRegistry.get('xml');
    const xmlRawData = xmlCodec.encode(testUser);
    console.log('⚙️ INFRASTRUCTURE: XML RawData:', xmlRawData);

    // 🏛️ DOMAIN: Перетворюємо в domain модель
    const domainUser = userMapper.fromDTO(testUser);
    console.log('🏛️ DOMAIN: Domain модель:', domainUser);
    console.log('🏛️ DOMAIN: Повне ім\'я через domain логіку:', domainUser.fullName);

    // 🔄 Зворотний потік: Domain → DTO
    const dtoFromDomain = userMapper.toDTO(domainUser);
    console.log('📋 APPLICATION: DTO з domain моделі:', dtoFromDomain);

  } catch (error) {
    console.error('❌ Помилка:', error);
  }
}

// 🎯 PRESENTATION LAYER: Точка входу додатка
// Запускаємо демонстрацію при виконанні файлу як скрипту
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

// 📋 APPLICATION LAYER: Експорт основних сервісів для зовнішнього використання
// Інші модулі можуть імпортувати ці сервіси для власного використання
export {
  // Сервіси Application шару
  codecRegistry,
  userLoader,
  userMapper,

  // Провайдери Infrastructure шару
  httpDataProvider,
  fsDataProvider,

  // Функції Presentation шару
  loadUser,
  loadAllUsers,
  main,
};