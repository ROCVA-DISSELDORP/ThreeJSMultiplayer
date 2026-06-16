import { Client, Room } from "colyseus";
import { WorldState, Player } from "./schema/WorldState.js";
import { savePlayerOnline } from "../services/supabase.js";

type MovePayload = {
  x: number;
  y: number;
  z: number;
};

export class WorldRoom extends Room<WorldState> {
  maxClients = 32;

  onCreate() {
    this.setState(new WorldState());

    this.onMessage("move", (client, payload: MovePayload) => {
      const player = this.state.players.get(client.sessionId);
      if (!player) return;

      player.x = payload.x;
      player.y = payload.y;
      player.z = payload.z;
    });
  }

  async onJoin(client: Client, options: { guestName?: string }) {
    const player = new Player();
    player.name = options.guestName ?? `gast-${client.sessionId.slice(0, 6)}`;

    this.state.players.set(client.sessionId, player);
    await savePlayerOnline(client.sessionId, player.name);
  }

  onLeave(client: Client) {
    this.state.players.delete(client.sessionId);
  }
}
