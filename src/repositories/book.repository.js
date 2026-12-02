import { pool } from '../db/pool.js';

// Білий список: у SQL потрапляє тільки значення з цього об'єкта, а не ввід користувача
const SORT_COLUMNS = {
  id: 'b.id', title: 'b.title', price: 'b.price',
  rating: 'b.rating', pages: 'b.pages', published_date: 'b.published_date',
};

const WRITE_COLUMNS = [
  'title', 'description', 'isbn', 'pages', 'price', 'rating',
  'published_date', 'is_available', 'genre', 'language', 'cover_url', 'author_id',
];

function buildWhere(f) {
  const conditions = [];
  const params = [];
  const add = (sql, value) => {
    params.push(value);
    conditions.push(sql.replace('?', `$${params.length}`));
  };

  if (f.genre) add('b.genre = ?', f.genre);
  if (f.author_id !== undefined) add('b.author_id = ?', f.author_id);
  if (f.is_available !== undefined) add('b.is_available = ?', f.is_available);
  if (f.min_price !== undefined) add('b.price >= ?', f.min_price);
  if (f.max_price !== undefined) add('b.price <= ?', f.max_price);
  if (f.search) add('b.title ILIKE ?', `%${f.search}%`);

  return {
    where: conditions.length ? `WHERE ${conditions.join(' AND ')}` : '',
    params,
  };
}

export async function findAll(q) {
  const { where, params } = buildWhere(q);
  const sortCol = SORT_COLUMNS[q.sort];
  const dir = q.order === 'desc' ? 'DESC' : 'ASC';
  params.push(q.limit, q.offset);

  const sql = `
    SELECT b.*, a.name AS author_name
    FROM books b
    JOIN authors a ON a.id = b.author_id
    ${where}
    ORDER BY ${sortCol} ${dir}, b.id ASC
    LIMIT $${params.length - 1} OFFSET $${params.length}`;
  const { rows } = await pool.query(sql, params);
  return rows;
}

export async function count(q) {
  const { where, params } = buildWhere(q);
  const { rows } = await pool.query(`SELECT count(*)::int AS total FROM books b ${where}`, params);
  return rows[0].total;
}

export async function findById(id) {
  const { rows } = await pool.query(
    `SELECT b.*, a.name AS author_name
     FROM books b JOIN authors a ON a.id = b.author_id
     WHERE b.id = $1`,
    [id]
  );
  return rows[0] || null;
}

function fullValues(d) {
  return [
    d.title, d.description, d.isbn, d.pages, d.price, d.rating ?? 0,
    d.published_date, d.is_available ?? true, d.genre,
    d.language ?? 'Ukrainian', d.cover_url ?? null, d.author_id,
  ];
}

export async function create(d) {
  const { rows } = await pool.query(
    `INSERT INTO books
      (title, description, isbn, pages, price, rating, published_date,
       is_available, genre, language, cover_url, author_id)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
     RETURNING id`,
    fullValues(d)
  );
  return rows[0].id;
}

export async function replace(id, d) {
  const { rowCount } = await pool.query(
    `UPDATE books SET
       title=$1, description=$2, isbn=$3, pages=$4, price=$5, rating=$6,
       published_date=$7, is_available=$8, genre=$9, language=$10,
       cover_url=$11, author_id=$12
     WHERE id=$13`,
    [...fullValues(d), id]
  );
  return rowCount > 0;
}

export async function patch(id, d) {
  const keys = Object.keys(d).filter((k) => WRITE_COLUMNS.includes(k));
  const sets = keys.map((k, i) => `${k} = $${i + 1}`);
  const params = [...keys.map((k) => d[k]), id];
  const { rowCount } = await pool.query(
    `UPDATE books SET ${sets.join(', ')} WHERE id = $${params.length}`,
    params
  );
  return rowCount > 0;
}

export async function remove(id) {
  const { rowCount } = await pool.query('DELETE FROM books WHERE id = $1', [id]);
  return rowCount > 0;
}
