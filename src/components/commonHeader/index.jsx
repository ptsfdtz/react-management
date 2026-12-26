import React from 'react';
import { Avatar, Button, Dropdown, Layout } from 'antd';
import { MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import userImg from '../../assets/images/user.jpg';
import './index.css';

const items = [
  { key: '/user', label: '用户管理' },
  { key: '/other/pageTwo', label: '操作记录' },
];

export default function CommonHeader({ collapsed, onToggle }) {
  const navigate = useNavigate();
  return (
    <Layout.Header className="header-container">
      <Button type="text" icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
        aria-label={collapsed ? '展开菜单' : '收起菜单'} onClick={onToggle} />
      <span className="demo-status">本地演示 · 刷新后重置</span>
      <Dropdown menu={{ items, onClick: ({ key }) => navigate(key) }} trigger={['click']}>
        <button type="button" aria-label="快捷菜单" className="quick-menu">
          <Avatar size={36} src={userImg} alt="演示用户" />
        </button>
      </Dropdown>
    </Layout.Header>
  );
}
