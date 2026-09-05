import app from "./app";
import { env } from "./config/env";

app.listen(env.PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`\n🚀 QRForge API running at http://localhost:${env.PORT}`);
  // eslint-disable-next-line no-console
  console.log(`   Health check: http://localhost:${env.PORT}/health`);
  // eslint-disable-next-line no-console
  console.log(`   Dynamic QR redirects: http://localhost:${env.PORT}/q/:id\n`);
});
