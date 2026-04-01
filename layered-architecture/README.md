# Data Provider Architecture

Layered architecture example with clean separation of concerns.

- `DataProvider` (Infrastructure interface)
- `Codec` (decode / encode boundaries)
- `Mapper` (DTO ↔ Domain)
- `ExternalDataLoader` (Application orchestrator)

## 📁 Структура

```text
src/
  abstractions/
    codec.ts
    data-format.ts
    data-provider.ts
    mapper.ts
    domain-model.ts
    raw-data.ts
  infrastructure/
    providers/
      fs-data-provider.ts
      http-data-provider.ts
    codecs/
      binary-codec.ts
      json-codec.ts
      xml-codec.ts
  application/
    services/
      codec-registry.ts
      external-data-loader.ts
  modules/
    user/
      domain/
        models/user.ts
      application/
        mappers/user-mapper.ts
      infrastructure/
        codecs/user-*.ts
      dtos/user-dto.ts
  examples/
    example-usage.ts
    example-save.ts
  index.ts
```

## 🛠️ Характер роботи

1. Presentation викликає сервіс з `application`.
2. `ExternalDataLoader` бере `DataProvider` і `CodecRegistry`.
3. Infrastructure (`HttpDataProvider`, `FsDataProvider`) отримує `RawData`.
4. `CodecRegistry` віддає кодек (JSON / XML / Binary).
5. Кодек декодує `RawData` в `UserDto`.
6. `UserMapper` будує `User` (domain модель) і повертає вверх.

## ✅ Доданий save-процес (Domain → Application → Infrastructure)

- `DataProvider` тепер має методи:
  - `fetch(request): Promise<RawData>`
  - `save(request, data): Promise<void>`
- `FsDataProvider` реалізує `save` в файл
- `HttpDataProvider` реалізує `save` на HTTP POST

## ▶️ Як зкомпілювати

```bash
npm install
npx tsc --ignoreConfig --types @types/node src/index.ts src/examples/example-usage.ts src/examples/example-save.ts --outDir dist --module node16 --target esnext --declaration --sourceMap
```

## ▶️ Як запустити

```bash
node -e "import('./dist/index.js').then(m => m.main()).catch(console.error)"
node dist/examples/example-usage.js
# якщо ваш API доступний
node dist/examples/example-save.js
```

## 🧪 Як тестити

- для `example-save`: змініть `api.example.com` на реальний шлях або виконуйте через `FsDataProvider`.
- в `src/examples/example-usage.ts` використовуються `loadUser` / `userLoader` з `src/index.ts`.

## 🧹 Структура вихідного коду

- Весь TypeScript зберігається в `src/`
- Приклади в `src/examples/`
- Скомпільовані артефакти у `dist/`
- Не зберігайте `.js`/.d.ts/.map в гілці, вони генеруються

