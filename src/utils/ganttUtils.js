// 甘特图工具函数

// 将函数挂载到window对象上，使其成为全局函数
window.ganttUtils = {
  /**
   * 从Excel文件导入任务数据
   * @param {File} file - Excel文件对象
   * @returns {Array} - 导入的任务数据数组
   */
  importFromExcel: (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result)
          const workbook = XLSX.read(data, { type: 'array' })
          
          // 获取第一个工作表
          const firstSheetName = workbook.SheetNames[0]
          const worksheet = workbook.Sheets[firstSheetName]
          
          // 将工作表转换为JSON数据
          const jsonData = XLSX.utils.sheet_to_json(worksheet)
          
          // 转换为任务数据格式
          const tasks = jsonData.map(item => {
            // 映射字段
            const task = {
              name: item['任务名称'] || item['name'] || item['task'] || '',
              startTime: window.ganttUtils.formatDateString(item['开始时间'] || item['startTime'] || ''),
              endTime: window.ganttUtils.formatDateString(item['结束时间'] || item['endTime'] || ''),
              assignee: item['负责人'] || item['assignee'] || item['owner'] || '',
              progress: parseInt(item['进度'] || item['progress'] || 0)
            }
            
            // 进度值范围限制
            if (task.progress < 0) task.progress = 0
            if (task.progress > 100) task.progress = 100
            
            return task
          }).filter(task => {
            // 过滤掉必填字段为空的任务
            return task.name && task.startTime && task.endTime && task.assignee
          })
          
          resolve(tasks)
        } catch (error) {
          reject(new Error(`导入失败：${error.message}`))
        }
      }
      
      reader.onerror = () => {
        reject(new Error('文件读取失败'))
      }
      
      reader.readAsArrayBuffer(file)
    })
  },

  /**
   * 格式化日期字符串为YYYY-MM-DD格式
   * @param {string|Date} date - 日期字符串或Date对象
   * @returns {string} - 格式化后的日期字符串
   */
  formatDateString: (date) => {
    if (!date) return ''
    
    let dateObj
    if (typeof date === 'string') {
      // 尝试解析字符串日期
      dateObj = new Date(date)
    } else if (date instanceof Date) {
      dateObj = date
    } else {
      // 如果是数字，假设是Excel日期格式（从1900-01-01开始的天数）
      dateObj = new Date((date - 25569) * 86400 * 1000)
    }
    
    // 检查日期是否有效
    if (isNaN(dateObj.getTime())) return ''
    
    const year = dateObj.getFullYear()
    const month = String(dateObj.getMonth() + 1).padStart(2, '0')
    const day = String(dateObj.getDate()).padStart(2, '0')
    
    return `${year}-${month}-${day}`
  },

  /**
   * 导出任务数据为Excel文件
   * @param {Array} tasks - 任务数据数组
   */
  exportToExcel: (tasks) => {
    // 准备导出数据
    const exportData = tasks.map(task => ({
      '任务名称': task.name,
      '开始时间': task.startTime,
      '结束时间': task.endTime,
      '负责人': task.assignee,
      '进度': task.progress
    }))
    
    // 创建工作表
    const worksheet = XLSX.utils.json_to_sheet(exportData)
    
    // 创建工作簿
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, '任务列表')
    
    // 导出文件
    XLSX.writeFile(workbook, `甘特图任务列表_${new Date().toISOString().split('T')[0]}.xlsx`)
  },

  /**
   * 计算两个日期之间的天数差
   * @param {string} startDate - 开始日期（YYYY-MM-DD）
   * @param {string} endDate - 结束日期（YYYY-MM-DD）
   * @returns {number} - 天数差
   */
  getDaysDiff: (startDate, endDate) => {
    const start = new Date(startDate)
    const end = new Date(endDate)
    const diffTime = Math.abs(end - start)
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  },

  /**
   * 生成指定日期范围内的日期数组
   * @param {string} startDate - 开始日期（YYYY-MM-DD）
   * @param {string} endDate - 结束日期（YYYY-MM-DD）
   * @returns {Array} - 日期数组
   */
  generateDateRange: (startDate, endDate) => {
    const dates = []
    const current = new Date(startDate)
    const end = new Date(endDate)
    
    while (current <= end) {
      dates.push(current.toISOString().split('T')[0])
      current.setDate(current.getDate() + 1)
    }
    
    return dates
  },

  /**
   * 计算任务在甘特图中的左侧偏移量
   * @param {Object} task - 任务对象
   * @param {string} minDate - 最早开始日期
   * @param {number} dayWidth - 每天的宽度（像素）
   * @returns {number} - 左侧偏移量（像素）
   */
  calculateTaskLeft: (task, minDate, dayWidth) => {
    const taskStart = new Date(task.startTime)
    const min = new Date(minDate)
    const diffDays = window.ganttUtils.getDaysDiff(minDate, task.startTime)
    return diffDays * dayWidth
  },

  /**
   * 计算任务在甘特图中的宽度
   * @param {Object} task - 任务对象
   * @param {number} dayWidth - 每天的宽度（像素）
   * @returns {number} - 宽度（像素）
   */
  calculateTaskWidth: (task, dayWidth) => {
    const duration = window.ganttUtils.getDaysDiff(task.startTime, task.endTime) + 1
    return duration * dayWidth
  },

  /**
   * 验证任务数据的合法性
   * @param {Object} task - 任务对象
   * @returns {Object} - 验证结果，包含isValid和errors字段
   */
  validateTask: (task) => {
    const errors = []
    
    // 验证必填字段
    if (!task.name) {
      errors.push('任务名称不能为空')
    }
    
    if (!task.startTime) {
      errors.push('开始时间不能为空')
    }
    
    if (!task.endTime) {
      errors.push('结束时间不能为空')
    }
    
    if (!task.assignee) {
      errors.push('负责人不能为空')
    }
    
    // 验证日期格式
    if (task.startTime && !window.ganttUtils.isValidDate(task.startTime)) {
      errors.push('开始时间格式错误，应为YYYY-MM-DD')
    }
    
    if (task.endTime && !window.ganttUtils.isValidDate(task.endTime)) {
      errors.push('结束时间格式错误，应为YYYY-MM-DD')
    }
    
    // 验证结束时间不能早于开始时间
    if (task.startTime && task.endTime) {
      if (new Date(task.endTime) < new Date(task.startTime)) {
        errors.push('结束时间不能早于开始时间')
      }
    }
    
    // 验证进度范围
    if (typeof task.progress !== 'number' || task.progress < 0 || task.progress > 100) {
      errors.push('进度应在0-100之间')
    }
    
    return {
      isValid: errors.length === 0,
      errors
    }
  },

  /**
   * 验证日期字符串是否为有效日期
   * @param {string} dateStr - 日期字符串
   * @returns {boolean} - 是否为有效日期
   */
  isValidDate: (dateStr) => {
    const date = new Date(dateStr)
    return !isNaN(date.getTime())
  }
}