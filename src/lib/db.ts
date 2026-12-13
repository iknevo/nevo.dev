import mongoose from "mongoose";

import { env } from "@/src/config/env";

let connecting: Promise<typeof mongoose> | null = null;

const dbConnect = async (): Promise<typeof mongoose> => {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  connecting ??= mongoose
    .connect(env.database, { dbName: env.databaseName })
    .then((connection) => {
      console.log(`✅ DATABASE connected`);
      return connection;
    })
    .catch((error: unknown) => {
      connecting = null;
      console.error("❌ Error connecting to DATABASE:", (error as Error).message);
      throw error;
    });

  return connecting;
};

export default dbConnect;
