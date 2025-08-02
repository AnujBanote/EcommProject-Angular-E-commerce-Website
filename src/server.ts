import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const serverDistFolder = dirname(fileURLToPath(import.meta.url));
const browserDistFolder = resolve(serverDistFolder, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

// Parse JSON request bodies
app.use(express.json());

/**
 * Dummy in-memory seller database (replace with real DB or file later)
 */
const sellers = [
  { email: 'john@gmail.com', password: 'Anuj5996@', name: 'John Doe', id: 1 }
];

/**
 * API Endpoint: POST /seller/login
 * Purpose: Handle seller login requests
 */
app.post('/seller/login', (req, res) => {
  const { email, password } = req.body;

  const seller = sellers.find(
    (user) => user.email === email && user.password === password
  );

  if (seller) {
    res.status(200).json(seller); // ✅ Send matched seller
  } else {
    res.status(401).json({ message: 'Invalid credentials' });
  }
});

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * SSR fallback for all other routes
 */
app.use('/**', (req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this is the entry point
 */
if (isMainModule(import.meta.url)) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, () => {
    console.log(`✅ Server running on http://localhost:${port}`);
  });
}

/**
 * Required by Angular CLI or Firebase Functions
 */
export const reqHandler = createNodeRequestHandler(app);
