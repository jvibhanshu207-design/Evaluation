import { renderHook, act } from '@testing-library/react';
import { generateQRMatrix } from '../utils/qrCode';
import { validateRegistrationFields } from '../pages/SignupPage';
import { fetchWithRetry, ApiError } from '../services/apiClient';
import { useDebounce } from '../hooks/useDebounce';

describe('Unit Tests: QR Code Engine, Validation, Debounce & REST Client', () => {
  test('generateQRMatrix produces valid Version 1 QR matrix for short code', () => {
    const qr = generateQRMatrix('ATT-JAVA-2026');
    expect(qr.version).toBe(1);
    expect(qr.size).toBe(21);
    expect(qr.modules).toHaveLength(21);
    expect(qr.modules.flat().some((cell) => cell === 1)).toBe(true);
  });

  test('validateRegistrationFields catches invalid email, weak password, mismatch, and unchecked terms', () => {
    const errors = validateRegistrationFields({
      name: 'Jo',
      email: 'not-an-email',
      password: 'abc',
      confirmPassword: 'xyz',
      acceptTerms: false
    });

    expect(errors.name).toBeDefined();
    expect(errors.email).toBeDefined();
    expect(errors.password).toBeDefined();
    expect(errors.confirmPassword).toBeDefined();
    expect(errors.acceptTerms).toBeDefined();
  });

  test('validateRegistrationFields returns empty errors for valid scholar payload', () => {
    const errors = validateRegistrationFields({
      name: 'Vibhanshu Jain',
      email: 'vibhanshu@learnsphere.edu',
      password: 'student123',
      confirmPassword: 'student123',
      acceptTerms: true
    });

    expect(Object.keys(errors)).toHaveLength(0);
  });

  test('useDebounce delays value propagation until timeout expires', () => {
    jest.useFakeTimers();
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'react', delay: 300 } }
    );

    expect(result.current).toBe('react');

    rerender({ value: 'java', delay: 300 });
    expect(result.current).toBe('react');

    act(() => {
      jest.advanceTimersByTime(300);
    });
    expect(result.current).toBe('java');
    jest.useRealTimers();
  });

  test('fetchWithRetry retries transient 500 error and succeeds on second attempt', async () => {
    const mockFetch = jest
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({ message: 'Temporary error' })
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ login: 'gaearon' })
      });

    global.fetch = mockFetch;

    const data = await fetchWithRetry('https://api.github.com/users/gaearon', {
      retries: 1,
      retryDelayMs: 10
    });

    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(data).toEqual({ login: 'gaearon' });
  });

  test('fetchWithRetry throws ApiError immediately on 404 without retrying', async () => {
    const mockFetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => ({ message: 'Not Found' })
    });
    global.fetch = mockFetch;

    await expect(
      fetchWithRetry('https://api.github.com/users/unknown-xyz', {
        retries: 2,
        retryDelayMs: 10
      })
    ).rejects.toThrow(ApiError);

    expect(mockFetch).toHaveBeenCalledTimes(1);
  });
});
