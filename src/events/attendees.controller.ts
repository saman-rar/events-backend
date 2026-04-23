import {
  ClassSerializerInterceptor,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  SerializeOptions,
  UseInterceptors,
} from '@nestjs/common';
import { AttendeeService } from './attendees.service';
import { Attendee } from './attendee.entity';

@Controller('events/:eventId/attendees')
@SerializeOptions({ strategy: 'excludeAll' })
export class AttendeesController {
  constructor(private readonly service: AttendeeService) {}

  @Get()
  @UseInterceptors(ClassSerializerInterceptor)
  async findAll(
    @Param('eventId', ParseIntPipe) eventId: number,
  ): Promise<Attendee[]> {
    return await this.service.findById(eventId);
  }
}
