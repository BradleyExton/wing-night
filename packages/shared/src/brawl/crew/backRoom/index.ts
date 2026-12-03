import type {
  BrawlCrewBackRoom,
  BrawlCrewBackRoomFrame,
  BrawlCrewBackRoomTally,
  BrawlCrewBlock,
  BrawlCrewEvent,
  BrawlCrewFrame,
  BrawlCrewHen,
  BrawlCrewInput,
  BrawlCrewSleeper,
  BrawlCrewStaff
} from "../types.js";
import { BRAWL_CREW_BACK_ROOM, BRAWL_CREW_WORLD } from "../world/index.js";

/**
 * The back room (docs/minigames/brawl-crew-spec.md §5): the finale at Crossover's. The street's
 * own step runs the fight as it always does; what is here is the one body the block is about —
 * lifted, carried, dropped, dragged back by the staff — and the wallet that is the block's clock.
 * `../simulate` calls in at the five places the rules touch the street: a press of PECK, the
 * camera, a beak, the end of a tick, and the block's ending.
 *
 * Every function here is a no-op on a frame with no back room, so a block of street never pays
 * for it. Still pure and still free of transcendentals: the staff run in straight lines.
 */

const WORLD = BRAWL_CREW_WORLD;
const ROOM = BRAWL_CREW_BACK_ROOM;

const clamp = (value: number, min: number, max: number): number => Math.max(min, Math.min(max, value));

const toward = (from: number, to: number, step: number): number => from + clamp(to - from, -step, step);

const isUp = (staff: BrawlCrewStaff): boolean => staff.koTick === null;

/** The frame's back room as a block starts: him on the couch, nobody out for him, the wallet full. */
export const createBrawlCrewBackRoomStart = (block: BrawlCrewBlock): BrawlCrewBackRoomFrame | null => {
  if (block.backRoom === null) {
    return null;
  }

  return {
    sleeper: {
      x: block.backRoom.couchX,
      z: block.backRoom.couchZ,
      carrier: null,
      liftSinceTick: null,
      lifter: null,
      movedTick: null,
      isDragged: false
    },
    staff: [],
    staffSent: 0,
    nextStaffTick: 0,
    billsLeft: block.backRoom.bills,
    draggedBack: 0,
    tallies: Array.from({ length: block.crew }, () => ({ lifts: 0, drops: 0, carried: 0, staff: 0 }))
  };
};

/**
 * Where the dancers are while they are still on the couch with him: one either side of him, on his
 * line. The sim gets them up from here and a screen draws them here, so the two agree.
 */
export const resolveBrawlCrewDancerSpots = (room: BrawlCrewBackRoom): { x: number; z: number; facing: -1 | 1 }[] => {
  return Array.from({ length: ROOM.dancers }, (_unused, index) => {
    const side = index % 2 === 0 ? -1 : 1;

    return { x: room.couchX + side * ROOM.dancerSpread * (1 + Math.floor(index / 2)), z: room.couchZ, facing: side === -1 ? 1 : -1 };
  });
};

/** How many of the dancers are still on the couch: every one that has not got up for him yet. */
export const resolveBrawlCrewDancersWaiting = (room: BrawlCrewBackRoomFrame): number => {
  return Math.max(0, ROOM.dancers - room.staffSent);
};

/**
 * How much of the NEXT bill to go is still left at a tick, one down to nought: the note on the
 * wall burns down by it, so there is always something moving between charges. The first burns
 * through the whole of the long first song; the wallet at the bell has nothing left to burn.
 */
export const resolveBrawlCrewBillShare = (room: BrawlCrewBackRoom, clockTicks: number, tick: number): number => {
  const firstCharge = clockTicks - (room.bills - 1) * ROOM.songTicks;

  if (tick >= clockTicks) {
    return 0;
  }

  if (tick < firstCharge) {
    return firstCharge <= 0 ? 1 : 1 - Math.max(0, tick) / firstCharge;
  }

  return 1 - ((tick - firstCharge) % ROOM.songTicks) / ROOM.songTicks;
};

