import React, { useState } from 'react';
import { Input, Select, Table, Tag } from 'antd';
import dayjs from 'dayjs';
import { getActivity } from '../../api';
import { useRecords } from '../../components/useRecords';

const colors = { 新增: 'green', 编辑: 'blue', 删除: 'red' };
const columns = [
  { title: '时间', dataIndex: 'at', width: 184, render: (at) => dayjs(at).format('YYYY-MM-DD HH:mm:ss') },
  { title: '对象', dataIndex: 'scope', width: 82 },
  { title: '操作', dataIndex: 'action', width: 90, render: (action) => <Tag color={colors[action]}>{action}</Tag> },
  { title: '编码 / ID', dataIndex: 'code', width: 140, ellipsis: true },
  { title: '名称', dataIndex: 'name', ellipsis: true },
];

export default function Activity() {
  const { tableProps, search, query } = useRecords(getActivity);
  const [keyword, setKeyword] = useState('');

  return (
    <section className="records" aria-label="操作记录">
      <div className="records-heading">
        <div>
          <h1>操作记录</h1>
          <p>仅保留本次演示中最近 200 条成功的用户和商品变更。</p>
        </div>
      </div>
      <div className="records-filters">
        <Input.Search allowClear placeholder="搜索名称、编码或 ID" aria-label="搜索名称、编码或 ID"
          value={keyword} onChange={(event) => {
            setKeyword(event.target.value);
            if (!event.target.value) search({ name: '' });
          }} onSearch={(name) => search({ name })} enterButton="搜索" />
        <Select allowClear aria-label="操作对象" placeholder="全部对象" value={query.scope}
          options={['商品', '用户'].map((value) => ({ value, label: value }))}
          onChange={(scope) => search({ scope })} />
      </div>
      <Table {...tableProps} columns={columns} scroll={{ x: 660 }}
        locale={{ emptyText: query.name || query.scope ? '没有符合条件的记录' : '尚未变更用户或商品' }} />
    </section>
  );
}
