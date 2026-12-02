import * as repo from '../repositories/book.repository.js';
import { NotFoundError } from '../errors/index.js';

const notFound = (id) => new NotFoundError(`Book with id ${id} not found`);

export async function list(query) {
  const [items, total] = await Promise.all([repo.findAll(query), repo.count(query)]);
  return { items, total };
}

export const count = (query) => repo.count(query);

export async function getById(id) {
  const book = await repo.findById(id);
  if (!book) throw notFound(id);
  return book;
}

export const create = (data) => repo.create(data);

export async function replace(id, data) {
  if (!(await repo.replace(id, data))) throw notFound(id);
}

export async function patch(id, data) {
  if (!(await repo.patch(id, data))) throw notFound(id);
}

export async function remove(id) {
  if (!(await repo.remove(id))) throw notFound(id);
}
