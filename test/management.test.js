import test from 'node:test';
import assert from 'node:assert/strict';
import { createProductStore, lowStockThreshold } from '../src/api/mockServeData/product.js';
import { createUserStore } from '../src/api/mockServeData/user.js';
import { getProducts, getActivity, addProduct, editProduct, delProduct, addUser } from '../src/api/index.js';

const sample = { sku: 'DEMO01', name: '样品', category: '配件', stock: 5, price: 1.25, enabled: false };
const person = { name: '演示用户', addr: '示例地址', age: 21, sex: 0, birth: '2005-01-01' };

test('product filters compose and count all matching pages before slicing', () => {
  const store = createProductStore();
  assert.equal(store.createProduct({ ...sample, sku: ' demo01 ', name: ' 样品 ' }).code, 20000);
  const added = store.getProductList({ category: '配件', name: 'emo0', enabled: false });
  assert.equal(added.count, 1);
  assert.equal(added.list[0].sku, 'DEMO01');
  assert.equal(added.list[0].name, '样品');
  assert.equal(store.getProductList({ category: '手机', name: 'emo0' }).count, 0);
  assert.equal(store.getProductList({ enabled: true, name: '样品' }).count, 0);

  const first = store.getProductList({ page: 1, limit: 10 });
  const last = store.getProductList({ page: 2, limit: 10 });
  assert.equal(last.count, 13);
  assert.equal(last.list.length, 3);
  assert.equal(new Set([...first.list, ...last.list].map(({ id }) => id)).size, 13);
  assert.deepEqual(first.summary, added.summary);
});

test('invalid changes never overwrite a product or produce a success event', () => {
  const changes = [];
  const store = createProductStore((action) => changes.push(action));
  const before = store.getProductList();
  const [first, second] = before.list;
  assert.equal(store.createProduct({ ...sample, sku: first.sku.toLowerCase() }).code, -999);
  for (const fields of [
    { sku: second.sku.toLowerCase() }, { sku: ' ' }, { name: ' ' }, { enabled: 1 },
    { price: -5 }, { price: 5.011 }, { price: Infinity }, { stock: 1.5 }, { stock: -1 }, { category: '无' },
  ]) {
    assert.equal(store.updateProduct({ ...first, ...fields }).code, -999);
  }
  assert.equal(store.deleteProduct({ id: 'missing' }).code, -999);
  assert.deepEqual(changes, []);
  assert.deepEqual(store.getProductList(), before);
  first.stock = 999;
  assert.notEqual(store.getProductList().list[0].stock, 999);
});

test('the threshold includes empty stock and restocking preserves listing status', () => {
  const store = createProductStore();
  store.createProduct({ ...sample, stock: lowStockThreshold });
  const alerts = store.getProductList({ lowOnly: true });
  assert.equal(alerts.count, alerts.summary.low);
  assert.equal(alerts.list.filter(({ stock }) => !stock).length, alerts.summary.empty);
  const [product] = alerts.list;
  assert.equal(product.sku, sample.sku);
  assert.equal(store.updateProduct({ ...product, stock: lowStockThreshold + 1 }).code, 20000);
  assert.equal(store.getProductList({ lowOnly: true }).count, alerts.count - 1);
  assert.equal(store.getProductList({ name: sample.sku }).list[0].enabled, false);
  assert.equal(store.deleteProduct(product).code, 20000);
  assert.equal(store.updateProduct(product).code, -999);
  assert.equal(store.deleteProduct(product).code, -999);
  assert.equal(store.getProductList({ name: sample.sku }).count, 0);
});

test('all users are reachable and invalid dates, fields or missing rows cannot mutate them', () => {
  const users = createUserStore();
  const ids = new Set();
  for (let page = 1; page <= 20; page++) {
    for (const user of users.getUserList({ page, limit: 10 }).list) ids.add(user.id);
  }
  assert.equal(ids.size, 200);
  const previous = users.getUserList({ limit: 200 });
  const [row] = previous.list;
  for (const values of [
    { name: ' ' }, { addr: ' ' }, { birth: '2021-02-29' }, { birth: '2999-01-01' },
    { sex: null }, { sex: 'x' }, { age: -1 }, { age: 5.5 },
  ]) {
    assert.equal(users.updateUser({ ...row, ...values }).code, -999);
  }
  assert.equal(users.deleteUser({ id: 'missing' }).code, -999);
  assert.deepEqual(users.getUserList({ limit: 200 }), previous);
  assert.equal(users.createUser(person).code, 20000);
  assert.equal(users.getUserList({ name: person.addr }).list[0].sex, 0);
});

test('activity records successful actions in reverse order, without address or birth details', async () => {
  assert.equal((await getActivity()).data.count, 0);
  await addProduct(sample);
  await addProduct({ ...sample, sku: 'demo01' });
  const [row] = (await getProducts({ name: sample.sku })).data.list;
  await editProduct({ ...row, enabled: true });
  await delProduct(row);
  await delProduct(row);
  await addUser(person);
  const feed = (await getActivity()).data;
  assert.equal(feed.count, 4);
  assert.deepEqual(feed.list.map(({ action }) => action), ['新增', '删除', '编辑', '新增']);
  assert.equal((await getActivity({ name: 'demo01', scope: '商品' })).data.count, 3);
  assert.equal((await getActivity({ name: 'demo01', scope: '用户' })).data.count, 0);
  assert.equal((await getActivity({ scope: '商品', page: 2, limit: 1 })).data.list[0].action, '编辑');
  assert.ok(!('addr' in feed.list[0]) && !('birth' in feed.list[0]));
  for (let i = 0; i < 200; i++) await addUser({ ...person, name: '样例' + i });
  assert.equal((await getActivity()).data.count, 200);
  assert.equal((await getActivity({ scope: '商品' })).data.count, 0);
});
