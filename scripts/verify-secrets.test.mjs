import { describe, it, expect } from 'vitest';
import { checkSecrets } from './verify-secrets.mjs';
const requirements = { generate_internal_secrets: ['QUOTE_SESSION_SECRET'], optional_secrets: [] };
const field = (rows, name) => rows.flatMap(row => row.fields).find(row => row.name === name);
describe('فحص خانات الربط', () => {
  it('لا يعرض قيمة السر', () => {
    const rows = checkSecrets(requirements, { BOT_INGEST_SECRET: 'private-test-value' });
    expect(field(rows, 'BOT_INGEST_SECRET').status).toBe('موجود');
    expect(JSON.stringify(rows)).not.toContain('private-test-value');
  });
  it('يميز القيمة الفارغة عن المفتاح الموجود', () => {
    expect(field(checkSecrets(requirements, { SOLIS_KEY_ID: '  ' }), 'SOLIS_KEY_ID').status).toBe('غير متاح في بيئة الفحص');
  });
  it('يسمح بمشاركة تطبيق دايا مع الحساب الثاني', () => {
    const rows = checkSecrets(requirements, { DEYE_APP_ID: 'id', DEYE_APP_SECRET: 'secret' });
    expect(field(rows, 'DEYE_APP_ID_2').status).toBe('يستخدم الحساب الأول');
    expect(field(rows, 'DEYE_APP_SECRET_2').status).toBe('يستخدم الحساب الأول');
  });
  it('يفضل تطبيق دايا الثاني عندما يحدد', () => {
    expect(field(checkSecrets(requirements, { DEYE_APP_ID: 'id', DEYE_APP_ID_2: 'second' }), 'DEYE_APP_ID_2').status).toBe('موجود');
  });
});
