import { Router } from 'express';
import * as controller from '../controllers/resourceController.js';
import { uploadCsv } from '../middleware/uploadCsv.js';

export const resourceRoutes = Router();

resourceRoutes.get('/', controller.list);
resourceRoutes.post('/', controller.create);
resourceRoutes.post('/import', uploadCsv, controller.importCsv);

resourceRoutes.get('/:id', controller.getOne);
resourceRoutes.put('/:id', controller.update);
resourceRoutes.delete('/:id', controller.remove);

resourceRoutes.post('/:id/keep', controller.keep);
resourceRoutes.post('/:id/bury', controller.bury);
resourceRoutes.post('/:id/resurrect', controller.resurrect);
