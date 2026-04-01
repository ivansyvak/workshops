// 📋 Application Layer - координує процес завантаження
import {
  userLoader,
  loadUser
} from '../index.js';

// 🎯 Presentation Layer - використовує сервіс
// Функція loadUser вже експортується з основного модуля
// Тут ми можемо додати власну логіку або розширити функціональність

// Приклад використання
const user = await loadUser(1);
console.log('Завантажено користувача:', user.fullName, '-', user.email);

// Можна також використовувати userLoader напряму для складніших сценаріїв
const customRequest = {
  url: 'https://jsonplaceholder.typicode.com/users/3',
  format: 'json' as const,
};

const anotherUser = await userLoader.load(customRequest);
console.log('Інший користувач:', anotherUser.fullName, '-', anotherUser.email);