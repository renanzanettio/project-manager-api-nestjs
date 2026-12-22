import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { hash } from 'argon2';
import { HydratedDocument, Model, mongo } from 'mongoose';
import { CreateUserDto } from './dto/create-user.dto';
import { prepareImage } from '../common/image';
import { searchText } from '../common/search.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './user.schema';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<User>,
  ) {}

  private async save(user: HydratedDocument<User>) {
    try {
      await user.save();
    } catch (error) {
      if (error instanceof mongo.MongoServerError && error.code === 11000) {
        throw new ConflictException('E-mail ou nome de usuário já cadastrado');
      }
      throw error;
    }
    return this.userModel.findById(user._id);
  }

  async create(dto: CreateUserDto) {
    const { password, ...profile } = dto;
    const user = new this.userModel(profile);
    user.username ??= 'user_' + user._id.toString();
    if (password) {
      user.passwordHash = await hash(password);
    }
    return this.save(user);
  }

  findAll(q?: string) {
    if (!q?.trim()) return this.userModel.find();
    const text = searchText(q);
    return this.userModel.find({
      $or: [
        { firstName: text },
        { lastName: text },
        { username: text },
        { email: text },
        { jobPosition: text },
      ],
    });
  }

  async findOne(id: string) {
    const user = await this.userModel.findById(id);
    if (!user) throw new NotFoundException('Usuário não encontrado');
    return user;
  }

  async update(id: string, dto: UpdateUserDto) {
    const user = await this.findOne(id);
    user.set(dto);
    return this.save(user);
  }

  async checkParticipants(ids: string[]) {
    const count = await this.userModel.countDocuments({ _id: { $in: ids } });
    if (count !== ids.length) {
      throw new BadRequestException('Confira os participantes da tarefa');
    }
  }

  async setPhoto(id: string, file: Express.Multer.File) {
    const bytes = await prepareImage(file, 512);
    const url = '/users/' + id + '/photo';
    const result = await this.userModel.updateOne(
      { _id: id },
      {
        $set: { photo: bytes, photoUrl: url, photoName: file.originalname },
      },
    );
    if (!result.matchedCount)
      throw new NotFoundException('Registro não encontrado');
    return { photoUrl: url };
  }

  async getPhoto(id: string) {
    const doc = await this.userModel.findById(id).select('+photo');
    if (!doc?.photo) throw new NotFoundException('Imagem não encontrada');
    return doc.photo;
  }

  async removePhoto(id: string) {
    const result = await this.userModel.updateOne(
      { _id: id },
      {
        $unset: { photo: 1, photoUrl: 1, photoName: 1 },
      },
    );
    if (!result.matchedCount)
      throw new NotFoundException('Registro não encontrado');
  }
}
