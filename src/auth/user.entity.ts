import { IsEmail, IsString } from 'class-validator';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Profile } from './profile.entity';
import { Event } from './../events/event.entity';
import { Expose } from 'class-transformer';
import { Attendee } from './../events/attendee.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  @Expose()
  id: number;

  @IsString()
  @Column({ unique: true })
  @Expose()
  username: string;

  @IsString()
  @Column()
  password: string;

  @IsEmail()
  @Column({ unique: true })
  @Expose()
  email: string;

  @IsString()
  @Column()
  @Expose()
  firstName: string;

  @IsString()
  @Column()
  @Expose()
  lastName: string;

  @OneToOne(() => Profile)
  @JoinColumn()
  @Expose()
  profile: Profile;

  @ManyToOne(() => Event, (event) => event.organizer)
  @Expose()
  organized: Event[];

  @OneToMany(() => Attendee, (attendee) => attendee.user)
  attendee: Attendee[];
}
