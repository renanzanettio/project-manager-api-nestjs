import {
  Body,
  Controller,
  Delete,
  HttpCode,
  Header,
  Put,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ImageUpload } from '../common/image';
import { IdParamDto } from '../common/id-param.dto';
import { SearchDto } from '../common/search.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @Get()
  findAll(@Query() query: SearchDto) {
    return this.usersService.findAll(query.q);
  }

  @Get(':id')
  findOne(@Param() params: IdParamDto) {
    return this.usersService.findOne(params.id);
  }

  @Patch(':id')
  update(@Param() params: IdParamDto, @Body() dto: UpdateUserDto) {
    return this.usersService.update(params.id, dto);
  }

  @Put(':id/photo')
  @UseInterceptors(ImageUpload)
  setPhoto(
    @Param() params: IdParamDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.usersService.setPhoto(params.id, file);
  }

  @Get(':id/photo')
  @Header('Cache-Control', 'no-store')
  async getPhoto(@Param() params: IdParamDto) {
    const bytes = await this.usersService.getPhoto(params.id);
    return new StreamableFile(bytes, { type: 'image/webp' });
  }

  @Delete(':id/photo')
  @HttpCode(204)
  removePhoto(@Param() params: IdParamDto) {
    return this.usersService.removePhoto(params.id);
  }
}
