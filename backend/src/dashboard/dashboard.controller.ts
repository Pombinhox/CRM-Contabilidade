import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  getDashboard(@Request() req) {
    if (req.user.cargo === 'admin') {
      return this.dashboardService.getAdminDashboard(req.user.tenant_id);
    }
    return this.dashboardService.getColaboradorDashboard(req.user.id, req.user.tenant_id);
  }

  @Get('admin')
  getAdminDashboard(@Request() req) {
    return this.dashboardService.getAdminDashboard(req.user.tenant_id);
  }

  @Get('me')
  getMyDashboard(@Request() req) {
    return this.dashboardService.getColaboradorDashboard(req.user.id, req.user.tenant_id);
  }
}
