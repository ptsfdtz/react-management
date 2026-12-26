import React, { useState } from 'react';
import { Button, DatePicker, Form, Input, InputNumber, Modal, Popconfirm, Select, Space, Table } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { getUser, addUser, editUser, delUser } from '../../api';
import { useRecords } from '../../components/useRecords';

export default function User() {
  const { tableProps, search, commit, saving } = useRecords(getUser);
  const [keyword, setKeyword] = useState('');
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  function openEditor(user = {}) {
    form.resetFields();
    if (user.id) form.setFieldsValue({ ...user, birth: dayjs(user.birth) });
    setEditing(user);
  }

  async function save(values) {
    const updating = Boolean(editing.id);
    const success = await commit(updating ? editUser : addUser, {
      ...values, id: editing.id, birth: values.birth.format('YYYY-MM-DD'),
    }, !updating);
    if (success) {
      if (!updating) setKeyword('');
      setEditing(null);
    }
  }

  const columns = [
    { title: '姓名', dataIndex: 'name', ellipsis: true },
    { title: '年龄', dataIndex: 'age', width: 72 },
    { title: '性别', dataIndex: 'sex', width: 72, render: (sex) => sex ? '女' : '男' },
    { title: '出生日期', dataIndex: 'birth', width: 138 },
    { title: '地址', dataIndex: 'addr', ellipsis: true },
    {
      title: '操作', key: 'actions', width: 136, fixed: 'right',
      render: (_, user) => (
        <Space>
          <Button size="small" onClick={() => openEditor(user)}>编辑</Button>
          <Popconfirm title={`删除用户「${user.name}」？`} okText="确认删除" cancelText="取消"
            onConfirm={() => commit(delUser, { id: user.id })}>
            <Button danger size="small" disabled={saving}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <section className="records" aria-label="用户管理">
      <div className="records-heading">
        <h1>用户管理</h1>
        <Button type="primary" icon={<PlusOutlined aria-hidden />} onClick={() => openEditor()}>新增用户</Button>
      </div>
      <div className="records-filters">
        <Input.Search allowClear placeholder="搜索姓名或地址" aria-label="搜索姓名或地址"
          value={keyword} onChange={(event) => {
            setKeyword(event.target.value);
            if (!event.target.value) search({ name: '' });
          }} onSearch={(name) => search({ name })} enterButton="搜索" />
      </div>
      <Table {...tableProps} columns={columns} scroll={{ x: 750 }} />
      <Modal forceRender open={editing !== null} title={editing?.id ? '编辑用户' : '新增用户'}
        onOk={() => form.submit()} onCancel={() => setEditing(null)} confirmLoading={saving}
        okText="保存" okButtonProps={{ 'aria-label': '保存' }} cancelText="取消">
        <Form form={form} layout="vertical" onFinish={save}>
          <Form.Item label="姓名" name="name" rules={[{ required: true, whitespace: true, message: '请输入姓名' }]}>
            <Input maxLength={40} placeholder="请输入姓名" />
          </Form.Item>
          <Form.Item label="性别" name="sex" rules={[{ required: true, message: '请选择性别' }]}>
            <Select options={[{ value: 0, label: '男' }, { value: 1, label: '女' }]} placeholder="请选择性别" />
          </Form.Item>
          <Form.Item label="出生日期" name="birth" rules={[{ required: true, message: '请选择出生日期' }]}>
            <DatePicker format="YYYY-MM-DD" placeholder="请选择出生日期" style={{ width: '100%' }}
              disabledDate={(date) => date.isAfter(dayjs(), 'day') || dayjs().diff(date, 'year') > 150}
              onChange={(date) => form.setFieldValue('age', date ? dayjs().diff(date, 'year') : undefined)} />
          </Form.Item>
          <Form.Item label="年龄" name="age" rules={[{ required: true, type: 'integer', min: 0, max: 150, message: '请检查出生日期' }]}>
            <InputNumber readOnly placeholder="自动计算" />
          </Form.Item>
          <Form.Item label="地址" name="addr" rules={[{ required: true, whitespace: true, message: '请填写地址' }]}>
            <Input maxLength={160} placeholder="请填写地址" />
          </Form.Item>
        </Form>
      </Modal>
    </section>
  );
}
