import { Repository, SelectQueryBuilder } from 'typeorm';
import { EventsService } from './events.service';
import { Event } from './event.entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Test } from '@nestjs/testing';
import * as paginator from './../pagination/paginator';

jest.mock('./../pagination/paginator');

describe('EventsSrevice', () => {
  let service: EventsService;
  let repository: Repository<Event>;
  let selectQb: Partial<SelectQueryBuilder<Event>>;
  let deleteQb: Partial<SelectQueryBuilder<Event>>;
  let mockPaginate: jest.Mock;

  beforeEach(async () => {
    mockPaginate = paginator.paginate as jest.Mock;

    deleteQb = {
      where: jest.fn(),
      execute: jest.fn(),
    };

    selectQb = {
      delete: jest.fn().mockReturnValueOnce(deleteQb),
      where: jest.fn(),
      execute: jest.fn(),
      orderBy: jest.fn(),
      leftJoinAndSelect: jest.fn(),
    };
    const module = await Test.createTestingModule({
      providers: [
        EventsService,
        {
          provide: getRepositoryToken(Event),
          useValue: {
            save: jest.fn(),
            createQueryBuilder: jest.fn().mockReturnValue(selectQb),
            delete: jest.fn(),
            where: jest.fn(),
            execute: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<EventsService>(EventsService);
    repository = module.get<Repository<Event>>(getRepositoryToken(Event));
  });

  describe('deleteEvent', () => {
    it('should delete an event', async () => {
      const createQueryBuilderSpy = jest.spyOn(
        repository,
        'createQueryBuilder',
      );

      const deleteSpy = jest.spyOn(selectQb, 'delete');

      const whereSpy = jest
        .spyOn(deleteQb, 'where')
        .mockReturnValue(deleteQb as SelectQueryBuilder<Event>);

      const executeSpy = jest.spyOn(deleteQb, 'execute');

      expect(service.delete(1)).resolves.toBe(undefined);

      expect(createQueryBuilderSpy).toHaveBeenCalledTimes(1);
      expect(createQueryBuilderSpy).toHaveBeenCalledWith('e');

      expect(deleteSpy).toHaveBeenCalledTimes(1);

      expect(whereSpy).toHaveBeenCalledTimes(1);
      expect(whereSpy).toHaveBeenCalledWith('id = :id', { id: 1 });

      expect(executeSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('getEventsAttendedByUserIdPaginated', () => {
    it('should return a list of paginated events', async () => {
      const orderBySpy = jest
        .spyOn(selectQb, 'orderBy')
        .mockReturnValue(selectQb as SelectQueryBuilder<Event>);

      const leftJoinSpy = jest
        .spyOn(selectQb, 'leftJoinAndSelect')
        .mockReturnValue(selectQb as SelectQueryBuilder<Event>);

      const whereSpy = jest
        .spyOn(selectQb, 'where')
        .mockReturnValue(selectQb as SelectQueryBuilder<Event>);

      mockPaginate.mockResolvedValue({
        first: 1,
        last: 1,
        total: 10,
        limit: 10,
        data: [],
      });

      expect(
        service.getEventsAttendedByUserIdPaginated(500, {
          limit: 1,
          currentPage: 1,
        }),
      ).resolves.toEqual({
        data: [],
        first: 1,
        last: 1,
        limit: 10,
        total: 10,
      });

      expect(orderBySpy).toHaveBeenCalledTimes(1);
      expect(orderBySpy).toHaveBeenCalledWith('e.id', 'DESC');

      expect(leftJoinSpy).toHaveBeenCalledTimes(1);
      expect(leftJoinSpy).toHaveBeenCalledWith('e.attendees', 'a');

      expect(whereSpy).toHaveBeenCalledTimes(1);
      expect(whereSpy).toHaveBeenCalledWith('a.userId = :userId', {
        userId: 500,
      });

      expect(mockPaginate).toHaveBeenCalledTimes(1);
      expect(mockPaginate).toHaveBeenCalledWith(selectQb, {
        currentPage: 1,
        limit: 1,
      });
    });
  });
});
