import { INestApplication } from '@nestjs/common';
import { readFileSync } from 'fs';
import { join } from 'path';
import { AuthService } from '../src/auth/auth.service';
import { User } from '../src/auth/user.entity';
import { Connection } from 'typeorm';

export const tokenForUserBase = (
  app: INestApplication,
  user: Partial<User> = {
    id: 1,
    username: 'e2e-test',
  },
): string => {
  return app.get(AuthService).getToken(user as User);
};

export const loadFixturesBase = async (
  connection: Connection,
  sqlFileName: string,
): Promise<void> => {
  const sql = readFileSync(join(__dirname, 'fixtures', sqlFileName), 'utf8');

  const queryRunner = connection.driver.createQueryRunner('master');

  for (const c of sql.split(';')) {
    await queryRunner.query(c);
  }
};
