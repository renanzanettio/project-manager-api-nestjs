import {
  Body,
  Controller,
  Header,
  Put,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
  Delete,
  HttpCode,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ImageUpload } from '../common/image';
import { IdParamDto } from '../common/id-param.dto';
import { SearchDto } from '../common/search.dto';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TasksService } from './tasks.service';

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  create(@Body() dto: CreateTaskDto) {
    return this.tasksService.create(dto);
  }

  @Get()
  findAll(@Query() query: SearchDto) {
    return this.tasksService.findAll(query.q);
  }

  @Get(':id')
  findOne(@Param() params: IdParamDto) {
    return this.tasksService.findDetails(params.id);
  }

  @Patch(':id')
  update(@Param() params: IdParamDto, @Body() dto: UpdateTaskDto) {
    return this.tasksService.update(params.id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param() params: IdParamDto) {
    return this.tasksService.remove(params.id);
  }

  @Put(':id/cover')
  @UseInterceptors(ImageUpload)
  setCover(
    @Param() params: IdParamDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.tasksService.setCover(params.id, file);
  }

  @Get(':id/cover')
  @Header('Cache-Control', 'no-store')
  async getCover(@Param() params: IdParamDto) {
    const bytes = await this.tasksService.getCover(params.id);
    return new StreamableFile(bytes, { type: 'image/webp' });
  }

  @Delete(':id/cover')
  @HttpCode(204)
  removeCover(@Param() params: IdParamDto) {
    return this.tasksService.removeCover(params.id);
  }
}
