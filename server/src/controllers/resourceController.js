import * as csvImport from '../services/csvImport.js';
import * as resources from '../services/resourceService.js';
import { badRequest } from '../utils/AppError.js';
import { parse } from '../validation/parse.js';
import { keepSchema, listQuerySchema, resourceSchema } from '../validation/resourceSchemas.js';

// Express 5 sends errors from async functions to the error handler by itself,
// so these functions do not need try/catch.

export async function list(req, res) {
  res.json(await resources.listResources(parse(listQuerySchema, req.query)));
}

export async function getOne(req, res) {
  res.json(await resources.getResource(req.params.id));
}

export async function create(req, res) {
  res.status(201).json(await resources.createResource(parse(resourceSchema, req.body)));
}

export async function update(req, res) {
  res.json(await resources.updateResource(req.params.id, parse(resourceSchema, req.body)));
}

export async function remove(req, res) {
  await resources.deleteResource(req.params.id);
  res.status(204).end();
}

export async function keep(req, res) {
  const { reason } = parse(keepSchema, req.body);
  res.json(await resources.keepResource(req.params.id, reason));
}

export async function bury(req, res) {
  res.json(await resources.buryResource(req.params.id));
}

export async function resurrect(req, res) {
  res.json(await resources.resurrectResource(req.params.id));
}

export async function importCsv(req, res) {
  if (!req.file) throw badRequest('Choose a CSV file to upload');
  res.json(await csvImport.importResources(req.file.buffer));
}
