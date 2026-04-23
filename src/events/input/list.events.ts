import { IsEnum, IsNumber, IsOptional } from 'class-validator';

export enum WhenEventFilter {
  All = '1',
  Today = '2',
  Tommorow = '3',
  ThisWeek = '4',
  nextWeek = '5',
}

export class ListEvents {
  @IsOptional()
  @IsEnum(WhenEventFilter)
  when?: WhenEventFilter = WhenEventFilter.All;

  @IsOptional()
  page?: number = 1;
}
