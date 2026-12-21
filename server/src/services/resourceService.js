import mongoose from 'mongoose';
import { Resource } from '../models/Resource.js';
import { conflict, notFound } from '../utils/AppError.js';
import { assessResource } from './zombieRules.js';

// The zombie result is added when we read, never saved. A resource can become
// a zombie just because time passes, so a saved result would become wrong.
export function toView(resource, now = new Date()) {
  const { _id, ...fields } = resource.toObject ? resource.toObject() : resource;
  return { id: String(_id), ...fields, ...assessResource(fields, now) };
}

async function findOrFail(id) {
  const resource = mongoose.isValidObjectId(id) ? await Resource.findById(id) : null;
  if (!resource) throw notFound('This resource does not exist');
  return resource;
}

// Without this, a search for "." would match everything.
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export async function listResources({ status, type, zombie, search }) {
  const filter = {};
  if (status) filter.status = status;
  if (type) filter.type = type;
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: pattern }, { owner: pattern }];
  }

  const now = new Date();
  const found = await Resource.find(filter).sort({ monthlyCostInr: -1, name: 1 }).lean();
  const views = found.map((resource) => toView(resource, now));

  if (zombie === undefined) return views;
  return views.filter((view) => view.isZombie === (zombie === 'true'));
}

export async function getResource(id) {
  return toView(await findOrFail(id));
}

export async function createResource(data) {
  return toView(await Resource.create(data));
}

export async function updateResource(id, data) {
  const resource = await findOrFail(id);
  // The graveyard shows what something cost when it was buried.
  if (resource.status === 'buried') {
    throw conflict('Resurrect this resource before you edit it');
  }
  resource.set(data);
  return toView(await resource.save());
}

export async function deleteResource(id) {
  const resource = await findOrFail(id);
  await resource.deleteOne();
}

export async function keepResource(id, reason) {
  const resource = await findOrFail(id);
  if (resource.status === 'buried') {
    throw conflict('Resurrect this resource before you keep it');
  }
  resource.set({ status: 'kept', keepReason: reason, keptAt: new Date() });
  return toView(await resource.save());
}

export async function buryResource(id) {
  const resource = await findOrFail(id);
  if (resource.status === 'buried') throw conflict('This resource is already buried');

  resource.set({
    status: 'buried',
    buriedAt: new Date(),
    costAtBurialInr: resource.monthlyCostInr,
    keepReason: null,
    keptAt: null,
  });
  return toView(await resource.save());
}

export async function resurrectResource(id) {
  const resource = await findOrFail(id);
  if (resource.status === 'active') throw conflict('This resource is already active');

  resource.set({
    status: 'active',
    buriedAt: null,
    costAtBurialInr: null,
    keepReason: null,
    keptAt: null,
  });
  return toView(await resource.save());
}
