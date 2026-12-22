import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { User } from '../users/user.schema';
import { TaskEvent, TaskEventSchema } from './task-event.schema';
import { Priority, TaskStatus } from './task.enums';

@Schema({ timestamps: true, optimisticConcurrency: true })
export class Task {
  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ required: true, trim: true })
  description: string;

  @Prop({ required: true, enum: Object.values(TaskStatus) })
  status: TaskStatus;

  @Prop({ required: true, enum: Object.values(Priority) })
  priority: Priority;

  @Prop({ default: 0, min: 0, max: 100 })
  progress: number;

  @Prop({ type: Types.ObjectId, ref: User.name, required: true })
  createdBy: Types.ObjectId;

  @Prop({ type: [{ type: Types.ObjectId, ref: User.name }] })
  participants: Types.ObjectId[];

  @Prop({ required: true })
  startDate: Date;

  @Prop({ required: true })
  endDate: Date;
  @Prop({ type: Buffer, select: false })
  cover?: Buffer;

  @Prop()
  coverUrl?: string;

  @Prop()
  coverName?: string;

  @Prop({ type: [TaskEventSchema], select: false, default: [] })
  events: TaskEvent[];

  @Prop()
  completedAt?: Date;
}

export const TaskSchema = SchemaFactory.createForClass(Task);
