import { Event } from './event.entity';

test('Event should be initialized through construstor', () => {
  const event = new Event({
    name: 'Intersting event',
    description: 'That was fun',
  });

  expect(event).toEqual({
    name: 'Intersting event',
    description: 'That was fun',
    address: undefined,
    attendeeAccepted: undefined,
    attendeeCount: undefined,
    attendeeMaybe: undefined,
    attendeeRejected: undefined,
    attendees: undefined,
    id: undefined,
    organizer: undefined,
    organizerId: undefined,
    when: undefined,
  });
});
