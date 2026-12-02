export const up = (pgm) => {
  pgm.createTable('authors', {
    id: 'id',
    name: { type: 'varchar(150)', notNull: true, unique: true },
    country: { type: 'varchar(80)' },
  });

  pgm.createTable('books', {
    id: 'id',
    title: { type: 'varchar(255)', notNull: true, unique: true },
    description: { type: 'text', notNull: true },
    isbn: { type: 'varchar(20)', notNull: true },
    pages: { type: 'integer', notNull: true },
    price: { type: 'numeric(8,2)', notNull: true },
    rating: { type: 'numeric(2,1)', notNull: true, default: 0 },
    published_date: { type: 'date', notNull: true },
    is_available: { type: 'boolean', notNull: true, default: true },
    genre: { type: 'varchar(20)', notNull: true },
    language: { type: 'varchar(40)', notNull: true, default: 'Ukrainian' },
    cover_url: { type: 'varchar(500)' },
    author_id: {
      type: 'integer',
      notNull: true,
      references: 'authors',
      onDelete: 'RESTRICT',
    },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
  });

  pgm.addConstraint('books', 'books_pages_check', 'CHECK (pages > 0 AND pages <= 5000)');
  pgm.addConstraint('books', 'books_price_check', 'CHECK (price >= 0)');
  pgm.addConstraint('books', 'books_rating_check', 'CHECK (rating >= 0 AND rating <= 5)');
  pgm.addConstraint(
    'books',
    'books_genre_check',
    "CHECK (genre IN ('FANTASY','SCIFI','DETECTIVE','ROMANCE','HISTORY','NONFICTION'))"
  );

  pgm.createIndex('books', 'author_id');
  pgm.createIndex('books', 'genre');
  pgm.createIndex('books', 'price');

  pgm.createTable('users', {
    id: 'id',
    email: { type: 'varchar(255)', notNull: true, unique: true },
    password_hash: { type: 'varchar(255)', notNull: true },
    role: { type: 'varchar(10)', notNull: true, default: 'USER' },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
  });
  pgm.addConstraint('users', 'users_role_check', "CHECK (role IN ('USER','ADMIN'))");
};

export const down = (pgm) => {
  pgm.dropTable('users');
  pgm.dropTable('books');
  pgm.dropTable('authors');
};
