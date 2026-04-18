import { Controller, Get, Param, UseGuards, Request } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ScoresService } from './scores.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Scores')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('scores')
export class ScoresController {
  constructor(private readonly scoresService: ScoresService) {}

  @Get('ranking')
  getRanking(@Request() req) {
    return this.scoresService.getRanking(req.user.tenant_id);
  }

  @Get('me')
  getMyScore(@Request() req) {
    return this.scoresService.getUserScore(req.user.id, req.user.tenant_id);
  }

  @Get('me/history')
  getMyHistory(@Request() req) {
    return this.scoresService.getHistory(req.user.id, req.user.tenant_id);
  }

  @Get('user/:id')
  getUserScore(@Param('id') id: string, @Request() req) {
    return this.scoresService.getUserScore(id, req.user.tenant_id);
  }
}
