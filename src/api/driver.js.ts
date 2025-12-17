import request from '@/utils/request'

export function getDriverList(params) {
    return request({
        url: '/driver/list',
        method: 'get',
        params
    })
}

export function addDriver(data) {
    return request({
        url: '/driver',
        method: 'post',
        data
    })
}

export function updateDriver(data) {
    return request({
        url: '/driver',
        method: 'put',
        data
    })
}

export function deleteDriver(id) {
    return request({
        url: `/driver/${id}`,
        method: 'delete'
    })
}