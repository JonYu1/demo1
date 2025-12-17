import request from '@/utils/request'

export function getVehicleList(params) {
    return request({
        url: '/vehicle/list',
        method: 'get',
        params
    })
}

export function addVehicle(data) {
    return request({
        url: '/vehicle',
        method: 'post',
        data
    })
}

export function updateVehicle(data) {
    return request({
        url: '/vehicle',
        method: 'put',
        data
    })
}

export function deleteVehicle(id) {
    return request({
        url: `/vehicle/${id}`,
        method: 'delete'
    })
}