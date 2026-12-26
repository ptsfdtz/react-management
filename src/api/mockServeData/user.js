import dayjs from 'dayjs';
import { createRecords } from './records.js';
const surnames = ['王', '李', '张', '刘', '陈', '杨', '赵', '周', '吴', '徐'];
const givenNames = ['晨', '明', '宁', '雨', '安', '洋', '杉', '琳', '卓', '宁远', '宇', '亦然', '泽', '晴', '浩', '文', '乐', '凯', '瑶', '青'];
const addresses = ['南京市鼓楼区', '南京市浦口区', '苏州市姑苏区', '无锡市梁溪区', '扬州市广陵区'];

function fields({ name, addr, age, birth, sex }) {
  return {
    name: typeof name === 'string' ? name.trim() : '',
    addr: typeof addr === 'string' ? addr.trim() : '',
    age, birth,
    sex: sex === '0' || sex === '1' ? Number(sex) : sex,
  };
}

function validate({ name, addr, age, birth, sex }) {
  if (!name || name.length > 40) return '请填写有效的姓名';
  if (!addr || addr.length > 160) return '请填写有效的地址';
  if (!Number.isInteger(age) || age < 0 || age > 150) return '年龄须为 0 到 150 的整数';
  if (sex !== 0 && sex !== 1) return '请选择性别';
  if (typeof birth !== 'string' || dayjs(birth).format('YYYY-MM-DD') !== birth ||
      dayjs(birth).isAfter(dayjs(), 'day')) return '请填写有效的出生日期';
}

export function createUserStore(recordChange) {
  const seed = Array.from({ length: 200 }, (_, i) => {
    const birth = `${1966 + (i % 43)}-${String(i % 12 + 1).padStart(2, '0')}-15`;
    return {
      name: surnames[i % surnames.length] + givenNames[Math.floor(i / surnames.length)],
      addr: addresses[i % addresses.length],
      age: dayjs().diff(dayjs(birth), 'year'),
      birth,
      sex: i % 2,
    };
  });
  const records = createRecords(seed, fields, validate, recordChange);
  return {
    getUserList(query = {}) {
      const name = query.name?.trim().toLowerCase() || '';
      return records.list(query, (item) =>
        item.name.toLowerCase().includes(name) || item.addr.toLowerCase().includes(name));
    },
    createUser: records.create,
    updateUser: records.update,
    deleteUser: records.remove,
  };
}
