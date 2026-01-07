// 本地存储工具函数 - 现在使用API调用与后端交互

// API基础URL
const API_BASE_URL = 'http://localhost:5001/api';

// 将函数挂载到window对象上，使其成为全局函数
window.storageUtils = {
  /**
   * 保存任务数据到数据库
   * @param {Array} tasks - 任务数据数组
   */
  saveTasks: async (tasks) => {
    try {
      // 首先清空现有任务
      await window.storageUtils.clearTasks();
      
      // 逐个保存任务
      for (const task of tasks) {
        // 准备任务数据，适配后端API
        const taskData = {
          name: task.name,
          start: task.start,
          end: task.end,
          owner: task.owner,
          progress: task.progress,
          preTaskId: task.preTaskId || null,
          remark: task.remark || ''
        };
        
        // 创建任务
        await fetch(`${API_BASE_URL}/tasks`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(taskData)
        });
      }
      
      return true;
    } catch (error) {
      console.error('保存任务数据失败:', error);
      return false;
    }
  },

  /**
   * 从数据库读取任务数据
   * @returns {Array} - 任务数据数组
   */
  getTasks: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/tasks`);
      if (!response.ok) {
        throw new Error(`HTTP错误! 状态: ${response.status}`);
      }
      const tasks = await response.json();
      return tasks;
    } catch (error) {
      console.error('读取任务数据失败:', error);
      return [];
    }
  },

  /**
   * 清除数据库中的任务数据
   */
  clearTasks: async () => {
    try {
      // 获取所有任务
      const tasks = await window.storageUtils.getTasks();
      
      // 逐个删除任务
      for (const task of tasks) {
        await fetch(`${API_BASE_URL}/tasks/${task.id}`, {
          method: 'DELETE'
        });
      }
      
      return true;
    } catch (error) {
      console.error('清除任务数据失败:', error);
      return false;
    }
  },

  /**
   * 保存备份数据到数据库
   * @param {Object} backup - 备份数据对象
   */
  saveBackup: async (backup) => {
    try {
      // 准备备份数据
      const backupData = {
        taskData: backup.tasks,
        backupName: backup.backupName || `自动备份_${new Date().toISOString()}`
      };
      
      // 创建备份
      const response = await fetch(`${API_BASE_URL}/backups`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(backupData)
      });
      
      if (!response.ok) {
        throw new Error(`HTTP错误! 状态: ${response.status}`);
      }
      
      return true;
    } catch (error) {
      console.error('保存备份数据失败:', error);
      return false;
    }
  },

  /**
   * 从数据库读取备份数据
   * @returns {Array} - 备份数据数组
   */
  getBackups: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/backups`);
      if (!response.ok) {
        throw new Error(`HTTP错误! 状态: ${response.status}`);
      }
      const backups = await response.json();
      return backups;
    } catch (error) {
      console.error('读取备份数据失败:', error);
      return [];
    }
  },

  /**
   * 从指定备份恢复任务数据
   * @param {string} backupId - 备份ID
   */
  restoreFromBackup: async (backupId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/backups/${backupId}/restore`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP错误! 状态: ${response.status}`);
      }
      
      return true;
    } catch (error) {
      console.error('从备份恢复数据失败:', error);
      return false;
    }
  },

  /**
   * 删除指定备份
   * @param {string} backupId - 备份ID
   */
  deleteBackup: async (backupId) => {
    try {
      // 注意：后端API暂未实现单个备份删除功能
      // 这里可以添加实现逻辑
      console.warn('删除备份功能暂未实现');
      return true;
    } catch (error) {
      console.error('删除备份数据失败:', error);
      return false;
    }
  }
}