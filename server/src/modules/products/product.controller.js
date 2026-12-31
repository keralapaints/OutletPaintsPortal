import { asyncHandler } from '../../utils/asyncHandler.js';
import * as productService from './product.service.js';

export const list = asyncHandler(async (req, res) => {
  const includeInactive = req.validated.query.includeInactive === 'true';
  res.json(await productService.listProducts({ includeInactive }));
});

export const create = asyncHandler(async (req, res) => {
  res.status(201).json(await productService.createProduct(req.validated.body));
});

export const update = asyncHandler(async (req, res) => {
  res.json(await productService.updateProduct(req.validated.params.id, req.validated.body));
});

export const remove = asyncHandler(async (req, res) => {
  await productService.deleteProduct(req.validated.params.id);
  res.json({ message: 'Product deleted.' });
});
