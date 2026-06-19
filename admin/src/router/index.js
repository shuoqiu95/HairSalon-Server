import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue')
  },
  {
    path: '/',
    component: () => import('../layout/AdminLayout.vue'),
    redirect: '/dashboard',
    children: [
      { path: 'dashboard', name: 'Dashboard', component: () => import('../views/Dashboard.vue'), meta: { title: '仪表盘' } },
      { path: 'stores', name: 'Store', component: () => import('../views/Store.vue'), meta: { title: '门店管理' } },
      { path: 'services', name: 'Service', component: () => import('../views/Service.vue'), meta: { title: '服务管理' } },
      { path: 'stylists', name: 'Stylist', component: () => import('../views/Stylist.vue'), meta: { title: '发型师管理' } },
      { path: 'products', name: 'Product', component: () => import('../views/Product.vue'), meta: { title: '商品管理' } },
      { path: 'banners', name: 'Banner', component: () => import('../views/Banner.vue'), meta: { title: 'Banner管理' } },
      { path: 'galleries', name: 'Gallery', component: () => import('../views/Gallery.vue'), meta: { title: '作品集管理' } },
      { path: 'appointments', name: 'Appointment', component: () => import('../views/Appointment.vue'), meta: { title: '预约管理' } },
      { path: 'orders', name: 'Order', component: () => import('../views/Order.vue'), meta: { title: '订单管理' } },
      { path: 'users', name: 'User', component: () => import('../views/User.vue'), meta: { title: '用户管理' } },
      { path: 'coupons', name: 'Coupon', component: () => import('../views/Coupon.vue'), meta: { title: '优惠券管理' } },
      { path: 'cards', name: 'Card', component: () => import('../views/Card.vue'), meta: { title: '卡券管理' } },
      { path: 'records', name: 'Record', component: () => import('../views/Record.vue'), meta: { title: '消费记录' } },
      { path: 'settings', name: 'Setting', component: () => import('../views/Setting.vue'), meta: { title: '系统设置' } }
    ]
  }
]

const router = createRouter({
  history: createWebHistory('/admin/'),
  routes
})

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('admin_token')
  if (to.path !== '/login' && !token) {
    next('/login')
  } else if (to.path === '/login' && token) {
    next('/dashboard')
  } else {
    next()
  }
})

export default router