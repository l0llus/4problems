import app from './app.js';
import { config } from './config/index.js';

app.listen(config.port, (err) => {
  if (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
  console.log(`Server running on http://localhost:${config.port}`);
});