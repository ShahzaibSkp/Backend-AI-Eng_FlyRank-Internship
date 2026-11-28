const assert = require('node:assert/strict');
const test = require('node:test');
const app = require('../app');
const Counter = require('../models/counter');
const Task = require('../models/task');

async function startServer(t) {
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => new Promise((resolve, reject) => {
    server.closeAllConnections();
    server.close((error) => error ? reject(error) : resolve());
  }));
  return `http://127.0.0.1:${server.address().port}`;
}

function replaceMethod(t, target, method, replacement) {
  const original = target[method];
  target[method] = replacement;
  t.after(() => {
    target[method] = original;
  });
}

test('health endpoint responds without a database query', async (t) => {
  const baseUrl = await startServer(t);
  const response = await fetch(`${baseUrl}/api/health`);

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok' });
});

test('task IDs reject invalid values without querying MongoDB', async (t) => {
  const baseUrl = await startServer(t);
  replaceMethod(t, Task, 'findOne', () => {
    throw new Error('Invalid IDs must not query MongoDB.');
  });
  replaceMethod(t, Task, 'findOneAndUpdate', () => {
    throw new Error('Invalid IDs must not query MongoDB.');
  });
  replaceMethod(t, Task, 'deleteOne', () => {
    throw new Error('Invalid IDs must not query MongoDB.');
  });

  for (const [method, path, body] of [
    ['GET', '/api/tasks/not-a-number'],
    ['PUT', '/api/tasks/0', JSON.stringify({ completed: true })],
    ['DELETE', '/api/tasks/9007199254740992'],
  ]) {
    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body,
    });
    assert.equal(response.status, 400);
  }
});

test('list rejects invalid done filters and escapes literal search text', async (t) => {
  const baseUrl = await startServer(t);
  let observedQuery;
  replaceMethod(t, Task, 'find', (query) => {
    observedQuery = query;
    return {
      sort() {
        return this;
      },
      lean: async () => [{ id: 1, title: 'A.*B', completed: false }],
    };
  });

  const invalidFilter = await fetch(`${baseUrl}/api/tasks?done=sometimes`);
  assert.equal(invalidFilter.status, 400);

  const response = await fetch(`${baseUrl}/api/tasks?search=A.*B&done=false`);
  assert.equal(response.status, 200);
  assert.deepEqual(observedQuery, {
    completed: false,
    title: { $regex: 'A\\.\\*B', $options: 'i' },
  });
  assert.deepEqual(await response.json(), [
    { id: 1, title: 'A.*B', completed: false },
  ]);
});

test('task creation uses atomic sequence increments', async (t) => {
  const baseUrl = await startServer(t);
  let sequence = 12;
  replaceMethod(t, Counter, 'findOneAndUpdate', async (filter, update, options) => {
    assert.deepEqual(filter, { _id: 'taskId' });
    assert.deepEqual(update, { $inc: { sequence: 1 } });
    assert.equal(options.upsert, true);
    sequence += 1;
    return { sequence };
  });
  replaceMethod(t, Task, 'create', async (task) => task);

  const responses = await Promise.all(['One', 'Two'].map((title) => fetch(`${baseUrl}/api/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  })));
  const tasks = await Promise.all(responses.map((response) => response.json()));

  assert.deepEqual(responses.map((response) => response.status), [201, 201]);
  assert.deepEqual(tasks.map((task) => task.id).sort(), [13, 14]);
  assert.deepEqual(tasks.map((task) => task.completed), [false, false]);
});

test('updates reject empty and unknown fields', async (t) => {
  const baseUrl = await startServer(t);
  replaceMethod(t, Task, 'findOneAndUpdate', () => {
    throw new Error('Invalid update bodies must not query MongoDB.');
  });

  const emptyUpdate = await fetch(`${baseUrl}/api/tasks/1`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  const unknownField = await fetch(`${baseUrl}/api/tasks/1`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ completed: true, admin: true }),
  });

  assert.equal(emptyUpdate.status, 400);
  assert.equal(unknownField.status, 400);
});

test('malformed JSON returns a client error', async (t) => {
  const baseUrl = await startServer(t);
  const originalError = console.error;
  console.error = () => {};
  t.after(() => {
    console.error = originalError;
  });

  const response = await fetch(`${baseUrl}/api/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{',
  });

  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: 'Invalid request.' });
});
