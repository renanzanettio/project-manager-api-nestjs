import {
  BadRequestException,
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Error as MongooseError } from 'mongoose';
import { prepareImage } from '../common/image';
import { searchText } from '../common/search.dto';
import { UsersService } from '../users/users.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { recordEvents } from './record-events';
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

    recordEvents(task, [], undefined, task.createdBy.toString());
    await task.save();
    return this.findOne(task._id.toString());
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
        'firstName lastName username jobPosition photoUrl',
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
      'firstName lastName username jobPosition photoUrl',
    );
  }

  async update(id: string, dto: UpdateTaskDto) {
    const task = await this.taskModel.findById(id).select('+events');
    if (!task) throw new NotFoundException('Tarefa não encontrada');
    const { actorId, ...changes } = dto;
    const actor = actorId ? await this.usersService.findOne(actorId) : null;
    const previous = task.participants.map((person) => person.toString());
    const oldStatus = task.status;
    task.set(changes);
    this.checkDates(task);

    if (dto.participants) {
      await this.usersService.checkParticipants(dto.participants);
    }

    if (task.isModified()) {
      recordEvents(task, previous, oldStatus, actor?._id.toString());
    }
    try {
      await task.save();
      return this.findOne(id);
    } catch (error) {
      if (error instanceof MongooseError.VersionError) {
        throw new ConflictException('A tarefa mudou. Consulte novamente.');
      }
      throw error;
    }
  }

  async remove(id: string) {
    const task = await this.taskModel.findByIdAndDelete(id);
    if (!task) throw new NotFoundException('Tarefa não encontrada');
  }

  async setCover(id: string, file: Express.Multer.File) {
    const bytes = await prepareImage(file, 1600);
    const url = '/tasks/' + id + '/cover';
    const result = await this.taskModel.updateOne(
      { _id: id },
      {
        $set: { cover: bytes, coverUrl: url, coverName: file.originalname },
      },
    );
    if (!result.matchedCount)
      throw new NotFoundException('Registro não encontrado');
    return { coverUrl: url };
  }

  async getCover(id: string) {
    const doc = await this.taskModel.findById(id).select('+cover');
    if (!doc?.cover) throw new NotFoundException('Imagem não encontrada');
    return doc.cover;
  }

  async removeCover(id: string) {
    const result = await this.taskModel.updateOne(
      { _id: id },
      {
        $unset: { cover: 1, coverUrl: 1, coverName: 1 },
      },
    );
    if (!result.matchedCount)
      throw new NotFoundException('Registro não encontrado');
  }
}
