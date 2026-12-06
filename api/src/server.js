import { app } from './app.js';
import { config } from './config.js';

const host = process.env.HOST || '127.0.0.1';

app.listen(config.port, host, () => {
  console.log(`Student Event App API listening on http://${host}:${config.port}`);
});
