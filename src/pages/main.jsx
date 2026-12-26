import React, { Suspense, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Grid, Layout, Spin } from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import CommonAside from '../components/commonAside';
import CommonHeader from '../components/commonHeader';
import CommonTag from '../components/commonTag';
import { collapseMenu } from '../store/reducers/tap';

export default function Main() {
  const mobile = Grid.useBreakpoint().md === false;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const collapsed = useSelector((state) => state.tab.isCollapse);
  const dispatch = useDispatch();
  return (
    <Layout className="main-container">
      <CommonAside collapsed={collapsed} mobile={mobile} open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      <Layout>
        <CommonHeader collapsed={mobile || collapsed}
          onToggle={() => mobile ? setDrawerOpen(true) : dispatch(collapseMenu())} />
        <CommonTag />
        <Layout.Content className="page-content">
          <Suspense fallback={<Spin size="large" />}><Outlet /></Suspense>
        </Layout.Content>
      </Layout>
    </Layout>
  );
}
