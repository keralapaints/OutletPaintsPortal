import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { idParam } from '../../utils/zodHelpers.js';
import * as controller from './product.controller.js';
import { productListQuery, productSchema } from './product.validation.js';

const router = Router();

router.get('/', validate(productListQuery, 'query'), controller.list);
router.post('/', validate(productSchema), controller.create);
router.put('/:id', validate(idParam, 'params'), validate(productSchema), controller.update);
router.delete('/:id', validate(idParam, 'params'), controller.remove);

export default router;
