import * as service from '../services/book.service.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';

export const list = asyncHandler(async (req, res) => {
  const { items, total } = await service.list(req.validated.query);
  res.set('X-Total-Count', String(total));
  res.status(200).json(items);
});

export const count = asyncHandler(async (req, res) => {
  const total = await service.count(req.validated.query);
  res.status(200).json({ count: total });
});

export const getOne = asyncHandler(async (req, res) => {
  res.status(200).json(await service.getById(req.validated.params.id));
});

export const create = asyncHandler(async (req, res) => {
  const id = await service.create(req.validated.body);
  res.status(201).location(`${req.baseUrl}/${id}`).json({ id });
});

export const replace = asyncHandler(async (req, res) => {
  await service.replace(req.validated.params.id, req.validated.body);
  res.status(204).send();
});

export const patch = asyncHandler(async (req, res) => {
  await service.patch(req.validated.params.id, req.validated.body);
  res.status(204).send();
});

export const remove = asyncHandler(async (req, res) => {
  await service.remove(req.validated.params.id);
  res.status(204).send();
});
