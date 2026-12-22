import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Task } from '../tasks/task.schema';
import { TaskStatus } from '../tasks/task.enums';
import { UsersService } from '../users/users.service';

const day = 24 * 60 * 60 * 1000;

function minutes(task: Task) {
  return (task.endDate.getTime() - task.startDate.getTime()) / 60000;
}

@Injectable()
export class ReportsService {
  constructor(
    @InjectModel(Task.name) private readonly tasks: Model<Task>,
    private readonly users: UsersService,
  ) {}

  private people() {
    return this.users
      .findAll()
      .select('firstName lastName jobPosition username photoUrl')
      .lean();
  }

  async board() {
    const members = await this.people();
    const tasks = await this.tasks
      .find()
      .select('status startDate endDate events');
    const counts = { 'To Do': 0, 'In Progress': 0, Done: 0 };
    const since = new Date(Date.now() - 30 * day);
    const scores = new Map<string, number>();
    let totalMinutes = 0;

    for (const task of tasks) {
      counts[task.status]++;
      totalMinutes += minutes(task);
      for (const event of task.events) {
        const id = event.actorId;
        if (id && event.at >= since) {
          scores.set(id, (scores.get(id) ?? 0) + 1);
        }
      }
    }

    const mostActive = members
      .map((person) => ({
        ...person,
        actions: scores.get(person._id.toString()) ?? 0,
      }))
      .filter((person) => person.actions > 0)
      .sort((a, b) => b.actions - a.actions)
      .slice(0, 3);

    return {
      members,
      counts,
      totalMinutes: Math.round(totalMinutes),
      mostActive,
      since,
    };
  }

  async profile(id: string) {
    const user = await this.users.findOne(id);
    const userId = user._id.toString();
    const members = await this.people();
    const tasks = await this.tasks
      .find({
        $or: [
          { participants: id },
          { 'events.userIds': userId },
          { 'events.actorId': userId },
        ],
      })
      .select('+events');

    const latest = tasks
      .flatMap((task) =>
        task.events
          .filter((e) => e.userIds.includes(userId) || e.actorId === userId)
          .map((e) => ({
            kind: e.kind,
            at: e.at,
            taskId: task._id,
            title: task.title,
            actor: members.find((m) => m._id.toString() === e.actorId) ?? null,
            userIds: e.userIds,
          })),
      )
      .sort((a, b) => b.at.getTime() - a.at.getTime())
      .slice(0, 10);

    const since = new Date(Date.now() - 7 * day);
    const done = tasks.filter(
      (task) =>
        task.status === TaskStatus.Done &&
        task.completedAt &&
        task.completedAt >= since &&
        task.participants.some((person) => person.toString() === userId),
    );
    const total = done.reduce((sum, task) => sum + minutes(task), 0);
    const averageMinutes = done.length ? Math.round(total / done.length) : 0;

    return {
      latest,
      weekly: { since, completed: done.length, averageMinutes },
    };
  }
}
