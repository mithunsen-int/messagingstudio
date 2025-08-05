import WebSocket from "ws";
import { Server } from "http";

let wss: WebSocket.Server;

export const initWebSocketServer = (server: Server) => {
  wss = new WebSocket.Server({ server });

  wss.on("connection", (ws) => {
    console.log("New WebSocket connection");

    ws.on("error", console.error);
  });
};

export const broadcastProgress = (audienceId: string, data: any) => {
  if (!wss) return;

  interface BroadcastData {
    [key: string]: any;
  }

  interface ProgressMessage extends BroadcastData {
    type: string;
    audienceId: string;
  }

  wss.clients.forEach((client: WebSocket) => {
    if (client.readyState === WebSocket.OPEN) {
      const message: ProgressMessage = {
        type: "audience_progress",
        audienceId,
        ...data,
      };
      client.send(JSON.stringify(message));
    }
  });
};

export const broadcastPaymentEvents = (
  event: "wallet_updated" | "subscription_updated",
  data: any
) => {
  if (!wss) return;
  const payload = JSON.stringify({ event, data });

  wss.clients.forEach((client: WebSocket) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });
};
