import { IsDateString, IsString, Length } from 'class-validator';

export class CreateEventDto {
  @IsString()
  @Length(5, 255)
  name: string;

  @IsString()
  @Length(5, 255)
  description: string;

  @IsDateString()
  @IsDateString()
  when: string;

  @IsString()
  @Length(5, 255)
  address: string;
}
