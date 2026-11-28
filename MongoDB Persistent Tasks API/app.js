const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const Counter = require('./models/counter');
const Task = require('./models/task');

const app = express();

app.use(express.json());
app.use(cors());

function validateTaskInput(body, isUpdate = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'Request body must be a JSON object.';
  }

  const allowedFields = new Set(['title', 'completed']);
  if (Object.keys(body).some((key) => !allowedFields.has(key))) {
    return 'Only title and completed fields are allowed.';
  }

  if (!isUpdate && (typeof body.title !== 'string' || body.title.trim() === '')) {
    return 'Title is required and must be a non-empty string.';
  }

  if (isUpdate && Object.keys(body).length === 0) {
    return 'At least one task field must be provided.';
  }

  if (isUpdate && body.title !== undefined &&
      (typeof body.title !== 'string' || body.title.trim() === '')) {
    return 'Title must be a non-empty string.';
  }

  if (body.completed !== undefined && typeof body.completed !== 'boolean') {
    return 'Completed must be a boolean.';
  }

  return null;
}

function parseTaskId(value) {
  if (!/^[1-9]\d*$/.test(value)) {
    return null;
  }

  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function toTaskResponse(task) {
  return {
    id: task.id,
    title: task.title,
    completed: task.completed,
  };
}

app.get('/', (req, res) => {
  res.json({
    name: 'Task API',
    version: '2.0',
    endpoints: ['/api/tasks'],
  });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/tasks', async (req, res, next) => {
  try {
    const query = {};
    if (req.query.done !== undefined) {
      if (req.query.done !== 'true' && req.query.done !== 'false') {
        return res.status(400).json({ error: 'Done must be either true or false.' });
      }
      query.completed = req.query.done === 'true';
    }
    if (req.query.search) {
      query.title = { $regex: escapeRegex(String(req.query.search)), $options: 'i' };
    }

    const tasks = await Task.find(query).sort({ id: 1 }).lean();
    res.json(tasks.map(toTaskResponse));
  } catch (error) {
    next(error);
  }
});

app.get('/api/tasks/:id', async (req, res, next) => {
  const id = parseTaskId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: 'Task ID must be a positive integer.' });
  }

  try {
    const task = await Task.findOne({ id }).lean();
    if (!task) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    res.json(toTaskResponse(task));
  } catch (error) {
    next(error);
  }
});

app.post('/api/tasks', async (req, res, next) => {
  const validationError = validateTaskInput(req.body);
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  try {
    const counter = await Counter.findOneAndUpdate(
      { _id: 'taskId' },
      { $inc: { sequence: 1 } },
      { new: true, upsert: true },
    );
    const task = await Task.create({
      id: counter.sequence,
      title: req.body.title.trim(),
      completed: req.body.completed ?? false,
    });
    res.status(201).json(toTaskResponse(task));
  } catch (error) {
    next(error);
  }
});

app.put('/api/tasks/:id', async (req, res, next) => {
  const id = parseTaskId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: 'Task ID must be a positive integer.' });
  }

  const validationError = validateTaskInput(req.body, true);
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  try {
    const updates = {};
    if (req.body.title !== undefined) updates.title = req.body.title.trim();
    if (req.body.completed !== undefined) updates.completed = req.body.completed;

    const task = await Task.findOneAndUpdate(
      { id },
      { $set: updates },
      { new: true, runValidators: true },
    ).lean();

    if (!task) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    res.json(toTaskResponse(task));
  } catch (error) {
    next(error);
  }
});

app.delete('/api/tasks/:id', async (req, res, next) => {
  const id = parseTaskId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: 'Task ID must be a positive integer.' });
  }

  try {
    const result = await Task.deleteOne({ id });
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

const swaggerDocument = {
  openapi: '3.0.3',
  info: {
    title: 'Task API',
    version: '2.0.0',
    description: 'Create, read, update, and delete persistent to-do tasks.',
  },
  servers: [{ url: 'http://localhost:3000' }],
  tags: [{ name: 'Tasks', description: 'To-do task operations' }],
  paths: {
    '/api/tasks': {
      get: {
        tags: ['Tasks'],
        summary: 'List all tasks',
        parameters: [
          { name: 'done', in: 'query', schema: { type: 'boolean' }, description: 'Filter by completion status.' },
          { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Find a case-insensitive title substring.' },
        ],
        responses: { 200: { description: 'Tasks returned.' }, 400: { description: 'Invalid filter.' } },
      },
      post: {
        tags: ['Tasks'],
        summary: 'Create a task',
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/TaskInput' } } } },
        responses: { 201: { description: 'Task created.' }, 400: { description: 'Invalid input.' } },
      },
    },
    '/api/tasks/{id}': {
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      get: {
        tags: ['Tasks'],
        summary: 'Get one task',
        responses: { 200: { description: 'Task returned.' }, 400: { description: 'Invalid task ID.' }, 404: { description: 'Task not found.' } },
      },
      put: {
        tags: ['Tasks'],
        summary: 'Update a task',
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/TaskUpdate' } } } },
        responses: { 200: { description: 'Task updated.' }, 400: { description: 'Invalid task ID or input.' }, 404: { description: 'Task not found.' } },
      },
      delete: {
        tags: ['Tasks'],
        summary: 'Delete a task',
        responses: { 204: { description: 'Task deleted.' }, 400: { description: 'Invalid task ID.' }, 404: { description: 'Task not found.' } },
      },
    },
  },
  components: {
    schemas: {
      Task: {
        type: 'object', required: ['id', 'title', 'completed'],
        properties: {
          id: { type: 'integer', example: 1 },
          title: { type: 'string', example: 'Buy milk' },
          completed: { type: 'boolean', example: false },
        },
      },
      TaskInput: {
        type: 'object', required: ['title'],
        properties: {
          title: { type: 'string', example: 'Buy a book' },
          completed: { type: 'boolean', default: false },
        },
        additionalProperties: false,
      },
      TaskUpdate: {
        type: 'object', minProperties: 1,
        properties: {
          title: { type: 'string', example: 'Buy a book' },
          completed: { type: 'boolean' },
        },
        additionalProperties: false,
      },
    },
  },
};

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use((error, req, res, next) => {
  console.error(error);
  const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 500
    ? error.status
    : 500;
  res.status(status).json({
    error: status < 500 ? 'Invalid request.' : 'Internal server error.',
  });
});

module.exports = app;
