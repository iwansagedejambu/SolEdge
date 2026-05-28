import "dotenv/config";
import { WebSocketServer } from "ws";

import { encodeRealtimeMessage } from "../src/lib/services/realtime";

const port = Number(process.env.REALTIME_PORT ?? 3001);
const wss = new WebSocketServer({ port });

wss.on("connection", (ws) => {
  ws.send(
    encodeRealtimeMessage({
      type: "CONNECTED",
      timestamp: new Date().toISOString(),
    }),
  );
});

console.log(`Realtime server listening on ws://localhost:${port}`);
