// GanttChart组件
const GanttChart = {
  props: {
    tasks: {
      type: Array,
      default: () => []
    }
  },
  template: `
    <div class="gantt-chart-container">
      <el-card shadow="hover" class="gantt-chart-card">
        <div v-if="tasks.length === 0" class="empty-gantt">
          <el-empty description="暂无任务数据" :image-size="100" />
          <p class="empty-hint">请先添加任务，甘特图将自动生成</p>
        </div>
        
        <div v-else class="gantt-wrapper">
          <!-- 甘特图头部 -->
          <div class="gantt-header-row">
            <!-- 任务名称列 -->
            <div class="task-name-column">
              <div class="header-cell task-name-header">任务名称</div>
            </div>
            
            <!-- 时间轴 -->
            <div class="timeline-container">
              <div class="timeline-header" :style="{ width: timelineWidth + 'px' }">
                <div 
                  v-for="date in timelineDates" 
                  :key="date"
                  class="timeline-cell"
                  :style="{ width: dayWidth + 'px' }"
                >
                  <span class="date-text">{{ formatDate(date) }}</span>
                </div>
              </div>
            </div>
          </div>
          
          <!-- 甘特图主体内容 -->
          <div class="gantt-body">
            <!-- 左侧任务名称列表 -->
            <div class="task-name-column">
              <div 
                v-for="task in tasks" 
                :key="task.id"
                class="task-row task-name-row"
              >
                <span class="task-name">{{ task.name }}</span>
              </div>
            </div>
            
            <!-- 右侧甘特图条形图区域 -->
            <div class="gantt-chart-area">
              <div 
                class="gantt-chart" 
                :style="{ width: timelineWidth + 'px', height: tasks.length * rowHeight + 'px' }"
              >
                <!-- 背景网格线 -->
                <div class="grid-lines">
                  <div 
                    v-for="date in timelineDates" 
                    :key="date + '-grid'"
                    class="grid-line"
                    :style="{ left: (timelineDates.indexOf(date) * dayWidth) + 'px' }"
                  ></div>
                </div>
                
                <!-- 任务条形图 -->
                <div 
                  v-for="(task, index) in tasks" 
                  :key="task.id"
                  class="task-bar-container"
                  :style="{ top: index * rowHeight + 'px' }"
                  @mouseenter="showTooltip($event, task)"
                  @mouseleave="hideTooltip"
                >
                  <div 
                    class="task-bar"
                    :style="{
                      left: getTaskLeftPosition(task) + 'px',
                      width: getTaskWidth(task) + 'px'
                    }"
                  >
                    <div 
                      class="task-progress"
                      :style="{
                        width: task.progress + '%'
                      }"
                    ></div>
                    <span class="task-bar-text">{{ task.assignee }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- 甘特图悬浮提示 -->
          <div 
            v-if="tooltipVisible" 
            class="gantt-tooltip"
            :style="{
              left: tooltipPosition.x + 'px',
              top: tooltipPosition.y + 'px'
            }"
          >
            <h4 class="tooltip-title">{{ tooltipData.name }}</h4>
            <div class="tooltip-content">
              <div class="tooltip-item">
                <span class="tooltip-label">负责人：</span>
                <span class="tooltip-value">{{ tooltipData.assignee }}</span>
              </div>
              <div class="tooltip-item">
                <span class="tooltip-label">开始时间：</span>
                <span class="tooltip-value">{{ tooltipData.startTime }}</span>
              </div>
              <div class="tooltip-item">
                <span class="tooltip-label">结束时间：</span>
                <span class="tooltip-value">{{ tooltipData.endTime }}</span>
              </div>
              <div class="tooltip-item">
                <span class="tooltip-label">进度：</span>
                <span class="tooltip-value">{{ tooltipData.progress }}%</span>
              </div>
              <div class="tooltip-item">
                <span class="tooltip-label">持续时间：</span>
                <span class="tooltip-value">{{ getTaskDuration(tooltipData) }} 天</span>
              </div>
            </div>
          </div>
        </div>
    </el-card>
  </div>
  `,
  data() {
    return {
      tooltipVisible: false,
      tooltipPosition: { x: 0, y: 0 },
      tooltipData: {},
      rowHeight: 40, // 每行高度
      dayWidth: 80, // 每天宽度
      taskNameColumnWidth: 200 // 任务名称列宽度
    }
  },
  computed: {
    // 计算所有任务的最早开始时间和最晚结束时间
    dateRange() {
      if (this.tasks.length === 0) return { min: null, max: null }
      
      const startTimes = this.tasks.map(task => new Date(task.startTime))
      const endTimes = this.tasks.map(task => new Date(task.endTime))
      
      return {
        min: new Date(Math.min(...startTimes)),
        max: new Date(Math.max(...endTimes))
      }
    },
    
    // 生成时间轴日期数组
    timelineDates() {
      if (!this.dateRange.min || !this.dateRange.max) return []
      
      const dates = []
      const current = new Date(this.dateRange.min)
      const end = new Date(this.dateRange.max)
      
      while (current <= end) {
        dates.push(current.toISOString().split('T')[0])
        current.setDate(current.getDate() + 1)
      }
      
      return dates
    },
    
    // 计算时间轴总宽度
    timelineWidth() {
      return this.timelineDates.length * this.dayWidth
    }
  },
  methods: {
    // 格式化日期显示
    formatDate(dateStr) {
      const date = new Date(dateStr)
      return `${date.getMonth() + 1}/${date.getDate()}`
    },
    
    // 计算任务条形图左侧位置
    getTaskLeftPosition(task) {
      const taskStart = new Date(task.startTime)
      const timelineStart = new Date(this.timelineDates[0])
      const diffTime = taskStart - timelineStart
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
      return diffDays * this.dayWidth
    },
    
    // 计算任务持续天数
    getTaskDuration(task) {
      const start = new Date(task.startTime)
      const end = new Date(task.endTime)
      const diffTime = end - start
      return Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1
    },
    
    // 计算任务条形图宽度
    getTaskWidth(task) {
      const duration = this.getTaskDuration(task)
      return duration * this.dayWidth
    },
    
    // 显示悬浮提示
    showTooltip(event, task) {
      this.tooltipData = task
      this.tooltipPosition = {
        x: event.clientX + 10,
        y: event.clientY + 10
      }
      this.tooltipVisible = true
    },
    
    // 隐藏悬浮提示
    hideTooltip() {
      this.tooltipVisible = false
    }
  }
}