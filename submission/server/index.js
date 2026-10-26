import cors from 'cors';
import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataFile = path.join(__dirname, 'data', 'tools.json');
const app = express();
const PORT = Number(process.env.PORT || 4000);

app.use(cors({ origin: true }));
app.use(express.json());

async function readTools() {
  try {
    return JSON.parse(await fs.readFile(dataFile, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    await fs.mkdir(path.dirname(dataFile), { recursive: true });
    await fs.writeFile(dataFile, '[]\n');
    return [];
  }
}

async function writeTools(tools) {
  await fs.mkdir(path.dirname(dataFile), { recursive: true });
  const temporaryFile = `${dataFile}.tmp`;
  await fs.writeFile(temporaryFile, `${JSON.stringify(tools, null, 2)}\n`);
  await fs.rename(temporaryFile, dataFile);
}

function normalizeText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function validateTool(input) {
  const name = normalizeText(input?.name);
  const description = normalizeText(input?.description);
  const owner = normalizeText(input?.owner);
  const errors = {};
  if (!name) errors.name = 'Tool name is required.';
  if (!owner) errors.owner = 'Owner name is required.';
  if (name.length > 80) errors.name = 'Tool name must be 80 characters or fewer.';
  if (description.length > 500) errors.description = 'Description must be 500 characters or fewer.';
  if (owner.length > 80) errors.owner = 'Owner name must be 80 characters or fewer.';
  return { valid: Object.keys(errors).length === 0, errors, value: { name, description, owner } };
}

function publicTool(tool) {
  return { ...tool };
}

app.get('/health', (_req, res) => res.json({ ok: true, service: 'community-tool-library' }));

app.get('/api/tools', async (_req, res, next) => {
  try {
    const tools = await readTools();
    res.json({ tools: tools.map(publicTool) });
  } catch (error) {
    next(error);
  }
});

app.post('/api/tools', async (req, res, next) => {
  try {
    const result = validateTool(req.body);
    if (!result.valid) return res.status(400).json({ message: 'Please correct the highlighted fields.', errors: result.errors });
    const tools = await readTools();
    const tool = {
      id: randomUUID(),
      ...result.value,
      status: 'available',
      borrowedBy: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    tools.unshift(tool);
    await writeTools(tools);
    return res.status(201).json({ tool: publicTool(tool) });
  } catch (error) {
    return next(error);
  }
});

app.patch('/api/tools/:id/borrow', async (req, res, next) => {
  try {
    const borrower = normalizeText(req.body?.borrower);
    if (!borrower) return res.status(400).json({ message: 'Borrower name is required.', errors: { borrower: 'Borrower name is required.' } });
    const tools = await readTools();
    const tool = tools.find((item) => item.id === req.params.id);
    if (!tool) return res.status(404).json({ message: 'Tool not found.' });
    if (tool.status === 'borrowed') return res.status(409).json({ message: 'This tool is already borrowed.' });
    tool.status = 'borrowed';
    tool.borrowedBy = borrower;
    tool.updatedAt = new Date().toISOString();
    await writeTools(tools);
    return res.json({ tool: publicTool(tool) });
  } catch (error) {
    return next(error);
  }
});

app.patch('/api/tools/:id/return', async (req, res, next) => {
  try {
    const tools = await readTools();
    const tool = tools.find((item) => item.id === req.params.id);
    if (!tool) return res.status(404).json({ message: 'Tool not found.' });
    if (tool.status === 'available') return res.status(409).json({ message: 'This tool is already available.' });
    tool.status = 'available';
    tool.borrowedBy = null;
    tool.updatedAt = new Date().toISOString();
    await writeTools(tools);
    return res.json({ tool: publicTool(tool) });
  } catch (error) {
    return next(error);
  }
});

app.use((_req, res) => res.status(404).json({ message: 'Route not found.' }));
app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ message: 'Unexpected server error.' });
});

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => console.log(`Community Tool Library API listening on port ${PORT}`));
}

export { app, dataFile, readTools, writeTools };
