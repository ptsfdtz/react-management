// IDs and changes exist only inside this browser session.
export const failure = (message) => ({ code: -999, message });

export function pageOf(records, { page = 1, limit = 20 } = {}) {
  const size = Number.isInteger(limit) && limit > 0 ? limit : 20;
  const current = Number.isInteger(page) && page > 0 ? page : 1;
  const offset = (current - 1) * size;
  return {
    code: 20000,
    count: records.length,
    list: records.slice(offset, offset + size).map((item) => ({ ...item })),
  };
}

export function createRecords(seed, fields, validate, recordChange = () => {}) {
  let nextId = 1;
  const records = seed.map((record) => ({ ...record, id: String(nextId++) }));

  function success(action, record) {
    recordChange(action, record);
    return { code: 20000, data: { message: action + '成功' } };
  }

  return {
    list(query, matches) {
      return pageOf(records.filter(matches), query);
    },
    create(values) {
      const data = fields(values);
      const error = validate(data, records);
      if (error) return failure(error);
      const item = { ...data, id: String(nextId++) };
      records.unshift(item);
      return success('新增', item);
    },
    update(values) {
      const item = records.find((row) => row.id === values.id);
      if (!item) return failure('记录不存在，请刷新后重试');
      const data = fields(values);
      const error = validate(data, records, item.id);
      if (error) return failure(error);
      Object.assign(item, data);
      return success('编辑', item);
    },
    remove({ id }) {
      const index = records.findIndex((item) => item.id === id);
      if (index < 0) return failure('记录不存在，请刷新后重试');
      const [removed] = records.splice(index, 1);
      return success('删除', removed);
    },
  };
}
