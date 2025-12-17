import { defineStore } from 'pinia'
import { getToken, setToken, removeToken, getUserInfo, setUserInfo } from '@/utils/auth'
import { login, logout, getUserInfo as getUserInfoApi } from '@/api/auth'

export const useUserStore = defineStore('user', {
    state: () => ({
        token: getToken(),
        userInfo: getUserInfo(),
        permissions: []
    }),

    actions: {
        // 登录
        async login(loginForm) {
            try {
                const response = await login(loginForm)
                const { token, user } = response.data

                this.token = token
                this.userInfo = user

                setToken(token)
                setUserInfo(user)

                return Promise.resolve()
            } catch (error) {
                return Promise.reject(error)
            }
        },

        // 登出
        async logout() {
            try {
                await logout()
                this.resetToken()
            } catch (error) {
                console.error('Logout error:', error)
                this.resetToken()
            }
        },

        // 获取用户信息
        async getUserInfo() {
            try {
                const response = await getUserInfoApi()
                this.userInfo = response.data
                setUserInfo(response.data)
                return Promise.resolve(response.data)
            } catch (error) {
                return Promise.reject(error)
            }
        },

        // 重置token
        resetToken() {
            this.token = ''
            this.userInfo = null
            removeToken()
        }
    }
})