const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

export interface ApiError {
  message: string;
  statusCode?: number;
}

export async function apiRequest<T>(
  endpoint: string,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
  body?: any,
  timeoutMs: number = 30000
): Promise<T> {
  const url = `${BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      let errorMessage = 'An error occurred while communicating with the ChurnSense engine.';
      try {
        const errorData = await response.json();
        errorMessage = errorData.detail || errorMessage;
      } catch {
        errorMessage = response.statusText || errorMessage;
      }
      throw {
        message: errorMessage,
        statusCode: response.status
      } as ApiError;
    }

    return await response.json() as T;
  } catch (error: any) {
    clearTimeout(timeoutId);

    if (error.name === 'AbortError') {
      throw {
        message: 'Request timed out. The ChurnSense engine is taking too long to respond. Please try again.',
        statusCode: 408
      } as ApiError;
    }
    if (error.statusCode) {
      throw error as ApiError;
    }
    // Network errors or connection refusals
    throw {
      message: 'Unable to connect to ChurnSense API. Please ensure the backend is running on port 8000.',
    } as ApiError;
  }
}
