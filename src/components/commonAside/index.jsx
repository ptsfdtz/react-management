import React, { useEffect } from 'react';
import { Drawer, Layout, Menu } from 'antd';
import { HomeOutlined, SettingOutlined, ShopOutlined, UserOutlined } from '@ant-design/icons';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import MenuConfig from '../../config';
import { selectMenuList } from '../../store/reducers/tap';

const icons = { HomeOutlined, SettingOutlined, ShopOutlined, UserOutlined };
const items = MenuConfig.map(({ path, label, icon, children }) => ({
  key: path,
  label,
  icon: React.createElement(icons[icon]),
  children: children?.map((item) => ({ key: item.path, label: item.label })),
}));
const pages = MenuConfig.flatMap((entry) => entry.children ?? [entry]);

export default function CommonAside({ collapsed, mobile, open, onClose }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const dispatch = useDispatch();
  const active = pages.find((item) => item.path.toLowerCase() === pathname.toLowerCase());

  useEffect(() => {
    if (active) dispatch(selectMenuList({ path: active.path, name: active.name, label: active.label }));
  }, [active, dispatch]);

  const menu = (
    <Menu theme={mobile ? 'light' : 'dark'} mode="inline" defaultOpenKeys={['/other']}
      selectedKeys={active ? [active.path] : []} items={items}
      onClick={({ key }) => { navigate(key); onClose(); }} />
  );
  if (mobile) {
    return (
      <Drawer title="后台管理" placement="left" width={252} open={open} onClose={onClose}
        styles={{ body: { padding: 0 } }}>
        {menu}
      </Drawer>
    );
  }
  return (
    <Layout.Sider trigger={null} collapsed={collapsed}>
      <h3 className="app-name">{collapsed ? '管理' : '通用后台管理系统'}</h3>
      {menu}
    </Layout.Sider>
  );
}
