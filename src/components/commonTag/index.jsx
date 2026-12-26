import React from 'react';
import { Space, Tag } from 'antd';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { closeTab } from '../../store/reducers/tap';
import './index.css';

export default function CommonTag() {
  const { currentMenu, tabList } = useSelector((state) => state.tab);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  return (
    <Space className="common-tag" size={[0, 8]} wrap>
      {tabList.map((item, index) => {
        const active = item.path === currentMenu?.path;
        return (
          <Tag key={item.name} color={active ? 'blue' : undefined}
            closable={item.path !== '/home'}
            onClose={(event) => {
              event.preventDefault();
              dispatch(closeTab(item));
              if (active) navigate(tabList[index - 1]?.path ?? '/home');
            }}>
            <Link to={item.path} aria-current={active ? 'page' : undefined}>{item.label}</Link>
          </Tag>
        );
      })}
    </Space>
  );
}
