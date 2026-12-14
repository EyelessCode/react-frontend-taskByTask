import { describe, expect, it } from 'vitest';
import {
  normalizeRecoveryCode,
  normalizeRecoveryCodeForApi,
  normalizeRecoveryCodeForLocalStorage,
  validateRecoveryCodeFormat,
} from '@/features/auth/utils/recovery-codes';
import { es } from '@/shared/i18n';

describe('Recovery-Code 8..10 Validation & Normalization (REQ-BI-13, PATCH v1.0.1)', () => {
  it('accepts 8 to 10 alphanumeric characters with at most one optional internal hyphen case-insensitively', () => {
    expect(validateRecoveryCodeFormat('  a1b2c3d4  ')).toEqual({
      ok: true,
      normalized: 'A1B2C3D4',
    });
    expect(validateRecoveryCodeFormat('  a1b2-c3d4  ')).toEqual({
      ok: true,
      normalized: 'A1B2C3D4',
    });
    expect(validateRecoveryCodeFormat('ab-cdefgh')).toEqual({
      ok: true,
      normalized: 'ABCDEFGH',
    });
    expect(validateRecoveryCodeFormat('a1b2c3d4e')).toEqual({
      ok: true,
      normalized: 'A1B2C3D4E',
    });
    expect(validateRecoveryCodeFormat('  a1b2c3d4e5  ')).toEqual({
      ok: true,
      normalized: 'A1B2C3D4E5',
    });
    expect(validateRecoveryCodeFormat('  a1b2c-3d4e5  ')).toEqual({
      ok: true,
      normalized: 'A1B2C3D4E5',
    });
  });

  it('returns reconciled Spanish validation errors for empty, bad chars, leading/trailing/multiple hyphens, and <8 or >10 lengths', () => {
    expect(validateRecoveryCodeFormat('')).toEqual({
      ok: false,
      error: es.auth.recoveryCodeRequired,
    });
    expect(validateRecoveryCodeFormat('   ')).toEqual({
      ok: false,
      error: es.auth.recoveryCodeRequired,
    });

    expect(validateRecoveryCodeFormat('A1B2_C3D')).toEqual({
      ok: false,
      error: es.auth.recoveryCodeFormatError,
    });
    expect(validateRecoveryCodeFormat('A1-B2-C3D4')).toEqual({
      ok: false,
      error: es.auth.recoveryCodeFormatError,
    });
    expect(validateRecoveryCodeFormat('-A1B2C3D4')).toEqual({
      ok: false,
      error: es.auth.recoveryCodeFormatError,
    });
    expect(validateRecoveryCodeFormat('A1B2C3D4-')).toEqual({
      ok: false,
      error: es.auth.recoveryCodeFormatError,
    });

    expect(validateRecoveryCodeFormat('ABC123')).toEqual({
      ok: false,
      error: es.auth.recoveryCodeLengthError,
    });
    expect(validateRecoveryCodeFormat('ABCD-123')).toEqual({
      ok: false,
      error: es.auth.recoveryCodeLengthError,
    });
    expect(validateRecoveryCodeFormat('A1B2C3D4E5F')).toEqual({
      ok: false,
      error: es.auth.recoveryCodeLengthError,
    });
    expect(validateRecoveryCodeFormat('A1B2C-3D4E5F')).toEqual({
      ok: false,
      error: es.auth.recoveryCodeLengthError,
    });
  });

  it('normalizes to stripped uppercase without truncating or injecting hyphens across both modes', () => {
    expect(normalizeRecoveryCodeForLocalStorage(' a1b2-c3d4 ')).toBe('A1B2C3D4');
    expect(normalizeRecoveryCodeForLocalStorage('a1b2c3d4')).toBe('A1B2C3D4');
    expect(normalizeRecoveryCode(' a1b2-c3d4 ')).toBe('A1B2C3D4');

    expect(normalizeRecoveryCodeForApi(' a1b2c3d4e5 ')).toBe('A1B2C3D4E5');
    expect(normalizeRecoveryCodeForApi(' a1b2c-3d4e5 ')).toBe('A1B2C3D4E5');
    expect(normalizeRecoveryCodeForApi(' a1b2c3d4 ')).toBe('A1B2C3D4');
    expect(normalizeRecoveryCodeForApi('a1b2-c3d4')).toBe('A1B2C3D4');
  });
});
