import React, { useState } from 'react';
import { Button, Form, Input, InputNumber, Modal, Popconfirm, Select, Space, Switch, Table, Tag } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { getProducts, addProduct, editProduct, delProduct } from '../../api';
import { categories, lowStockThreshold } from '../../api/mockServeData/product';
import { useRecords } from '../../components/useRecords';
import './mall.css';

const categoryOptions = categories.map((value) => ({ value, label: value }));
const statusOptions = [{ value: true, label: '已上架' }, { value: false, label: '已下架' }];
const currency = new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' });

export default function Mall({ lowOnly = false }) {
  const { result, query, search, commit, saving, tableProps } = useRecords(getProducts, { lowOnly });
  const [keyword, setKeyword] = useState('');
  const [editing, setEditing] = useState(null);
  const [restocking, setRestocking] = useState(null);
  const [editor] = Form.useForm();
  const [delivery] = Form.useForm();
  const title = lowOnly ? '库存提醒' : '商品管理';

  function openEditor(product = {}) {
    editor.resetFields();
    editor.setFieldsValue(product);
    setEditing(product);
  }

  async function save(values) {
    const updating = Boolean(editing.id);
    const success = await commit(updating ? editProduct : addProduct, { ...values, id: editing.id }, !updating);
    if (success) {
      if (!updating) setKeyword('');
      setEditing(null);
    }
  }

  async function restock({ amount }) {
    const success = await commit(editProduct, { ...restocking, stock: restocking.stock + amount });
    if (success) setRestocking(null);
  }

  const columns = [
    { title: '商品编码', dataIndex: 'sku', width: 125, ellipsis: true },
    { title: '商品名称', dataIndex: 'name', ellipsis: true },
    { title: '分类', dataIndex: 'category', width: 75 },
    { title: '单价', dataIndex: 'price', width: 135, align: 'right', render: (value) => currency.format(value) },
    {
      title: '库存', dataIndex: 'stock', width: 105, align: 'center',
      render: (stock) => stock <= lowStockThreshold
        ? <Tag color={stock ? 'orange' : 'red'}>{stock ? '仅余 ' + stock : '缺货'}</Tag>
        : stock,
    },
    {
      title: '上架', dataIndex: 'enabled', width: 85,
      render: (enabled, product) => (
        <Switch checked={enabled} disabled={saving} aria-label={product.name + '上架状态'}
          onChange={(checked) => commit(editProduct, { ...product, enabled: checked })} />
      ),
    },
    {
      title: '操作', key: 'actions', width: lowOnly ? 138 : 136, fixed: 'right',
      render: (_, product) => (
        <Space>
          {lowOnly && <Button type="primary" size="small" onClick={() => {
            delivery.resetFields();
            setRestocking(product);
          }}>补货</Button>}
          <Button size="small" onClick={() => openEditor(product)}>编辑</Button>
          {!lowOnly && (
            <Popconfirm title={`删除商品「${product.name}」？`} okText="确认删除" cancelText="取消"
              onConfirm={() => commit(delProduct, { id: product.id })}>
              <Button danger size="small" disabled={saving}>删除</Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <section className="records" aria-label={title}>
      <div className="records-heading">
        <div>
          <h1>{title}</h1>
          {lowOnly && <p>库存不超过 {lowStockThreshold} 件的商品会列在这里，补货不会改变上架状态。</p>}
        </div>
        {lowOnly ? <Link to="/mall">返回商品管理</Link> :
          <Button type="primary" icon={<PlusOutlined aria-hidden />} onClick={() => openEditor()}>新增商品</Button>}
      </div>
      {!lowOnly && result.summary && (
        <div className="inventory-summary">
          <div>全部商品<strong>{result.summary.total}</strong></div>
          <div>已上架<strong>{result.summary.enabled}</strong></div>
          <Link to="/other/pageOne">库存提醒 ›<strong>{result.summary.low}</strong></Link>
          <div>缺货<strong>{result.summary.empty}</strong></div>
        </div>
      )}
      <div className="records-filters">
        <Input.Search allowClear placeholder="搜索商品名称或编码" aria-label="搜索商品名称或编码"
          value={keyword} onChange={(event) => {
            setKeyword(event.target.value);
            if (!event.target.value) search({ name: '' });
          }} onSearch={(name) => search({ name })} enterButton="搜索" />
        <Select allowClear aria-label="商品分类" placeholder="全部分类" options={categoryOptions}
          value={query.category} onChange={(category) => search({ category })} />
        <Select allowClear aria-label="上架状态" placeholder="全部状态" options={statusOptions}
          value={query.enabled} onChange={(enabled) => search({ enabled })} />
      </div>
      <Table {...tableProps} columns={columns} scroll={{ x: 860 }}
        locale={{ emptyText: lowOnly && !result.summary?.low ? '当前没有低库存商品' : '没有符合条件的商品' }} />
      <Modal forceRender open={editing !== null} title={editing?.id ? '编辑商品' : '新增商品'}
        onOk={() => editor.submit()} onCancel={() => setEditing(null)} confirmLoading={saving}
        okText="保存" okButtonProps={{ 'aria-label': '保存' }} cancelText="取消">
        <Form form={editor} layout="vertical" initialValues={{ enabled: true, stock: 0 }} onFinish={save}>
          <Form.Item label="商品编码" name="sku" rules={[{ required: true, whitespace: true, message: '请输入商品编码' }]}>
            <Input placeholder="例如 PH-001" maxLength={32} />
          </Form.Item>
          <Form.Item label="商品名称" name="name" rules={[{ required: true, whitespace: true, message: '请输入商品名称' }]}>
            <Input maxLength={80} placeholder="请输入商品名称" />
          </Form.Item>
          <Form.Item label="分类" name="category" rules={[{ required: true, message: '请选择分类' }]}>
            <Select options={categoryOptions} placeholder="请选择分类" />
          </Form.Item>
          <div className="product-numbers">
            <Form.Item label="单价（元）" name="price" rules={[{ required: true, type: 'number', min: 0.01,
              max: 99999999.99, message: '请输入有效单价' }]}>
              <InputNumber step={0.01} placeholder="0.00" />
            </Form.Item>
            <Form.Item label="库存（件）" name="stock" rules={[{ required: true, type: 'integer', min: 0,
              max: 99999999, message: '请输入非负整数' }]}>
              <InputNumber />
            </Form.Item>
          </div>
          <Form.Item label="上架" name="enabled" valuePropName="checked"><Switch /></Form.Item>
        </Form>
      </Modal>
      <Modal forceRender open={restocking !== null} title={'补货 · ' + (restocking?.name ?? '')}
        onOk={() => delivery.submit()} onCancel={() => setRestocking(null)} confirmLoading={saving}
        okText="确认补货" okButtonProps={{ 'aria-label': '确认补货' }} cancelText="取消">
        <Form form={delivery} layout="vertical" onFinish={restock}>
          <Form.Item label={`入库数量（现有 ${restocking?.stock ?? 0} 件）`} name="amount"
            rules={[{ required: true, type: 'integer', min: 1, max: 99999999 - (restocking?.stock ?? 0),
              message: '请填写有效的正整数' }]}>
            <InputNumber placeholder="件数" />
          </Form.Item>
        </Form>
      </Modal>
    </section>
  );
}
