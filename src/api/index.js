import home from './mockServeData/home.js';
import { createUserStore } from './mockServeData/user.js';

// The static Pages demo doesn't send its synthetic data over the network.
const users = createUserStore();
export const getData = async () => ({ data: home.getStatisticalData() });
export const getUser = async (params) => ({ data: users.getUserList(params) });
export const addUser = async (record) => ({ data: users.createUser(record) });
export const editUser = async (record) => ({ data: users.updateUser(record) });
export const delUser = async (record) => ({ data: users.deleteUser(record) });
