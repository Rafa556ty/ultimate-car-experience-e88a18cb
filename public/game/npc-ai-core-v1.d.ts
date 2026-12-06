export interface NpcVehicle {
  npcId: number;
  type: string;
  lane: number;
  targetLane: number;
  z: number;
  speed: number;
  x: number;
  vx: number;
  rot: number;
  yieldState: string;
  hit: boolean;
  lengthM?: number;
}

export interface TrafficPlayer {
  lane: number;
  targetLane: number;
  z: number;
  speed: number;
  hit: boolean;
  type?: string;
}

export interface LaneMotion {
  x: number;
  vx: number;
  rot: number;
  arrived: boolean;
}

export function isLaneSafe(
  vehicle: NpcVehicle,
  traffic: NpcVehicle[],
  targetLane: number,
  player: TrafficPlayer | null,
  laneCount?: number,
): boolean;

export function chooseNpcLane(
  vehicle: NpcVehicle,
  traffic: NpcVehicle[],
  player: TrafficPlayer,
  recommendedLane?: number,
): number | null;

export function advanceCommittedLane(
  vehicle: NpcVehicle,
  targetX: number,
  laneWidth: number,
  pixelsPerMeter: number,
  dt: number,
): LaneMotion;
