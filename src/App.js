// App组件
const App = {
  template: `
    <div class="app-container">
      <!-- 顶部导航栏 -->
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
        <!-- 甘特图容器 -->
        <section class="gantt-container">
          <!-- 新增任务表单 - 仅在showAddTaskForm为true或编辑任务时显示 -->
          <task-form 
            v-if="showAddTaskForm || editTask" 
            :edit-task="editTask" 
            @submit="handleTaskSubmit" 
            @cancel="handleCancelEdit"
            @close="showAddTaskForm = false"
          />

          <!-- 甘特图头部 -->
          <div class="gantt-header">
            <h2 class="section-title">甘特图</h2>
            <div class="view-controls">
              <el-button type="primary" @click="setViewMode('day')" :class="{ active: viewMode === 'day' }">按天显示</el-button>
              <el-button @click="setViewMode('week')" :class="{ active: viewMode === 'week' }">按周显示</el-button>
              <el-button @click="setViewMode('month')" :class="{ active: viewMode === 'month' }">按月显示</el-button>
            </div>
          </div>

          <!-- 甘特图表格 -->
          <div class="gantt-table">
            <!-- 甘特图表格头部 -->
          <div class="gantt-table-header">
            <!-- 父任务列头部 -->
            <div class="parent-task-header">父任务</div>
            
            <!-- 任务名称列头部 -->
            <div class="task-name-header">任务名称</div>
            
            <!-- 时间轴头部 -->
            <div class="timeline-header">
              <div 
                v-for="date in timelineDates" 
                :key="date"
                class="timeline-header-cell"
              >
                {{ formatDateHeader(date) }}
              </div>
            </div>
          </div>

          <!-- 甘特图表格主体 -->
          <div class="gantt-table-body">
            <!-- 父任务列 -->
            <div class="parent-task-column">
              <div 
                v-for="task in tasks" 
                :key="task.id"
                class="parent-task-row"
              >
                <div class="parent-task">{{ task.parentTask || '-' }}</div>
              </div>
            </div>
            
            <!-- 任务名称列 -->
            <div class="task-name-column">
              <div 
                v-for="task in tasks" 
                :key="task.id"
                class="task-name-row"
              >
                <div class="task-name">{{ task.name }}</div>
              </div>
            </div>

            <!-- 甘特图区域 -->
            <div class="gantt-chart-area">
              <!-- 甘特图行 -->
              <div 
                v-for="(task, index) in tasks" 
                :key="task.id"
                class="gantt-chart-row"
              >
                <div class="gantt-chart-timeline">
                  <!-- 甘特图背景网格 -->
                  <div class="gantt-grid">
                    <div 
                      v-for="(date, gridIndex) in timelineDates" 
                      :key="gridIndex"
                      class="gantt-grid-line"
                    ></div>
                  </div>
                  <!-- 任务条 -->
                  <div 
                    class="gantt-task-bar"
                    :style="{
                      left: getTaskLeftPosition(task) + 'px',
                      width: getTaskWidth(task) + 'px'
                    }"
                    @click="handleEditTask(task)"
                  ></div>
                </div>
              </div>
            </div>
          </div>
          </div>

          <!-- 添加任务按钮 -->
          <div class="add-task-container">
            <el-button 
              type="primary" 
              class="add-task-button"
              @click="showAddTaskForm = true"
            >
              + 新增任务
            </el-button>
          </div>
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
  `,
  data() {
    return {
      tasks: [],
      editTask: null,
      showAddTaskForm: false,
      importDialogVisible: false,
      uploadRef: null,
      fileList: [],
      viewMode: 'day', // 默认按天显示
      dayWidth: 40, // 每天宽度（像素）
      startDate: new Date(new Date().setDate(new Date().getDate() - 10)), // 开始日期，默认显示过去10天
      endDate: new Date(new Date().setDate(new Date().getDate() + 20)) // 结束日期，默认显示未来20天
    }
  },
  mounted() {
    this.loadTasks()
  },
  computed: {
    // 计算所有任务的最早开始时间和最晚结束时间
    dateRange() {
      if (this.tasks.length === 0) return { min: this.startDate, max: this.endDate }
      
      const startTimes = this.tasks.map(task => new Date(task.start))
      const endTimes = this.tasks.map(task => new Date(task.end))
      
      return {
        min: new Date(Math.min(...startTimes, this.startDate)),
        max: new Date(Math.max(...endTimes, this.endDate))
      }
    },
    
    // 生成时间轴日期数组
    timelineDates() {
      return this.generateTimelineDates()
    }
  },
  methods: {
    // 设置视图模式
    setViewMode(mode) {
      this.viewMode = mode
    },
    
    // 生成时间轴日期数组
    generateTimelineDates() {
      const dates = []
      const current = new Date(this.dateRange.min)
      const end = new Date(this.dateRange.max)
      
      while (current <= end) {
        dates.push(new Date(current))
        current.setDate(current.getDate() + 1)
      }
      
      return dates
    },
    
    // 格式化日期头部显示
    formatDateHeader(date) {
      return date.getDate()
    },
    
    // 计算任务条的左侧位置
    getTaskLeftPosition(task) {
      const taskStart = new Date(task.start)
      const timelineStart = new Date(this.dateRange.min)
      const diffTime = taskStart - timelineStart
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
      return diffDays * this.dayWidth
    },
    
    // 计算任务条的宽度
    getTaskWidth(task) {
      const start = new Date(task.start)
      const end = new Date(task.end)
      const diffTime = end - start
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1
      return diffDays * this.dayWidth
    },
    
    // 加载本地存储的任务数据
    async loadTasks() {
      const savedTasks = await window.storageUtils.getTasks()
      if (savedTasks && savedTasks.length > 0) {
        this.tasks = savedTasks
      }
    },

    // 保存任务数据到本地存储
    async saveTasksData() {
      await window.storageUtils.saveTasks(this.tasks)
    },

    // 处理任务提交（新增或编辑）
    async handleTaskSubmit(taskData) {
      if (this.editTask) {
        // 编辑任务：替换原有任务
        const index = this.tasks.findIndex(task => task.id === this.editTask.id)
        if (index !== -1) {
          this.tasks[index] = { ...taskData, id: this.editTask.id }
        }
        this.editTask = null
        ElementPlus.ElMessage.success('任务编辑成功')
      } else {
        // 新增任务：生成唯一ID
        const newTask = {
          ...taskData,
          id: Date.now().toString(),
          createdAt: new Date().toISOString()
        }
        this.tasks.push(newTask)
        ElementPlus.ElMessage.success('任务新增成功')
      }
      await this.saveTasksData()
    },

    // 处理任务编辑
    handleEditTask(task) {
      this.editTask = { ...task }
    },

    // 处理取消编辑
    handleCancelEdit() {
      this.editTask = null
    },

    // 处理任务删除
    async handleDeleteTask(taskId) {
      this.tasks = this.tasks.filter(task => task.id !== taskId)
      await this.saveTasksData()
      ElementPlus.ElMessage.success('任务删除成功')
    },

    // 处理导入Excel
    handleImport() {
      this.importDialogVisible = true
    },

    // 处理文件选择
    handleFileChange(file) {
      this.fileList = [file]
    },

    // 导入任务数据
    async importTasks() {
      if (this.fileList.length === 0) {
        ElementPlus.ElMessage.warning('请先选择文件')
        return
      }
      
      const file = this.fileList[0]
      try {
        const importedTasks = await window.ganttUtils.importFromExcel(file)
        this.tasks = [...this.tasks, ...importedTasks]
        await this.saveTasksData()
        ElementPlus.ElMessage.success(`成功导入 ${importedTasks.length} 个任务`)
        this.importDialogVisible = false
        this.fileList = []
      } catch (error) {
        ElementPlus.ElMessage.error(`导入失败：${error.message}`)
      }
    },

    // 导出任务数据
    handleExportData() {
      if (this.tasks.length === 0) {
        ElementPlus.ElMessage.warning('暂无任务数据可导出')
        return
      }
      window.ganttUtils.exportToExcel(this.tasks)
      ElementPlus.ElMessage.success('任务数据导出成功')
    },

    // 备份数据
    async handleBackup() {
      try {
        await window.storageUtils.saveBackup({
          tasks: this.tasks,
          backupName: `备份_${new Date().toISOString().split('T')[0]}`
        })
        ElementPlus.ElMessage.success('数据备份成功')
      } catch (error) {
        ElementPlus.ElMessage.error('数据备份失败')
        console.error('备份失败:', error)
      }
    }
  }
}