/**
 * The bills still in his wallet at a tick. The first song is the long one — nothing is charged
 * until every later song fits before the bell — then a bill goes at the end of each, and the last
 * at the bell itself. So a clean extraction keeps the whole wallet, and an empty wallet IS the bell.
 */
export const resolveBrawlCrewBills = (room: BrawlCrewBackRoom, clockTicks: number, tick: number): number => {
  const firstCharge = clockTicks - (room.bills - 1) * ROOM.songTicks;

  if (tick < firstCharge) {
    return room.bills;
  }

  return Math.max(0, room.bills - 1 - Math.floor((tick - firstCharge) / ROOM.songTicks));
};

/**
 * How far right the camera's left edge may go while he is where he is: nobody leaves without him,
 * so the window never gets further than `cameraLead` short of him. Null on the street.
 */
export const resolveBrawlCrewCameraCap = (frame: BrawlCrewFrame): number | null => {
  return frame.backRoom === null ? null : frame.backRoom.sleeper.x - ROOM.cameraLead;
};

/** Whether this hen has him on her back: she walks at `carryShare` of her speed. */
export const isBrawlCrewCarrier = (frame: BrawlCrewFrame, slot: number): boolean => {
  return frame.backRoom !== null && frame.backRoom.sleeper.carrier === slot;
};

const withTally = (
  tallies: readonly BrawlCrewBackRoomTally[],
  slot: number,
  change: Partial<BrawlCrewBackRoomTally>
): BrawlCrewBackRoomTally[] => {
  return tallies.map((tally, index) =>
    index === slot
      ? {
          lifts: tally.lifts + (change.lifts ?? 0),
          drops: tally.drops + (change.drops ?? 0),
          carried: tally.carried + (change.carried ?? 0),
          staff: tally.staff + (change.staff ?? 0)
        }
      : tally
  );
};

/** He comes off her back and lies where he is. Counted against her, whatever the reason. */
const putDown = (room: BrawlCrewBackRoomFrame): BrawlCrewBackRoomFrame => {
  const slot = room.sleeper.carrier;

  if (slot === null) {
    return room;
  }

  return { ...room, sleeper: { ...room.sleeper, carrier: null }, tallies: withTally(room.tallies, slot, { drops: 1 }) };
};

const withRoom = (frame: BrawlCrewFrame, room: BrawlCrewBackRoomFrame, events: readonly BrawlCrewEvent[]): BrawlCrewFrame => {
  return { ...frame, backRoom: room, events: events.length === 0 ? frame.events : [...frame.events, ...events] };
};

/**
 * A press of PECK from the hen carrying him puts him down — and then pecks, as the press always
 * does. The right thumb still means only "peck"; with him on her back it has a second consequence.
 * `tick` is the tick the step is producing, which is when the room sees him land.
 */
export const putDownBrawlCrewSleeperOnPress = (
  frame: BrawlCrewFrame,
  inputs: readonly BrawlCrewInput[],
  tick: number
): BrawlCrewFrame => {
  const room = frame.backRoom;

  if (room === null || room.sleeper.carrier === null) {
    return frame;
  }

  const slot = room.sleeper.carrier;
  const isPressed = inputs.some((input) => input.tick === frame.tick && input.hen === slot && input.kind === "peck" && input.held);

  return isPressed ? withRoom(frame, putDown(room), [{ tick, kind: "putDown", hen: slot }]) : frame;
};

/** The staff a beak could be for: each standing one, as the line it stands on and the box it fills. */
export const resolveBrawlCrewStaffBoxes = (frame: BrawlCrewFrame): { x: number; z: number; halfWidth: number }[] => {
  if (frame.backRoom === null) {
    return [];
  }

  return frame.backRoom.staff.filter(isUp).map((staff) => ({ x: staff.x, z: staff.z, halfWidth: ROOM.staffHalfWidth }));
};

/**
 * A live beak and the staff. The nearest of them standing in the peck's box (`left`..`right` along
 * the street, `peckDepthBand` either side of her line) takes the peck if it is nearer than the
 * goon the beak would otherwise find (`goonDistance`, or null for none). One on its way goes down
 * to it. One that has hold of him shrugs its first peck off and goes down to the next. Returns
 * null when the peck is not theirs.
 */
