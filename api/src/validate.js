import { badRequest } from './errors.js';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function uuid(value, name) {
  if (typeof value !== 'string' || !UUID_RE.test(value)) throw badRequest(`${name} must be a valid UUID`);
  return value;
}

export function optionalUuid(value, name) {
  if (value === undefined || value === null || value === '') return null;
  return uuid(value, name);
}

export function text(value, name, { max = 255, required = true } = {}) {
  if (value === undefined || value === null || (typeof value === 'string' && value.trim() === '')) {
    if (required) throw badRequest(`${name} is required`);
    return null;
  }
  if (typeof value !== 'string') throw badRequest(`${name} must be a string`);
  if (value.trim().length > max) throw badRequest(`${name} must be at most ${max} characters`);
  return value.trim();
}

export function email(value, name = 'email') {
  const v = text(value, name);
  if (!EMAIL_RE.test(v)) throw badRequest(`${name} must be a valid email address`);
  return v.toLowerCase();
}

export function oneOf(value, name, allowed) {
  if (!allowed.includes(value)) throw badRequest(`${name} must be one of: ${allowed.join(', ')}`);
  return value;
}

export function timestamp(value, name) {
  if (typeof value !== 'string' || Number.isNaN(Date.parse(value))) {
    throw badRequest(`${name} must be an ISO 8601 date-time`);
  }
  return new Date(value).toISOString();
}

export function number(value, name, { min = -Infinity, max = Infinity } = {}) {
  const n = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  if (typeof n !== 'number' || Number.isNaN(n) || n < min || n > max) {
    throw badRequest(`${name} must be a number between ${min} and ${max}`);
  }
  return n;
}
