require("dotenv").config();

const { createApp } = require("./src/app");
const { connectToDatabase } = require("./src/config/db");

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  await connectToDatabase();

  const app = createApp();

  app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error("Server failed to start");
  console.error(err);
  process.exit(1);
});
