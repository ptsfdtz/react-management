import { useCallback, useEffect, useState } from 'react';
import { App } from 'antd';

const initialQuery = { page: 1, limit: 10 };

export function useRecords(fetchList, filter = {}) {
  const { message } = App.useApp();
  const [query, setQuery] = useState({ ...initialQuery, ...filter });
  const [result, setResult] = useState({ list: [], count: 0 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let live = true;
    setLoading(true);
    fetchList(query).then(({ data }) => {
      if (!live) return;
      if (data.code !== 20000) throw new Error(data.message);
      const last = Math.max(1, Math.ceil(data.count / query.limit));
      if (query.page > last) {
        setQuery({ ...query, page: last });
        return;
      }
      setResult(data);
    }).catch((error) => {
      if (live) message.error(error.message || '加载失败');
    }).finally(() => {
      if (live) setLoading(false);
    });
    return () => { live = false; };
  }, [fetchList, query, message]);

  const search = useCallback((filters) => {
    setQuery((previous) => ({ ...previous, ...filters, page: 1 }));
  }, []);

  async function commit(request, values, resetFilters = false) {
    if (saving) return false;
    setSaving(true);
    try {
      const { data } = await request(values);
      if (data.code !== 20000) throw new Error(data.message);
      message.success(data.data.message);
      setQuery((previous) => resetFilters ? { ...filter, page: 1, limit: previous.limit } : { ...previous });
      return true;
    } catch (error) {
      message.error(error.message || '操作失败，请重试');
      return false;
    } finally {
      setSaving(false);
    }
  }

  return {
    result, query, search, commit, saving,
    tableProps: {
      loading,
      dataSource: result.list,
      rowKey: 'id',
      pagination: {
        current: query.page,
        pageSize: query.limit,
        total: result.count,
        showSizeChanger: true,
        showTotal: (total) => `共 ${total} 条`,
        onChange: (page, limit) => setQuery({ ...query, page: query.limit === limit ? page : 1, limit }),
      },
    },
  };
}
