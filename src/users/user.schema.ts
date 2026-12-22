import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, trim: true })
  firstName: string;

  @Prop({ required: true, trim: true })
  lastName: string;

  @Prop({ required: true, trim: true })
  jobPosition: string;

  @Prop({ required: true, lowercase: true, trim: true, unique: true })
  email: string;

  @Prop({ required: true, lowercase: true, unique: true })
  username: string;

  @Prop({ select: false })
  passwordHash?: string;

  @Prop()
  twitter?: string;
  @Prop()
  instagram?: string;
  @Prop()
  linkedin?: string;

  @Prop({ default: false })
  notifyNewTasks: boolean;
  @Prop({ default: false })
  notifyNewMembers: boolean;
  @Prop({ default: false })
  notifyWeeklyReports: boolean;
  @Prop({ type: Buffer, select: false })
  photo?: Buffer;

  @Prop()
  photoUrl?: string;

  @Prop()
  photoName?: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
