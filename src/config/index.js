// eslint-disable-next-line
export default [
    {
        path: '/home',
        name: 'home',
        label: '首页',
        icon: 'HomeOutlined',
        url: '/home/index'
    },
    {
        path: '/mall',
        name: 'mall',
        label: '商品管理',
        icon: 'ShopOutlined',
        url: '/mall/index'
    },
    {
        path: '/user',
        name: 'user',
        label: '用户管理',
        icon: 'UserOutlined',
        url: '/user/index'
    },
    {
        path: '/other',
        label: '运营工具',
        icon: 'SettingOutlined',
        children: [
            {
                path: '/other/pageOne',
                name: 'page1',
                label: '库存提醒',
                icon: 'SettingOutlined'
            },
            {
                path: '/other/pageTwo',
                name: 'page2',
                label: '操作记录',
                icon: 'SettingOutlined'
            }
        ]
    }
]
