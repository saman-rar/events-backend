import { IsEnum } from 'class-validator';
import { AttendeeAsnwerEnum } from '../attendee.entity';

export class CreateAttendeeDto {
  @IsEnum(AttendeeAsnwerEnum)
  answer: AttendeeAsnwerEnum;
}
