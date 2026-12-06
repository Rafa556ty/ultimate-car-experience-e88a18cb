import { describe, expect, it } from "vitest";
import {
  advanceCommittedLane,
  chooseNpcLane,
  isLaneSafe,
} from "../../public/game/npc-ai-core-v1.js";

const player = { lane: 1, targetLane: 1, z: 0, speed: 180, hit: false };
const truck = {
  npcId: 1,
  type: "truck",
  lane: 2,
  targetLane: 2,
  z: 30,
  speed: 80,
  x: 20,
  vx: 0,
  rot: 0,
  yieldState: "idle",
  hit: false,
};

describe("NPC lane intelligence", () => {
  it("a committed truck completes its lane change even with the player nearby", () => {
    const moving = { ...truck, targetLane: 1, yieldState: "changing" };
    let arrived = false;
    let previousX = moving.x;
    for (let frame = 0; frame < 600 && !arrived; frame += 1) {
      const next = advanceCommittedLane(moving, 10, 10, 10, 1 / 60);
      moving.x = next.x;
      moving.vx = next.vx;
      moving.rot = next.rot;
      arrived = next.arrived;
      expect(moving.x).toBeLessThanOrEqual(previousX);
      previousX = moving.x;
    }
    expect(arrived).toBe(true);
    expect(moving.x).toBe(10);
    expect(moving.rot).toBeCloseTo(0, 1);
  });

  it("rejects a lane when a faster player will arrive from behind", () => {
    const closePlayer = { ...player, lane: 1, targetLane: 1, z: 8, speed: 220 };
    expect(isLaneSafe(truck, [], 1, closePlayer)).toBe(false);
  });

  it("local safety overrides a recommended but occupied lane", () => {
    const blocker = { ...truck, npcId: 2, lane: 1, targetLane: 1, z: 34, speed: 75 };
    const openPlayer = { ...player, lane: 0, targetLane: 0, z: -80, speed: 100 };
    expect(chooseNpcLane(truck, [blocker], openPlayer, 1)).not.toBe(1);
  });

  it("uses a safe adjacent lane when it offers more room", () => {
    const slowLeader = { ...truck, npcId: 3, lane: 2, targetLane: 2, z: 48, speed: 65 };
    const openPlayer = { ...player, lane: 0, targetLane: 0, z: -100, speed: 80 };
    expect(chooseNpcLane(truck, [slowLeader], openPlayer, 1)).toBe(1);
  });
});
