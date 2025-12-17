// 获取token
export function getToken() {
    return localStorage.getItem('token')
}

// 设置token
export function setToken(token) {
    localStorage.setItem('token', token)
}

// 移除token
export function removeToken() {
    localStorage.removeItem('token')
}

// 获取用户信息
export function getUserInfo() {
    const user = localStorage.getItem('user')
    return user ? JSON.parse(user) : null
}

// 设置用户信息
export function setUserInfo(user) {
    localStorage.setItem('user', JSON.stringify(user))
}