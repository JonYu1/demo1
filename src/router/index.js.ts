import { createRouter, createWebHistory } from 'vue-router'
import { getToken } from '@/utils/auth'

const routes = [
    {
        path: '/login',
        name: 'Login',
        component: () => import('@/views/Login.vue'),
        meta: { requiresAuth: false }
    },
    {
        path: '/',
        component: () => import('@/layouts/BasicLayout.vue'),
        meta: { requiresAuth: true },
        children: [
            {
                path: '',
                name: 'Dashboard',
                component: () => import('@/views/Dashboard.vue'),
                meta: { title: '仪表板' }
            },
            {
                path: 'refueling',
                name: 'RefuelingList',
                component: () => import('@/views/refueling/RefuelingList.vue'),
                meta: { title: '加油记录' }
            },
            {
                path: 'refueling/add',
                name: 'RefuelingAdd',
                component: () => import('@/views/refueling/RefuelingForm.vue'),
                meta: { title: '新增加油记录' }
            },
            {
                path: 'refueling/edit/:id',
                name: 'RefuelingEdit',
                component: () => import('@/views/refueling/RefuelingForm.vue'),
                meta: { title: '编辑加油记录' }
            },
            {
                path: 'refueling/import',
                name: 'RefuelingImport',
                component: () => import('@/views/refueling/ImportExcel.vue'),
                meta: { title: '导入数据' }
            },
            {
                path: 'vehicle',
                name: 'VehicleList',
                component: () => import('@/views/vehicle/VehicleList.vue'),
                meta: { title: '车辆管理' }
            },
            {
                path: 'driver',
                name: 'DriverList',
                component: () => import('@/views/driver/DriverList.vue'),
                meta: { title: '司机管理' }
            },
            {
                path: 'report',
                name: 'Report',
                component: () => import('@/views/report/Statistics.vue'),
                meta: { title: '统计分析' }
            },
            {
                path: 'user/profile',
                name: 'UserProfile',
                component: () => import('@/views/user/Profile.vue'),
                meta: { title: '个人中心' }
            }
        ]
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
    const hasToken = getToken()

    if (to.meta.requiresAuth && !hasToken) {
        next('/login')
    } else if (to.path === '/login' && hasToken) {
        next('/')
    } else {
        next()
    }
})

export default router