export const resolveBrawlCrewStaffPeck = (
  frame: BrawlCrewFrame,
  hen: BrawlCrewHen,
  left: number,
  right: number,
  goonDistance: number | null,
  tick: number
): BrawlCrewFrame | null => {
  const room = frame.backRoom;

  if (room === null) {
    return null;
  }

  let struck: BrawlCrewStaff | null = null;

  for (const staff of room.staff) {
    if (!isUp(staff) || staff.x - ROOM.staffHalfWidth >= right || staff.x + ROOM.staffHalfWidth <= left) {
      continue;
    }

    if (Math.abs(staff.z - hen.z) > WORLD.peckDepthBand) {
      continue;
    }

    if (struck === null || Math.abs(staff.x - hen.x) < Math.abs(struck.x - hen.x)) {
      struck = staff;
    }
  }

  if (struck === null || (goonDistance !== null && goonDistance <= Math.abs(struck.x - hen.x))) {
    return null;
  }

  const id = struck.id;
  const isShrugged = struck.hasHim && struck.grip > 0;
  const staff = room.staff.map((one): BrawlCrewStaff => {
    if (one.id !== id) {
      return one;
    }

    return isShrugged ? { ...one, grip: one.grip - 1 } : { ...one, koTick: tick, hasHim: false, grabSinceTick: null };
  });

  return withRoom(
    { ...frame, hens: frame.hens.map((other) => (other.slot === hen.slot ? { ...hen, peckLanded: true } : other)) },
    { ...room, staff, tallies: isShrugged ? room.tallies : withTally(room.tallies, hen.slot, { staff: 1 }) },
    [{ tick, kind: isShrugged ? "shrug" : "shoo", hen: hen.slot, staff: id }]
  );
};

/** Standing over him: up, stick centred, beak shut and thumb off it, not reeling, and close. The revive's rule. */
const canLift = (hen: BrawlCrewHen, sleeper: BrawlCrewSleeper, tick: number): boolean => {
  return (
    hen.state === "up" &&
    hen.walk === 0 &&
    !hen.peckHeld &&
    tick >= hen.peckUntilTick &&
    tick >= hen.hurtUntilTick &&
    Math.abs(hen.x - sleeper.x) <= WORLD.reviveReach &&
    Math.abs(hen.z - sleeper.z) <= WORLD.peckDepthBand
  );
};

type Carried = { room: BrawlCrewBackRoomFrame; events: BrawlCrewEvent[] };

/**
 * On a hen's back he goes where she went this tick. A hit on her, or her going down or sitting
 * out, leaves him where he was.
 */
const carry = (room: BrawlCrewBackRoomFrame, frame: BrawlCrewFrame, tick: number): Carried => {
  const slot = room.sleeper.carrier;

  if (slot === null) {
    return { room, events: [] };
  }

  const hen = frame.hens[slot];
  const isHit = frame.events.some((event) => event.tick === tick && event.kind === "hit" && event.hen === slot);

  if (hen === undefined || hen.state !== "up" || isHit) {
    return { room: putDown(room), events: [{ tick, kind: "putDown", hen: slot }] };
  }

  return {
    room: {
      ...room,
      sleeper: { ...room.sleeper, x: hen.x, z: hen.z },
      tallies: withTally(room.tallies, slot, { carried: Math.max(0, hen.x - room.sleeper.x) })
    },
    events: []
  };
};

/**
 * Lifting him is the revive: an up hen standing still over him for `reviveTicks` has him on her
 * back. The count is his, not hers — two hens do not halve it, and it starts over the tick nobody
 * is standing over him.
 */
