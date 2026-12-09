import express from 'express';
import cors from 'cors';
import { config } from './src/config.js';
import { connectDatabase, isDatabaseConnected } from './src/db.js';
import complaintsRouter from './src/routes/complaints.js';

const app = express();

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json({ limit: '20kb' }));

app.get('/api/health', async (_req, res) => {
  const database = isDatabaseConnected() ? 'connected' : 'disconnected';
  let ollama = 'unreachable';

  try {
    const response = await fetch(`${config.ollamaUrl}/api/tags`, { signal: AbortSignal.timeout(3000) });
    if (response.ok) ollama = 'available';
  } catch {
    // Health response deliberately reports the dependency state.
  }

  const healthy = database === 'connected' && ollama === 'available';
  res.status(healthy ? 200 : 503).json({ status: healthy ? 'ok' : 'degraded', database, ollama, model: config.ollamaModel });
});

app.use('/api/complaints', complaintsRouter);

app.use((_req, res) => res.status(404).json({ message: 'Route not found.' }));

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ message: 'Unexpected server error.' });
});

await connectDatabase();
app.listen(config.port, () => console.log(`SmartComplaint API listening on http://localhost:${config.port}`));

