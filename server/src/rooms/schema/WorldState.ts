import { Schema, MapSchema, defineTypes } from "@colyseus/schema";

export class Player extends Schema {
  declare name: string;
  declare x: number;
  declare y: number;
  declare z: number;

  constructor() {
    super();
    this.name = "gast";
    this.x = 0;
    this.y = 1;
    this.z = 0;
  }
}

defineTypes(Player, {
  name: "string",
  x: "number",
  y: "number",
  z: "number"
});

export class WorldState extends Schema {
  declare players: MapSchema<Player>;

  constructor() {
    super();
    this.players = new MapSchema<Player>();
  }
}

defineTypes(WorldState, {
  players: { map: Player }
});
