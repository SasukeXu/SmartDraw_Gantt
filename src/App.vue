<template>
  <div class="app-container">
    <!-- 顶部导航区 -->
    <header class="header">
      <div class="header-left">
        <h1 class="app-title">智绘甘特 - 甘特图自动生成工具</h1>
      </div>
      <div class="header-right">
        <el-button type="primary" @click="handleImport">导入Excel</el-button>
        <el-button @click="handleExportData">导出数据</el-button>
        <el-button @click="handleBackup">备份数据</el-button>
      </div>
    </header>

    <!-- 主内容区 -->
    <main class="main-content">
      <!-- 左侧任务管理区 -->
      <aside class="task-management">
        <h2 class="section-title">任务管理</h2>
        
        <!-- 新增任务表单 -->
        <TaskForm 
          :edit-task="editTask" 
          @submit="handleTaskSubmit" 
          @cancel="handleCancelEdit"
        />
        
        <!-- 任务列表 -->
        <TaskList 
          :tasks="tasks" 
          @edit="handleEditTask" 
          @delete="handleDeleteTask"
        />
      </aside>

      <!-- 右侧甘特图区 -->
      <section class="gantt-section">
        <div class="gantt-header">
          <h2 class="section-title">甘特图</h2>
          <div class="view-controls">
            <el-button-group>
              <el-button type="primary" size="small">按天显示</el-button>
              <el-button size="small">按周显示</el-button>
              <el-button size="small">按月显示</el-button>
            </el-button-group>
          </div>
        </div>
        
        <!-- 甘特图容器 -->
        <GanttChart :tasks="tasks" />
      </section>
    </main>

    <!-- 导入文件对话框 -->
    <el-dialog
      title="导入Excel文件"
      v-model="importDialogVisible"
      width="500px"
    >
      <el-upload
        ref="uploadRef"
        :auto-upload="false"
        :file-list="fileList"
        :on-change="handleFileChange"
        accept=".xlsx, .xls, .csv"
        class="upload-demo"
      >
        <el-button type="primary">选择文件</el-button>
      </el-upload>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="importDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="importTasks">导入</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import TaskForm from './components/TaskForm.vue'
import TaskList from './components/TaskList.vue'
import GanttChart from './components/GanttChart.vue'
import { saveTasks, getTasks } from './utils/storageUtils.js'
import { importFromExcel, exportToExcel } from './utils/ganttUtils.js'

export default {
  name: 'App',
  components: {
    TaskForm,
    TaskList,
    GanttChart
  },
  setup() {
    const tasks = ref([])
    const editTask = ref(null)
    const importDialogVisible = ref(false)
    const uploadRef = ref(null)
    const fileList = ref([])

    // 加载本地存储的任务数据
    const loadTasks = () => {
      const savedTasks = getTasks()
      if (savedTasks && savedTasks.length > 0) {
        tasks.value = savedTasks
      }
    }

    // 保存任务数据到本地存储
    const saveTasksData = () => {
      saveTasks(tasks.value)
    }

    // 处理任务提交（新增或编辑）
    const handleTaskSubmit = (taskData) => {
      if (editTask.value) {
        // 编辑任务：替换原有任务
        const index = tasks.value.findIndex(task => task.id === editTask.value.id)
        if (index !== -1) {
          tasks.value[index] = { ...taskData, id: editTask.value.id }
        }
        editTask.value = null
        ElMessage.success('任务编辑成功')
      } else {
        // 新增任务：生成唯一ID
        const newTask = {
          ...taskData,
          id: Date.now().toString(),
          createdAt: new Date().toISOString()
        }
        tasks.value.push(newTask)
        ElMessage.success('任务新增成功')
      }
      saveTasksData()
    }

    // 处理任务编辑
    const handleEditTask = (task) => {
      editTask.value = { ...task }
    }

    // 处理取消编辑
    const handleCancelEdit = () => {
      editTask.value = null
    }

    // 处理任务删除
    const handleDeleteTask = (taskId) => {
      tasks.value = tasks.value.filter(task => task.id !== taskId)
      saveTasksData()
      ElMessage.success('任务删除成功')
    }

    // 处理导入Excel
    const handleImport = () => {
      importDialogVisible.value = true
    }

    // 处理文件选择
    const handleFileChange = (file) => {
      fileList.value = [file]
    }

    // 导入任务数据
    const importTasks = () => {
      if (fileList.value.length === 0) {
        ElMessage.warning('请先选择文件')
        return
      }
      
      const file = fileList.value[0]
      try {
        const importedTasks = importFromExcel(file)
        tasks.value = [...tasks.value, ...importedTasks]
        saveTasksData()
        ElMessage.success(`成功导入 ${importedTasks.length} 个任务`)
        importDialogVisible.value = false
        fileList.value = []
      } catch (error) {
        ElMessage.error(`导入失败：${error.message}`)
      }
    }

    // 导出任务数据
    const handleExportData = () => {
      if (tasks.value.length === 0) {
        ElMessage.warning('暂无任务数据可导出')
        return
      }
      exportToExcel(tasks.value)
      ElMessage.success('任务数据导出成功')
    }

    // 备份数据
    const handleBackup = () => {
      // 后续实现
      ElMessage.info('功能开发中')
    }

    // 组件挂载时加载数据
    onMounted(() => {
      loadTasks()
    })

    return {
      tasks,
      editTask,
      importDialogVisible,
      uploadRef,
      fileList,
      handleTaskSubmit,
      handleEditTask,
      handleCancelEdit,
      handleDeleteTask,
      handleImport,
      handleFileChange,
      importTasks,
      handleExportData,
      handleBackup
    }
  }
}
</script>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}

/* 顶部导航区 */
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 70px;
  background-color: #2f5496;
  color: white;
  padding: 0 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.header-left .app-title {
  font-size: 18px;
  margin: 0;
  font-weight: 600;
}

.header-right {
  display: flex;
  gap: 10px;
}

/* 主内容区 */
.main-content {
  display: flex;
  flex: 1;
  overflow: hidden;
}

/* 左侧任务管理区 */
.task-management {
  width: 400px;
  background-color: white;
  border-right: 1px solid #e5e6eb;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 右侧甘特图区 */
.gantt-section {
  flex: 1;
  background-color: #f8f9fa;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.gantt-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background-color: white;
  border-bottom: 1px solid #e5e6eb;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0;
  color: #303133;
}

.view-controls {
  display: flex;
  gap: 10px;
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .task-management {
    width: 350px;
  }
}

@media (max-width: 768px) {
  .main-content {
    flex-direction: column;
  }
  
  .task-management {
    width: 100%;
    height: 300px;
    border-right: none;
    border-bottom: 1px solid #e5e6eb;
  }
}
</style>