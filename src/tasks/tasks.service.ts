import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UsersService } from '../users/users.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { Task } from './task.schema';

@Injectable()
export class TasksService {
  constructor(
    @InjectModel(Task.name) private readonly taskModel: Model<Task>,
    private readonly usersService: UsersService,
  ) {}

  private checkDates(task: Task) {
    if (task.endDate < task.startDate) {
      throw new BadRequestException(
        'O término deve ser igual ou posterior ao início',
      );
    }
  }

  async create(dto: CreateTaskDto) {
    const task = new this.taskModel(dto);
    this.checkDates(task);

    await this.usersService.findOne(dto.createdBy);
    await this.usersService.checkParticipants(dto.participants);

    return task.save();
  }
}