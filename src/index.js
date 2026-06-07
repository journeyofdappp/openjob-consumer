import "dotenv/config";
import { startConsumer } from "./consumer.js";
import { error } from "./utils/logger.js";

const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 3000;

const run = async (attempt = 1) => {
  try {
    await startConsumer();
  } catch (err) {
    error("index", err.message);

    if (attempt < MAX_RETRIES) {
      console.log(
        `Retrying in ${RETRY_DELAY_MS / 1000}s... (attempt ${attempt}/${MAX_RETRIES})`,
      );
      setTimeout(() => run(attempt + 1), RETRY_DELAY_MS);
    } else {
      error("index", "Max retries reached. Exiting.");
      process.exit(1);
    }
  }
};

run();
