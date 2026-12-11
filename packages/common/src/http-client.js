const { clearTimeout, setTimeout } = require("node:timers");

class HttpRequestError extends Error {
  constructor(message, { status, url, responseBody }) {
    super(message);
    this.name = "HttpRequestError";
    this.status = status;
    this.url = url;
    this.responseBody = responseBody;
  }
}

async function getJson(url, options = {}) {
  const {
    headers,
    timeoutMs = 10_000,
    signal
  } = options;
  const controller = new globalThis.AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    timeoutMs
  );

  try {
    const response = await fetch(url, {
      method: "GET",
      headers,
      signal: signal
        ? globalThis.AbortSignal.any([signal, controller.signal])
        : controller.signal
    });
    const responseText = await response.text();
    let data;

    try {
      data = responseText ? JSON.parse(responseText) : null;
    } catch {
      throw new HttpRequestError(
        `GET ${url} returned invalid JSON`,
        {
          status: response.status,
          url,
          responseBody: responseText
        }
      );
    }

    if (!response.ok) {
      throw new HttpRequestError(
        `GET ${url} failed with status ${response.status}`,
        {
          status: response.status,
          url,
          responseBody: data
        }
      );
    }

    return data;
  } catch (error) {
    if (error instanceof HttpRequestError) {
      throw error;
    }

    if (controller.signal.aborted && !signal?.aborted) {
      throw new HttpRequestError(
        `GET ${url} timed out after ${timeoutMs}ms`,
        {
          status: null,
          url,
          responseBody: null
        }
      );
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

module.exports = {
  getJson,
  HttpRequestError
};
