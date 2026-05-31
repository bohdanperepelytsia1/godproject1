// db.js — підключення до MongoDB Atlas
import mongoose from 'mongoose';

export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('MONGO_URI не задано у .env');

  await mongoose.connect(uri);
  console.log('✅ MongoDB підключено');

  // Видаляємо старі індекси що можуть конфліктувати
  // (наприклад email_1 від демо-колекції Atlas)
  try {
    const indexes = await mongoose.connection.collection('users').indexes();
    for (const idx of indexes) {
      const fields = Object.keys(idx.key);
      // Дропаємо будь-який індекс по полях яких немає в нашій схемі
      if (fields.some(f => f !== '_id' && f !== 'username')) {
        await mongoose.connection.collection('users').dropIndex(idx.name);
        console.log(`🗑  Видалено старий індекс: ${idx.name}`);
      }
    }
  } catch (e) {
    // Якщо колекція ще не існує — ігноруємо
  }
}
