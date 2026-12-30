import test from 'node:test';
import assert from 'node:assert/strict';
import { startApp } from './helper.js';

test('Tiêu chí 1: hủy lịch chưa bắt đầu thì được (200, Đã hủy)', async (t) => {
  const app = await startApp(t, '2030-01-15T10:00');
  const { body: created } = await app.book('2030-01-15', '11:00', '12:00');

  const res = await app.cancel(created.id);
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'Đã hủy');

  const [booking] = await app.list();
  assert.equal(booking.status, 'Đã hủy');
});

test('Tiêu chí 2: hủy lịch đã qua bị từ chối (409, vẫn Đã đặt)', async (t) => {
  const app = await startApp(t, '2030-01-15T10:00');
  const { body: created } = await app.book('2030-01-15', '08:00', '09:00');

  const res = await app.cancel(created.id);
  assert.equal(res.status, 409);

  const [booking] = await app.list();
  assert.equal(booking.status, 'Đã đặt');
});

test('Tiêu chí 2: hủy lịch đã bắt đầu và đang diễn ra bị từ chối (409, vẫn Đã đặt)', async (t) => {
  const app = await startApp(t, '2030-01-15T10:00');
  const { body: created } = await app.book('2030-01-15', '09:30', '10:30');

  const res = await app.cancel(created.id);
  assert.equal(res.status, 409);

  const [booking] = await app.list();
  assert.equal(booking.status, 'Đã đặt');
});

test('Tiêu chí 3: hủy lịch bắt đầu đúng lúc này bị từ chối (409, vẫn Đã đặt)', async (t) => {
  const app = await startApp(t, '2030-01-15T10:00');
  const { body: created } = await app.book('2030-01-15', '10:00', '11:00');

  const res = await app.cancel(created.id);
  assert.equal(res.status, 409);

  const [booking] = await app.list();
  assert.equal(booking.status, 'Đã đặt');
});
