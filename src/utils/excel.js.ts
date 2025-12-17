import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'

/**
 * 导出Excel文件
 * @param {Array} data 数据数组
 * @param {String} fileName 文件名
 * @param {Array} headers 表头
 */
export function exportExcel(data, fileName = 'export.xlsx', headers = null) {
    // 创建工作簿
    const wb = XLSX.utils.book_new()

    // 如果有自定义表头
    let wsData = []
    if (headers) {
        wsData.push(headers.map(h => h.label))
        wsData.push(...data.map(item =>
            headers.map(h => item[h.prop])
        ))
    } else {
        wsData = data
    }

    // 创建工作表
    const ws = XLSX.utils.aoa_to_sheet(wsData)

    // 将工作表添加到工作簿
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1')

    // 生成Excel文件并下载
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
    const blob = new Blob([wbout], { type: 'application/octet-stream' })
    saveAs(blob, fileName)
}

/**
 * 读取Excel文件
 * @param {File} file Excel文件
 * @returns {Promise} 解析后的数据
 */
export function readExcel(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader()

        reader.onload = (e) => {
            const data = new Uint8Array(e.target.result)
            const workbook = XLSX.read(data, { type: 'array' })
            const firstSheet = workbook.Sheets[workbook.SheetNames[0]]
            const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 })
            resolve(jsonData)
        }

        reader.onerror = (error) => {
            reject(error)
        }

        reader.readAsArrayBuffer(file)
    })
}