import { Controller, Get, Param } from '@nestjs/common';
import { IdParamDto } from '../common/id-param.dto';
import { ReportsService } from './reports.service';

@Controller('reports')
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Get('board')
  board() {
    return this.reports.board();
  }

  @Get('users/:id')
  profile(@Param() params: IdParamDto) {
    return this.reports.profile(params.id);
  }
}