const lift = (room: BrawlCrewBackRoomFrame, frame: BrawlCrewFrame, tick: number): Carried => {
  const { sleeper } = room;

  if (sleeper.carrier !== null) {
    return { room, events: [] };
  }

  const lifter = frame.hens.find((hen) => canLift(hen, sleeper, tick));

  if (lifter === undefined) {
    return { room: sleeper.liftSinceTick === null ? room : { ...room, sleeper: { ...sleeper, liftSinceTick: null, lifter: null } }, events: [] };
  }

  const since = sleeper.liftSinceTick ?? tick;

  if (tick - since < WORLD.reviveTicks) {
    return { room: { ...room, sleeper: { ...sleeper, liftSinceTick: since, lifter: lifter.slot } }, events: [] };
  }

  return {
    room: {
      ...room,
      sleeper: {
        ...sleeper,
        x: lifter.x,
        z: lifter.z,
        carrier: lifter.slot,
        liftSinceTick: null,
        lifter: null,
        movedTick: sleeper.movedTick ?? tick,
        isDragged: false
      },
      tallies: withTally(room.tallies, lifter.slot, { lifts: 1 })
    },
    events: [{ tick, kind: "lift", hen: lifter.slot }]
  };
};

/**
 * The dancers and the staff. Once the crew has moved him the two dancers who were on the couch
 * with him get up off it for him, both at once; after them the staff come out of the back room,
 * one after another on the block's own clock, in from behind at the window's left edge. All of
 * them are faster than any hen. While he is on a hen's back they run her down and tug: a beat of that with nobody pecking
 * it and he is on the floor. While he is on the floor they take hold from an arm's length behind
 * him and drag him back the way he came — never past the window the camera holds, so nothing they
 * do undoes a room.
 */
const stepStaff = (room: BrawlCrewBackRoomFrame, frame: BrawlCrewFrame, furniture: BrawlCrewBackRoom, tick: number): Carried => {
  const events: BrawlCrewEvent[] = [];
  let { sleeper, staffSent, nextStaffTick, draggedBack, tallies } = room;
  let staff = room.staff.filter((one) => one.koTick === null || tick - one.koTick < ROOM.staffFallTicks);

  if (sleeper.movedTick === null) {
    return { room: staff.length === room.staff.length ? room : { ...room, staff }, events };
  }

  if (sleeper.movedTick === tick) {
    nextStaffTick = tick + ROOM.staffFirstTicks;
  } else if (tick >= nextStaffTick && staffSent < ROOM.dancers) {
    // The dancers get up off the couch together, whatever the room allows out at once: they
    // were both on him, and neither is going to sit and watch.
    staff = [
      ...staff,
      ...resolveBrawlCrewDancerSpots(furniture)
        .slice(staffSent)
        .map((spot, index): BrawlCrewStaff => ({
          id: staffSent + index,
          kind: "dancer",
          x: spot.x,
          z: spot.z,
          facing: spot.facing,
          hasHim: false,
          grip: ROOM.staffGrip,
          grabSinceTick: null,
          koTick: null
        }))
    ];
    staffSent = ROOM.dancers;
    nextStaffTick = tick + furniture.staffEveryTicks;
  } else if (tick >= nextStaffTick && staff.filter(isUp).length < furniture.staffOut) {
    staff = [
      ...staff,
      {
        id: staffSent,
        kind: "staff",
        x: frame.cameraX - ROOM.staffHalfWidth - 2,
        z: sleeper.z,
        facing: 1,
        hasHim: false,
        grip: ROOM.staffGrip,
        grabSinceTick: null,
        koTick: null
      }
    ];
    staffSent += 1;
    nextStaffTick = tick + furniture.staffEveryTicks;
  }

  const carrier = sleeper.carrier === null ? undefined : frame.hens[sleeper.carrier];
  // Held in an object so the closure below can set it and the code after can read it.
  const tug: { staff: number | null } = { staff: null };

  staff = staff.map((one): BrawlCrewStaff => {
    if (!isUp(one)) {
      return one;
    }

    if (carrier !== undefined) {
      const x = toward(one.x, carrier.x - ROOM.staffGrabReach, ROOM.staffSpeed);
      const z = toward(one.z, carrier.z, ROOM.staffDepthSpeed);
      const isOnHer = Math.abs(carrier.x - x) <= ROOM.staffGrabReach + 1 && Math.abs(carrier.z - z) <= 2;
      const grabSinceTick = isOnHer ? (one.grabSinceTick ?? tick) : null;

      if (tug.staff === null && grabSinceTick !== null && tick - grabSinceTick >= ROOM.staffGrabTicks) {
        tug.staff = one.id;
      }

      return { ...one, x, z, facing: x <= carrier.x ? 1 : -1, hasHim: false, grabSinceTick };
    }

    const holdX = sleeper.x - ROOM.staffHalfWidth - ROOM.staffArm;
    const x = toward(one.x, holdX, ROOM.staffSpeed);
    const z = toward(one.z, sleeper.z, ROOM.staffDepthSpeed);
    const hasHim = Math.abs(x - holdX) <= 1 && Math.abs(z - sleeper.z) <= 1;

    if (hasHim && !one.hasHim) {
      events.push({ tick, kind: "grab", staff: one.id });
    }

    return { ...one, x, z, facing: 1, grabSinceTick: null, hasHim };
  });

  if (tug.staff !== null && sleeper.carrier !== null) {
    events.push({ tick, kind: "tug", hen: sleeper.carrier, staff: tug.staff });
    tallies = withTally(tallies, sleeper.carrier, { drops: 1 });
    sleeper = { ...sleeper, carrier: null };
    staff = staff.map((one) => (one.grabSinceTick === null ? one : { ...one, grabSinceTick: null }));
  }

  // Whoever has him pulls. He stops far enough in from the window's edge that the one pulling
  // him is still on the screen to be pecked.
  const holders = sleeper.carrier === null ? staff.filter((one) => isUp(one) && one.hasHim).length : 0;
  const floor = frame.cameraX + WORLD.henMargin + 2 * ROOM.staffHalfWidth + ROOM.staffArm;
  const pull = holders === 0 ? 0 : ROOM.dragSpeed + (holders - 1) * ROOM.dragSpeedPerExtra;
  const draggedX = Math.max(Math.min(sleeper.x, floor), sleeper.x - pull);

  draggedBack += sleeper.x - draggedX;
  sleeper = { ...sleeper, x: draggedX, isDragged: holders > 0 };
  staff = staff.map((one) => (isUp(one) && one.hasHim ? { ...one, x: draggedX - ROOM.staffHalfWidth - ROOM.staffArm } : one));

  // On the floor he stays in the window, like any hen.
  if (sleeper.carrier === null) {
    const x = clamp(sleeper.x, frame.cameraX + WORLD.henMargin, frame.cameraX + WORLD.width - WORLD.henMargin);

    sleeper = x === sleeper.x ? sleeper : { ...sleeper, x };
  }

  return { room: { ...room, sleeper, staff, staffSent, nextStaffTick, draggedBack, tallies }, events };
};

