import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ _id: false })
export class TaskEvent {
  @Prop({ required: true })
  kind: 'created' | 'added' | 'done' | 'updated';

  @Prop()
  actorId?: string;

  @Prop({ type: [String], required: true })
  userIds: string[];

  @Prop({ required: true })
  at: Date;
}

export const TaskEventSchema = SchemaFactory.createForClass(TaskEvent);
