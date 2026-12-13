import 'dotenv/config';
import { loadConfig } from './src/config/env.js';
import { createApp } from './src/app.js';

const config = loadConfig();
const app = createApp(config);

app.listen(config.port, () => {
  console.info(
    JSON.stringify({
      event: 'backend_listening',
      port: config.port,
      nodeEnv: config.nodeEnv,
      allowedOriginsCount: config.allowedOrigins.length,
    })
  );
});
