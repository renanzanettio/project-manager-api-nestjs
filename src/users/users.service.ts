import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { hash } from 'argon2';
import { HydratedDocument, Model, mongo } from 'mongoose';
import { CreateUserDto } from './dto/create-user.dto';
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

  findAll() {
    return this.userModel.find();
  }
}