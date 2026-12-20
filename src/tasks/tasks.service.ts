import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { searchText } from '../common/search.dto';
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

  findAll(q?: string) {
    const text = searchText(q ?? '');
    const filter = q?.trim()
      ? { $or: [{ title: text }, { description: text }] }
      : {};
    return this.taskModel
      .find(filter)
      .populate(
        'createdBy participants',
        'firstName lastName username jobPosition',
      );
  }

  async findOne(id: string) {
    const task = await this.taskModel.findById(id);

    if (!task) {
      throw new NotFoundException('Tarefa não encontrada');
    }

    return task;
  }

  async findDetails(id: string) {
    const task = await this.findOne(id);
    return task.populate(
      'createdBy participants',
      'firstName lastName username jobPosition',
    );
  }
}