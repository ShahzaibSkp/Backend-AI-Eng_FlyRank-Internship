const assert = require('node:assert/strict');
const { after, test } = require('node:test');
const app = require('../index');

let server;
let baseUrl;

const serverReady = new Promise((resolve) => {
	server = app.listen(0, () => {
		baseUrl = `http://127.0.0.1:${server.address().port}`;
		resolve();
	});
});

after(async () => {
	await serverReady;
	await new Promise((resolve, reject) => {
		server.close((error) => error ? reject(error) : resolve());
	});
});

test('task API serves metadata and supports the complete task lifecycle', async () => {
	await serverReady;

	const rootResponse = await fetch(`${baseUrl}/`);
	assert.equal(rootResponse.status, 200);
	assert.deepEqual(await rootResponse.json(), {
		name: 'Task API',
		version: '1.0',
		endpoints: ['/api/health', '/api/tasks', '/api-docs'],
	});

	const healthResponse = await fetch(`${baseUrl}/api/health`);
	assert.equal(healthResponse.status, 200);
	assert.deepEqual(await healthResponse.json(), { status: 'ok' });

	const emptyListResponse = await fetch(`${baseUrl}/api/tasks`);
	assert.equal(emptyListResponse.status, 200);
	assert.deepEqual(await emptyListResponse.json(), []);

	const invalidCreateResponse = await fetch(`${baseUrl}/api/tasks`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ title: '   ' }),
	});
	assert.equal(invalidCreateResponse.status, 400);
	assert.equal(typeof (await invalidCreateResponse.json()).error, 'string');

	const malformedJsonResponse = await fetch(`${baseUrl}/api/tasks`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: '{"title":',
	});
	assert.equal(malformedJsonResponse.status, 400);
	assert.deepEqual(await malformedJsonResponse.json(), { error: 'Invalid JSON.' });

	const createResponse = await fetch(`${baseUrl}/api/tasks`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ title: '  Buy a book  ' }),
	});
	assert.equal(createResponse.status, 201);
	const createdTask = await createResponse.json();
	assert.deepEqual(createdTask, { id: 1, title: 'Buy a book', completed: false });

	const getResponse = await fetch(`${baseUrl}/api/tasks/${createdTask.id}`);
	assert.equal(getResponse.status, 200);
	assert.deepEqual(await getResponse.json(), createdTask);

	const emptyUpdateResponse = await fetch(`${baseUrl}/api/tasks/${createdTask.id}`, {
		method: 'PUT',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({}),
	});
	assert.equal(emptyUpdateResponse.status, 400);

	const updateResponse = await fetch(`${baseUrl}/api/tasks/${createdTask.id}`, {
		method: 'PUT',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ completed: true }),
	});
	assert.equal(updateResponse.status, 200);
	assert.deepEqual(await updateResponse.json(), {
		id: createdTask.id,
		title: 'Buy a book',
		completed: true,
	});

	const docsResponse = await fetch(`${baseUrl}/api-docs/`);
	assert.equal(docsResponse.status, 200);
	assert.match(await docsResponse.text(), /swagger-ui/);

	const invalidIdResponse = await fetch(`${baseUrl}/api/tasks/1e0`);
	assert.equal(invalidIdResponse.status, 404);

	const deleteResponse = await fetch(`${baseUrl}/api/tasks/${createdTask.id}`, {
		method: 'DELETE',
	});
	assert.equal(deleteResponse.status, 204);

	const missingTaskResponse = await fetch(`${baseUrl}/api/tasks/${createdTask.id}`);
	assert.equal(missingTaskResponse.status, 404);
	assert.deepEqual(await missingTaskResponse.json(), { error: 'Task not found.' });
});
