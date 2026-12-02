import 'dotenv/config';
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

const authors = [
  ['Іван Франко', 'Україна'], ['Леся Українка', 'Україна'], ['Стівен Кінг', 'США'],
  ['Агата Крісті', 'Велика Британія'], ['Айзек Азімов', 'США'], ['Дж. Р. Р. Толкін', 'Велика Британія'],
  ['Юваль Ной Харарі', 'Ізраїль'], ['Джейн Остін', 'Велика Британія'],
  ['Станіслав Лем', 'Польща'], ['Василь Шкляр', 'Україна'],
];
const genres = ['FANTASY', 'SCIFI', 'DETECTIVE', 'ROMANCE', 'HISTORY', 'NONFICTION'];
const words = ['Тінь', 'Місто', 'Ріка', 'Ключ', 'Зоря', 'Ліс', 'Дорога', 'Вежа', 'Сни', 'Острів'];
const words2 = ['забутих', 'світла', 'ночі', 'вітру', 'пам’яті', 'вогню', 'часу', 'тиші'];

async function seed() {
  await pool.query('TRUNCATE books, authors RESTART IDENTITY CASCADE');

  for (const [name, country] of authors) {
    await pool.query('INSERT INTO authors (name, country) VALUES ($1, $2)', [name, country]);
  }

  for (let i = 1; i <= 60; i++) {
    const title = `${words[i % words.length]} ${words2[i % words2.length]} №${i}`;
    await pool.query(
      `INSERT INTO books
        (title, description, isbn, pages, price, rating, published_date,
         is_available, genre, language, cover_url, author_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
      [
        title,
        `Опис книги «${title}». Захоплива історія, яку важко відкласти.`,
        `978-966-${String(10000 + i)}-${i % 10}`,
        100 + ((i * 37) % 700),
        (150 + ((i * 53) % 450)).toFixed(2),
        (2 + ((i * 7) % 31) / 10).toFixed(1),
        `${1980 + (i % 44)}-0${1 + (i % 9)}-1${i % 9}`,
        i % 4 !== 0,
        genres[i % genres.length],
        i % 5 === 0 ? 'English' : 'Ukrainian',
        `https://example.com/covers/${i}.jpg`,
        1 + (i % authors.length),
      ]
    );
  }
  console.log('Seed done: 10 authors, 60 books');
  await pool.end();
}

seed().catch((e) => { console.error(e); process.exit(1); });
