import { Event } from './event.entity';
import { Repository } from 'typeorm';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';
import { ListEvents } from './input/list.events';
import { PaginateResult } from './../pagination/paginator';
import { User } from './../auth/user.entity';
import { ForbiddenException, NotFoundException } from '@nestjs/common';

describe('events controller', () => {
  let eventsRepositroy: Repository<Event>;
  let eventsController: EventsController;
  let eventsService: EventsService;

  beforeAll(() => console.log('This logged once'));

  beforeEach(() => {
    // @ts-expect-error
    eventsService = new EventsService(eventsRepositroy);
    eventsController = new EventsController(eventsService);
  });

  it('should return a list of events', async () => {
    const result: PaginateResult<Event> = {
      first: 1,
      last: 1,
      limit: 10,
      data: [],
    };

    const spy = jest
      .spyOn(eventsService, 'getEventsWithAttendeeCountFilteredPaginated')
      .mockImplementation((): any => result);

    expect(await eventsController.findAll(new ListEvents())).toEqual(result);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("should not delete an event, when it's not found", async () => {
    const deleteSpy = jest.spyOn(eventsService, 'delete');

    const findSpy = jest
      .spyOn(eventsService, 'findOne')
      .mockImplementation((): any => undefined);

    try {
      await eventsController.remove(1, new User());
    } catch (error) {
      expect(error).toBeInstanceOf(NotFoundException);
    }

    expect(deleteSpy).toHaveBeenCalledTimes(0);
    expect(findSpy).toHaveBeenCalledTimes(1);
  });

  it('should throw unauthorized error when the organizerId and user id are not the same', async () => {
    const deleteSpy = jest.spyOn(eventsService, 'delete');

    const findSpy = jest.spyOn(eventsService, 'findOne').mockImplementation(
      (): any =>
        new Event({
          organizerId: 1,
        }),
    );

    const user = new User();
    user.id = 2;

    try {
      await eventsController.remove(1, user);
    } catch (error) {
      expect(error).toBeInstanceOf(ForbiddenException);
    }

    expect(deleteSpy).toHaveBeenCalledTimes(0);
    expect(findSpy).toHaveBeenCalledTimes(1);
  });

  it('should delete the event', async () => {
    const deleteSpy = jest
      .spyOn(eventsService, 'delete')
      .mockImplementation((): any => null);

    const findSpy = jest.spyOn(eventsService, 'findOne').mockImplementation(
      (): any =>
        new Event({
          organizerId: 1,
        }),
    );

    const user = new User();
    user.id = 1;

    await eventsController.remove(1, user);

    expect(deleteSpy).toHaveBeenCalledTimes(1);
    expect(deleteSpy).toHaveBeenCalledWith(1);
    expect(findSpy).toHaveBeenCalledTimes(1);
  });
});
