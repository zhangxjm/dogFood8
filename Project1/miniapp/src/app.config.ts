export default defineAppConfig({
  pages: [
    'pages/home/index',
    'pages/reports/index',
    'pages/appointment/index',
    'pages/mine/index',
    'pages/appointment-detail/index',
    'pages/doctor-detail/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#10B981',
    navigationBarTitleText: '健康管理',
    navigationBarTextStyle: 'white'
  },
  tabBar: {
    color: '#9CA3AF',
    selectedColor: '#10B981',
    backgroundColor: '#ffffff',
    borderStyle: 'white',
    list: [
      {
        pagePath: 'pages/home/index',
        text: '首页'
      },
      {
        pagePath: 'pages/reports/index',
        text: '报告'
      },
      {
        pagePath: 'pages/appointment/index',
        text: '预约'
      },
      {
        pagePath: 'pages/mine/index',
        text: '我的'
      }
    ]
  }
})
