import { Router } from 'express';
import * as controller from '../controllers/reportController.js';

export const reportRoutes = Router();

reportRoutes.get('/health', controller.health);
reportRoutes.get('/dashboard', controller.dashboard);
reportRoutes.get('/graveyard', controller.graveyard);
reportRoutes.post('/sample-data', controller.loadSampleData);
