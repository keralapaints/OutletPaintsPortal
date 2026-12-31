import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { idParam } from '../../utils/zodHelpers.js';
import * as controller from './outlet.controller.js';
import { outletListQuery, outletSchema } from './outlet.validation.js';

const router = Router();

router.get('/', validate(outletListQuery, 'query'), controller.list);
router.post('/', validate(outletSchema), controller.create);
router.put('/:id', validate(idParam, 'params'), validate(outletSchema), controller.update);
router.delete('/:id', validate(idParam, 'params'), controller.remove);

export default router;
