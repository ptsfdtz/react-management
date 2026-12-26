import home from './mockServeData/home.js';
import { createUserStore } from './mockServeData/user.js';
import { createProductStore } from './mockServeData/product.js';
import { pageOf } from './mockServeData/records.js';

// The static Pages demo doesn't send its synthetic data over the network.
const activity = [];
let nextActivity = 1;
const log = (scope) => (action, record) => {
  activity.unshift({
    id: String(nextActivity++), scope, action,
    name: record.name, code: record.sku ?? record.id,
    at: Date.now(),
  });
  if (activity.length > 200) activity.pop();
};

const users = createUserStore(log('用户'));
const products = createProductStore(log('商品'));
export const getData = async () => ({ data: home.getStatisticalData() });
export const getUser = async (params) => ({ data: users.getUserList(params) });
export const addUser = async (record) => ({ data: users.createUser(record) });
export const editUser = async (record) => ({ data: users.updateUser(record) });
export const delUser = async (record) => ({ data: users.deleteUser(record) });
export const getProducts = async (params) => ({ data: products.getProductList(params) });
export const addProduct = async (record) => ({ data: products.createProduct(record) });
export const editProduct = async (record) => ({ data: products.updateProduct(record) });
export const delProduct = async (record) => ({ data: products.deleteProduct(record) });

export async function getActivity(query = {}) {
  const keyword = query.name?.trim().toLowerCase() || '';
  return { data: pageOf(activity.filter((item) =>
    (!query.scope || item.scope === query.scope) &&
    (item.name.toLowerCase().includes(keyword) || item.code.toLowerCase().includes(keyword))
  ), query) };
}
