import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { TrackingService } from './tracking.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { WebhookDto } from './dto/webhook.dto';

@UseGuards(JwtAuthGuard)
@Controller('tracking')
export class TrackingController {
  constructor(private readonly trackingService: TrackingService) {}

  @Get(':number')
  async track(@Param('number') number: string) {
    return this.trackingService.trackNumber(number);
  }

  @Get('containers/active')
  async active() {
    return this.trackingService.activeContainers();
  }

  @Post('webhook')
  async webhook(@Body() dto: WebhookDto) {
    return this.trackingService.webhook(dto);
  }
}
