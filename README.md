# SmartComplaint AI

An MVP for collecting customer complaints, classifying them with a local Ollama model, and storing the validated result in MongoDB.

## Stack

- React + Vite
- Node.js + Express
- MongoDB + Mongoose
- Ollama (`llama3.2:3b`)

## Prerequisites

- Node.js 18 or newer
- MongoDB running at `mongodb://127.0.0.1:27017/smartcomplaint`
- Ollama running at `http://localhost:11434`
- The model installed: `ollama pull llama3.2:3b`

## Setup

1. Install dependencies:

   ```bash
   cd backend
   npm install
   cd ../frontend
   npm install
   ```

2. Copy the example environment files:

   ```bash
   Copy-Item backend/.env.example backend/.env
   Copy-Item frontend/.env.example frontend/.env
   ```

3. Run the backend in one terminal:

   ```bash
   cd backend
   npm run dev
   ```

4. Run the frontend in another terminal:

   ```bash
   cd frontend
   npm run dev
   ```

Open `http://localhost:5173`.

## REST API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Service, database, and Ollama availability |
| `POST` | `/api/complaints` | Classify and save a complaint |
| `GET` | `/api/complaints` | List saved complaints |
| `DELETE` | `/api/complaints/:id` | Delete one complaint |

### Create request example

```json
{
  "customerName": "Avery Singh",
  "email": "avery@example.com",
  "complaint": "My payment was charged twice and I still have not received a refund."
}
```

The AI must return one of the supported categories (`Billing`, `Technical`, `Account`, `Delivery`, `Product`, `Service`, `Other`) and priorities (`Low`, `Medium`, `High`, `Urgent`). Invalid model output is rejected with an error and is never written to MongoDB.

