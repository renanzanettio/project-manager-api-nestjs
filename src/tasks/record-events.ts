import { TaskStatus } from './task.enums';
import { Task } from './task.schema';

export function recordEvents(
  task: Task,
  previous: string[],
  oldStatus?: TaskStatus,
  actorId?: string,
) {
  const at = new Date();
  const members = task.participants.map((id) => id.toString());
  const userIds = [...new Set([task.createdBy.toString(), ...members])];
  const added = members.filter(
    (id) => !previous.includes(id) && id !== actorId,
  );

  if (!oldStatus) {
    task.events.push({
      kind: 'created',
      actorId,
      userIds: [task.createdBy.toString()],
      at,
    });
  }
  if (added.length) {
    task.events.push({ kind: 'added', actorId, userIds: added, at });
  }

  if (task.status === TaskStatus.Done && oldStatus !== TaskStatus.Done) {
    task.completedAt = at;
    task.events.push({ kind: 'done', actorId, userIds, at });
  } else if (oldStatus && !added.length) {
    task.events.push({ kind: 'updated', actorId, userIds, at });
  }
  if (task.status !== TaskStatus.Done) task.completedAt = undefined;
  task.events = task.events.slice(-100);
}
