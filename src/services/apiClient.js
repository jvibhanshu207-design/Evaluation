import { ENV } from '../config/env';

/**
 * Resilient REST API client built over Fetch with:
 * - Configurable timeout via AbortController
 * - Automatic retry with exponential backoff on transient failures
 * - Structured ApiError with HTTP status & message
 */
export class ApiError extends Error {
  constructor(message, status = 0, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function fetchWithRetry(url, options = {}) {
  const {
    retries = ENV.API_MAX_RETRIES,
    timeoutMs = ENV.API_TIMEOUT_MS,
    retryDelayMs = 450,
    headers = {},
    ...rest
  } = options;

  let lastError = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        ...rest,
        headers: {
          Accept: 'application/json',
          ...headers
        },
        signal: options.signal || controller.signal
      });

      clearTimeout(timer);

      if (!response.ok) {
        let errorBody = null;
        try {
          errorBody = await response.json();
        } catch {
          // non-JSON response
        }

        const msg =
          errorBody?.message ||
          (response.status === 404
            ? 'Requested resource was not found (404).'
            : response.status === 403
            ? 'API rate limit reached or access forbidden (403).'
            : `Request failed with status ${response.status}`);

        // Do not retry 4xx client errors except 429 rate-limit
        if (response.status >= 400 && response.status < 500 && response.status !== 429) {
          throw new ApiError(msg, response.status, errorBody);
        }

        throw new ApiError(msg, response.status, errorBody);
      }

      const data = await response.json();
      return data;
    } catch (err) {
      clearTimeout(timer);
      if (err.name === 'AbortError') {
        lastError = new ApiError('Request timed out. Please check your connection and retry.', 408);
      } else if (err instanceof ApiError) {
        lastError = err;
        if (err.status >= 400 && err.status < 500 && err.status !== 429) {
          throw err;
        }
      } else {
        lastError = new ApiError(err?.message || 'Network request failed.', 0);
      }

      if (attempt < retries) {
        await wait(retryDelayMs * Math.pow(2, attempt));
      }
    }
  }

  throw lastError || new ApiError('Unable to reach server after retries.');
}
