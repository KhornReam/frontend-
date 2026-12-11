import { createRouter, createWebHistory } from 'vue-router'
import { getCurrentUser, isAuthenticated } from '../services/authService.js'
import { hasPermission } from '../services/permissionService.js'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', component: () => import('../pages/admin/Login.vue'), meta: { guest: true } },
    {
      path: '/',
      component: () => import('../layouts/AdminLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          component: () => import('../pages/admin/Dashboard.vue'),
          meta: { title: 'Dashboard', roles: ['admin', 'teacher', 'student'] },
        },
        {
          path: 'students',
          component: () => import('../pages/admin/Students.vue'),
          meta: { title: 'Students', roles: ['admin', 'teacher'], permission: 'view_students' },
        },
        {
          path: 'teachers',
          component: () => import('../pages/admin/Teachers.vue'),
          meta: { title: 'Teachers', roles: ['admin'] },
        },
        {
          path: 'classes',
          component: () => import('../pages/admin/Classes.vue'),
          meta: { title: 'Classes', roles: ['admin', 'teacher'], permission: 'view_classes' },
        },
        {
          path: 'subjects',
          component: () => import('../pages/admin/Subjects.vue'),
          meta: { title: 'Subjects', roles: ['admin', 'teacher', 'student'] },
        },
        {
          path: 'attendance',
          component: () => import('../pages/admin/Attendance.vue'),
          meta: { title: 'Attendance', roles: ['admin', 'teacher', 'student'] },
        },
        {
          path: 'exams-scores',
          component: () => import('../pages/admin/Assessments.vue'),
          meta: { title: 'Exams & Scores', roles: ['admin', 'teacher'], permission: 'manage_scores' },
        },
        {
          path: 'users-roles',
          component: () => import('../pages/admin/Users.vue'),
          meta: { title: 'Users & Roles', roles: ['admin'] },
        },
        {
          path: 'user-login',
          component: () => import('../pages/admin/UserLogin.vue'),
          meta: { title: 'User Login', roles: ['admin'] },
        },
        {
          path: 'automations',
          component: () => import('../pages/admin/Automations.vue'),
          meta: { title: 'Automations', roles: ['admin'] },
        },
        {
          path: 'reports',
          component: () => import('../pages/admin/Reports.vue'),
          meta: { title: 'Reports', roles: ['admin', 'teacher', 'student'] },
        },
        {
          path: 'settings',
          component: () => import('../pages/admin/Settings.vue'),
          meta: { title: 'Settings', roles: ['admin'] },
        },
      ],
    },
    { path: '/users', redirect: '/students' },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.beforeEach((to) => {
  const signedIn = isAuthenticated()
  if (to.meta.requiresAuth && !signedIn) return '/login'
  if (to.meta.guest && signedIn) return '/'

  const user = getCurrentUser()
  if (signedIn && user && to.meta.roles) {
    if (!to.meta.roles.includes(user.role)) {
      return '/'
    }
  }

  // Check feature-level permissions configured by Administrator
  if (signedIn && user && user.role !== 'admin') {
    if (to.meta.permission && !hasPermission(user.role, to.meta.permission)) {
      return '/'
    }
    if (to.path === '/attendance') {
      if (user.role === 'teacher' && !hasPermission('teacher', 'manage_attendance')) return '/'
      if (user.role === 'student' && !hasPermission('student', 'view_attendance')) return '/'
    }
    if (to.path === '/reports') {
      if (user.role === 'teacher' && !hasPermission('teacher', 'export_reports')) return '/'
      if (user.role === 'student' && !hasPermission('student', 'view_grades')) return '/'
    }
    if (to.path === '/subjects') {
      if (user.role === 'teacher' && !hasPermission('teacher', 'view_curriculum')) return '/'
      if (user.role === 'student' && !hasPermission('student', 'view_curriculum')) return '/'
    }
  }
})

export default router
