import "dotenv/config";
import express from "express";
import cors from "cors";
import http from "http";
import { Server } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { WorldRoom } from "./rooms/WorldRoom.js";

const port = Number(process.env.PORT ?? 2567);
const app = express();

app.use(cors());
app.use(express.json());
app.get("/health", (_req, res) => res.json({ ok: true }));

const server = http.createServer(app);

const gameServer = new Server({
  transport: new WebSocketTransport({ server })
});

gameServer.define("world", WorldRoom);
app.get("/colyseus", (_req, res) => {
  res.status(200).json({ ok: true, message: "monitor uitgeschakeld in deze template" });
});

server.listen(port, () => {
  console.log(`Colyseus server draait op http://localhost:${port}`);
});
