import amqplib from "amqplib";
import { rabbitmqConfig, QUEUE_NAME } from "./config/index.js";
import { getApplicationDetail } from "./services/dbService.js";
import { sendNotificationEmail } from "./services/mailService.js";
import { log, error } from "./utils/logger.js";

const processMessage = async (msg, channel) => {
  try {
    const { application_id } = JSON.parse(msg.content.toString());
    log("consumer", `Processing application: ${application_id}`);

    const detail = await getApplicationDetail(application_id);

    if (!detail) {
      error(
        "consumer",
        `Application ${application_id} not found in DB – skipping`,
      );
      channel.nack(msg, false, false);
      return;
    }

    if (!detail.owner_email) {
      error(
        "consumer",
        `No owner_email for application ${application_id} – skipping`,
      );
      channel.nack(msg, false, false);
      return;
    }

    await sendNotificationEmail(detail);
    channel.ack(msg);
  } catch (err) {
    error("consumer", err.message);
    channel.nack(msg, false, false);
  }
};

export const startConsumer = async () => {
  const connection = await amqplib.connect(rabbitmqConfig);
  const channel = await connection.createChannel();

  await channel.assertQueue(QUEUE_NAME, { durable: true });
  channel.prefetch(1);

  log("consumer", `Listening on queue: ${QUEUE_NAME}`);

  channel.consume(QUEUE_NAME, (msg) => {
    if (!msg) return;
    processMessage(msg, channel);
  });

  // Graceful shutdown
  process.on("SIGINT", async () => {
    log("consumer", "Shutting down...");
    await channel.close();
    await connection.close();
    process.exit(0);
  });
};
