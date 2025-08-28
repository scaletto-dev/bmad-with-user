import { describe, it, expect } from 'vitest';
import {
  isValidEmail,
  isValidUUID,
  isNotNullOrUndefined,
  isNotEmptyString,
  isValidPhoneNumber,
  isValidUrl,
} from './validation';

describe('validation utilities', () => {
  describe('isValidEmail', () => {
    it('should validate correct email formats', () => {
      expect(isValidEmail('test@example.com')).toBe(true);
      expect(isValidEmail('user.name@domain.co.uk')).toBe(true);
      expect(isValidEmail('test+tag@example.org')).toBe(true);
    });

    it('should reject invalid email formats', () => {
      expect(isValidEmail('invalid-email')).toBe(false);
      expect(isValidEmail('test@')).toBe(false);
      expect(isValidEmail('@example.com')).toBe(false);
      expect(isValidEmail('')).toBe(false);
    });
  });

  describe('isValidUUID', () => {
    it('should validate correct UUID formats', () => {
      expect(isValidUUID('123e4567-e89b-12d3-a456-426614174000')).toBe(true);
      expect(isValidUUID('550e8400-e29b-41d4-a716-446655440000')).toBe(true);
    });

    it('should reject invalid UUID formats', () => {
      expect(isValidUUID('invalid-uuid')).toBe(false);
      expect(isValidUUID('123e4567-e89b-12d3-a456')).toBe(false);
      expect(isValidUUID('')).toBe(false);
    });
  });

  describe('isNotNullOrUndefined', () => {
    it('should return true for valid values', () => {
      expect(isNotNullOrUndefined('test')).toBe(true);
      expect(isNotNullOrUndefined(0)).toBe(true);
      expect(isNotNullOrUndefined(false)).toBe(true);
      expect(isNotNullOrUndefined([])).toBe(true);
    });

    it('should return false for null or undefined', () => {
      expect(isNotNullOrUndefined(null)).toBe(false);
      expect(isNotNullOrUndefined(undefined)).toBe(false);
    });
  });

  describe('isNotEmptyString', () => {
    it('should return true for non-empty strings', () => {
      expect(isNotEmptyString('test')).toBe(true);
      expect(isNotEmptyString('  test  ')).toBe(true);
    });

    it('should return false for empty or whitespace strings', () => {
      expect(isNotEmptyString('')).toBe(false);
      expect(isNotEmptyString('   ')).toBe(false);
      expect(isNotEmptyString('\t\n')).toBe(false);
    });
  });

  describe('isValidPhoneNumber', () => {
    it('should validate correct phone formats', () => {
      expect(isValidPhoneNumber('+1234567890')).toBe(true);
      expect(isValidPhoneNumber('(123) 456-7890')).toBe(true);
      expect(isValidPhoneNumber('123-456-7890')).toBe(true);
    });

    it('should reject invalid phone formats', () => {
      expect(isValidPhoneNumber('123')).toBe(false);
      expect(isValidPhoneNumber('abc')).toBe(false);
      expect(isValidPhoneNumber('')).toBe(false);
    });
  });

  describe('isValidUrl', () => {
    it('should validate correct URL formats', () => {
      expect(isValidUrl('https://example.com')).toBe(true);
      expect(isValidUrl('http://localhost:3000')).toBe(true);
      expect(isValidUrl('ftp://files.example.com')).toBe(true);
    });

    it('should reject invalid URL formats', () => {
      expect(isValidUrl('invalid-url')).toBe(false);
      expect(isValidUrl('')).toBe(false);
      expect(isValidUrl('just-text')).toBe(false);
    });
  });
});



