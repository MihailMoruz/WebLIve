export async function singleAttempt(fetchImpl, url, signal) {
  let response;

  try {
    response = await fetchImpl(url, { signal });
  } catch (cause) {
    const error = new Error(cause.message, { cause });
    error.retryable = true;
    throw error;
  }

  if (!response.ok) {
    const error = new Error(`request failed: ${response.status}`);
    error.retryable = response.status >= 500;
    throw error;
  }

  return response.json();
}

export async function fetchWithPolicy(url, options = {}) {
  const {
    fetchImpl = fetch,
    retries = 2,
    timeoutMs = 1500,
    baseDelayMs = 50,
    createController = () => new AbortController(),
    setTimer = (callback, ms) => setTimeout(callback, ms),
    clearTimer = (id) => clearTimeout(id),
    sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  } = options;

  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = createController();
    const timerId = setTimer(() => controller.abort(), timeoutMs);

    try {
      return await singleAttempt(fetchImpl, url, controller.signal);
    } catch (error) {
      lastError = error;
      if (!error.retryable) {
        throw error;
      }
      if (attempt < retries) {
        await sleep(baseDelayMs * 2 ** attempt);
      }
    } finally {
      clearTimer(timerId);
    }
  }

  throw new Error(`request failed after ${retries + 1} attempts: ${lastError.message}`, {
    cause: lastError,
  });
}
