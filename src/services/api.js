// Mock API service with simulated delays and occasional errors

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function randomDelay() {
  return Math.floor(Math.random() * 500) + 500; // 500-1000ms
}

function shouldFail() {
  return Math.random() < 0.03; // 3% failure rate
}

export async function fetchWithDelay(dataFn, label = 'data') {
  await delay(randomDelay());

  if (shouldFail()) {
    throw new Error(`Failed to fetch ${label}. Please try again.`);
  }

  return dataFn();
}

export async function simulateSave(data, label = 'item') {
  await delay(randomDelay());

  if (shouldFail()) {
    throw new Error(`Failed to save ${label}. Please try again.`);
  }

  return { success: true, data };
}

export async function simulateDelete(id, label = 'item') {
  await delay(300 + Math.random() * 400);

  if (shouldFail()) {
    throw new Error(`Failed to delete ${label}. Please try again.`);
  }

  return { success: true, id };
}
