import { BroadcastChannel } from "node:worker_threads";

const changes = new BroadcastChannel("ylp:rooms-changed");
changes.unref();

// Call only after the database transaction commits.
export function notifyRoomsChanged(userIds: string[]) {
  if (userIds.length) changes.postMessage(userIds);
}
