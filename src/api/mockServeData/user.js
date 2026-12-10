// Local demo records only. IDs are unique within one page session.
const surnames = ['王', '李', '张', '刘', '陈', '杨', '赵', '周', '吴', '徐'];
const givenNames = ['晨', '明', '宁', '雨', '安', '洋', '杉', '琳', '卓', '宁远', '宇', '亦然', '泽', '晴', '浩', '文', '乐', '凯', '瑶', '青'];
const addresses = ['南京市鼓楼区', '南京市浦口区', '苏州市姑苏区', '无锡市梁溪区', '扬州市广陵区'];

export function createUserStore() {
  let nextId = 1;
  let users = Array.from({ length: 200 }, (_, i) => ({
    id: String(nextId++),
    name: surnames[i % surnames.length] + givenNames[Math.floor(i / surnames.length)],
    addr: addresses[i % addresses.length],
    age: 18 + (i % 43),
    birth: `${1966 + (i % 43)}-${String(i % 12 + 1).padStart(2, '0')}-15`,
    sex: i % 2,
  }));

  const result = (message) => ({ code: 20000, data: { message } });
  const fields = ({ name, addr, age, birth, sex }) => ({ name, addr, age, birth, sex: Number(sex) });

  return {
    getUserList({ name = '', page = 1, limit = 20 } = {}) {
      const matches = users.filter((item) => !name || item.name.includes(name) || item.addr.includes(name));
      return {
        code: 20000,
        count: matches.length,
        list: matches.slice((page - 1) * limit, page * limit).map((item) => ({ ...item })),
      };
    },
    createUser(record) {
      users.unshift({ id: String(nextId++), ...fields(record) });
      return result('添加成功');
    },
    updateUser(record) {
      const item = users.find((user) => user.id === record.id);
      if (!item) return { code: -999, message: '用户不存在' };
      Object.assign(item, fields(record));
      return result('编辑成功');
    },
    deleteUser({ id }) {
      if (!id) return { code: -999, message: '参数不正确' };
      users = users.filter((user) => user.id !== id);
      return result('删除成功');
    },
  };
}
