import test from 'node:test';
import assert from 'node:assert/strict';
import { getData, getUser, addUser, editUser, delUser } from '../src/api/index.js';

test('dashboard returns one value for each chart date on repeated loads', async () => {
  for (let i = 0; i < 2; i++) {
    const { data: { data } } = await getData();
    assert.equal(data.orderData.data.length, 7);
    assert.equal(data.orderData.date.length, 7);
    assert.equal(data.tableData.length, 6);
  }
});

test('user demo supports pagination and literal searches', async () => {
  const a = (await getUser({ page: 1, limit: 5 })).data;
  const b = (await getUser({ page: 2, limit: 5 })).data;
  assert.equal(a.count, 200);
  assert.equal(b.list.length, 5);
  assert.ok(b.list.every(row => a.list.every(other => row.id !== other.id)));
  assert.equal((await getUser({ name: '&%=' })).data.count, 0);
});

test('user demo can create, edit, search, and delete within a page session', async () => {
  const record = { name: '测试&用户', addr: '南京', age: 25, birth: '2001-02-03', sex: '1' };
  assert.equal((await addUser(record)).data.code, 20000);
  const [added] = (await getUser({ name: record.name })).data.list;
  assert.equal(added.sex, 1);
  await editUser({ ...added, name: '编辑后的用户' });
  assert.equal((await getUser({ name: record.name })).data.count, 0);
  assert.equal((await getUser({ name: '编辑后的用户' })).data.list[0].id, added.id);
  await delUser({ id: added.id });
  assert.equal((await getUser({ name: '编辑后的用户' })).data.count, 0);
  assert.equal((await editUser(added)).data.code, -999);
});
