import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { idParam } from '../../utils/zodHelpers.js';
import * as controller from './entry.controller.js';
import { lookupQuery, saveEntrySchema } from './entry.validation.js';

const router = Router();

router.get('/lookup', validate(lookupQuery, 'query'), controller.lookup);
router.put('/', validate(saveEntrySchema), controller.save);
router.delete('/:id', validate(idParam, 'params'), controller.remove);

export default router;