/**
 * The back room's own tick, after the street's hens have walked, pecked and been hit: he rides
 * his carrier or is dropped, somebody standing over him gets him up, the staff come and pull, and
 * a song ending takes a bill.
 */
export const stepBrawlCrewBackRoom = (frame: BrawlCrewFrame, block: BrawlCrewBlock, tick: number): BrawlCrewFrame => {
  const furniture = block.backRoom;

  if (frame.backRoom === null || furniture === null) {
    return frame;
  }

  const carried = carry(frame.backRoom, frame, tick);
  const lifted = lift(carried.room, frame, tick);
  const staffed = stepStaff(lifted.room, frame, furniture, tick);
  const billsLeft = resolveBrawlCrewBills(furniture, block.clockTicks, tick);
  const events = [...carried.events, ...lifted.events, ...staffed.events];

  if (billsLeft < staffed.room.billsLeft) {
    events.push({ tick, kind: "bill" });
  }

  return withRoom(frame, billsLeft === staffed.room.billsLeft ? staffed.room : { ...staffed.room, billsLeft }, events);
};

/** Whether he is out: over the way-out line on a hen's back. A hen over it without him is not. */
export const isBrawlCrewSleeperOut = (frame: BrawlCrewFrame, block: BrawlCrewBlock): boolean => {
  return frame.backRoom !== null && frame.backRoom.sleeper.carrier !== null && frame.backRoom.sleeper.x >= block.exitX;
};

/** What the wallet is worth when he gets out: each bill left, once for every hen in the crew. */
export const resolveBrawlCrewWalletWorth = (frame: BrawlCrewFrame, block: BrawlCrewBlock): number => {
  return frame.backRoom === null ? 0 : frame.backRoom.billsLeft * ROOM.billWorth * block.crew;
};
