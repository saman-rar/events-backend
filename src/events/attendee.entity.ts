import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Event } from './event.entity';
import { Expose } from 'class-transformer';
import { User } from './../auth/user.entity';
import { PaginateResult } from './../pagination/paginator';

export enum AttendeeAsnwerEnum {
  Accepted = 1,
  Maybe,
  Rejected,
}

@Entity()
export class Attendee {
  @PrimaryGeneratedColumn()
  @Expose()
  id: number;

  @ManyToOne(() => Event, (event) => event.attendees)
  event: Event;

  @Column()
  eventId: number;

  @Column('enum', {
    enum: AttendeeAsnwerEnum,
    default: AttendeeAsnwerEnum.Accepted,
  })
  @Expose()
  answer: AttendeeAsnwerEnum;

  @ManyToOne(() => User, (user) => user.attendee)
  @Expose()
  user: User;

  @Column()
  userId: number;
}

export type PaginatedEvents = PaginateResult<Event>;
