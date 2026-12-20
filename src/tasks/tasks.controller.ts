import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { IdParamDto } from '../common/id-param.dto';
import { SearchDto } from '../common/search.dto';
import { CreateTaskDto } from './dto/create-task.dto';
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
}