import request from '@/utils/request'

// 获取加油记录列表
export function getRefuelingList(params) {
    return request({
        url: '/refueling/list',
        method: 'get',
        params
    })
}

// 获取加油记录详情
export function getRefuelingDetail(id) {
    return request({
        url: `/refueling/${id}`,
        method: 'get'
    })
}

// 新增加油记录
export function addRefueling(data) {
    return request({
        url: '/refueling',
        method: 'post',
        data
    })
}

// 更新加油记录
export function updateRefueling(data) {
    return request({
        url: '/refueling',
        method: 'put',
        data
    })
}

// 删除加油记录
export function deleteRefueling(id) {
    return request({
        url: `/refueling/${id}`,
        method: 'delete'
    })
}

// 导入Excel
export function importExcel(data) {
    return request({
        url: '/refueling/import',
        method: 'post',
        data,
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    })
}

// 导出Excel
export function exportExcel(params) {
    return request({
        url: '/refueling/export',
        method: 'get',
        params,
        responseType: 'blob'
    })
}

// 获取统计数据
export function getStatistics(params) {
    return request({
        url: '/refueling/statistics',
        method: 'get',
        params
    })
}

// 批量删除
export function batchDelete(ids) {
    return request({
        url: '/refueling/batch',
        method: 'delete',
        data: ids
    })
}

// 签字确认
export function signRefueling(id, type, signature) {
    return request({
        url: '/refueling/sign',
        method: 'post',
        data: {
            id,
            type,
            signature
        }
    })
}