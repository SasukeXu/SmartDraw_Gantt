<template>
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
</template>

<script>
import { ref, computed, watch } from 'vue'

export default {
  name: 'GanttChart',
  props: {
    tasks: {
      type: Array,
      default: () => []
    }
  },
  setup(props) {
    // 悬浮提示相关
    const tooltipVisible = ref(false)
    const tooltipPosition = ref({ x: 0, y: 0 })
    const tooltipData = ref({})
    
    // 甘特图配置
    const rowHeight = 40 // 每行高度
    const dayWidth = 80 // 每天宽度
    const taskNameColumnWidth = 200 // 任务名称列宽度
    
    // 计算所有任务的最早开始时间和最晚结束时间
    const dateRange = computed(() => {
      if (props.tasks.length === 0) return { min: null, max: null }
      
      const startTimes = props.tasks.map(task => new Date(task.startTime))
      const endTimes = props.tasks.map(task => new Date(task.endTime))
      
      return {
        min: new Date(Math.min(...startTimes)),
        max: new Date(Math.max(...endTimes))
      }
    })
    
    // 生成时间轴日期数组
    const timelineDates = computed(() => {
      if (!dateRange.value.min || !dateRange.value.max) return []
      
      const dates = []
      const current = new Date(dateRange.value.min)
      const end = new Date(dateRange.value.max)
      
      while (current <= end) {
        dates.push(current.toISOString().split('T')[0])
        current.setDate(current.getDate() + 1)
      }
      
      return dates
    })
    
    // 计算时间轴总宽度
    const timelineWidth = computed(() => {
      return timelineDates.value.length * dayWidth
    })
    
    // 格式化日期显示
    const formatDate = (dateStr) => {
      const date = new Date(dateStr)
      return `${date.getMonth() + 1}/${date.getDate()}`
    }
    
    // 计算任务条形图左侧位置
    const getTaskLeftPosition = (task) => {
      const taskStart = new Date(task.startTime)
      const timelineStart = new Date(timelineDates.value[0])
      const daysDiff = Math.floor((taskStart - timelineStart) / (1000 * 60 * 60 * 24))
      return daysDiff * dayWidth
    }
    
    // 计算任务持续天数
    const getTaskDuration = (task) => {
      const start = new Date(task.startTime)
      const end = new Date(task.endTime)
      return Math.floor((end - start) / (1000 * 60 * 60 * 24)) + 1
    }
    
    // 计算任务条形图宽度
    const getTaskWidth = (task) => {
      const duration = getTaskDuration(task)
      return duration * dayWidth
    }
    
    // 显示悬浮提示
    const showTooltip = (event, task) => {
      tooltipData.value = task
      tooltipPosition.value = {
        x: event.clientX + 10,
        y: event.clientY + 10
      }
      tooltipVisible.value = true
    }
    
    // 隐藏悬浮提示
    const hideTooltip = () => {
      tooltipVisible.value = false
    }
    
    return {
      rowHeight,
      dayWidth,
      taskNameColumnWidth,
      timelineDates,
      timelineWidth,
      tooltipVisible,
      tooltipPosition,
      tooltipData,
      formatDate,
      getTaskLeftPosition,
      getTaskWidth,
      getTaskDuration,
      showTooltip,
      hideTooltip
    }
  }
}
</script>

<style scoped>
.gantt-chart-container {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.gantt-chart-card {
  height: 100%;
  display: flex;
  flex-direction: column;
  border-radius: 8px;
}

.empty-gantt {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
}

.empty-hint {
  margin-top: 16px;
  color: #909399;
  font-size: 14px;
}

.gantt-wrapper {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

/* 甘特图头部 */
.gantt-header-row {
  display: flex;
  border-bottom: 1px solid #e5e6eb;
  background-color: #fafafa;
}

/* 任务名称列 */
.task-name-column {
  width: 200px;
  min-width: 200px;
  border-right: 1px solid #e5e6eb;
}

.header-cell {
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  padding: 0 10px;
  border-bottom: 1px solid #e5e6eb;
  background-color: #fafafa;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.task-name-header {
  justify-content: flex-start;
}

/* 时间轴容器 */
.timeline-container {
  flex: 1;
  overflow-x: auto;
}

.timeline-header {
  display: flex;
  border-bottom: 1px solid #e5e6eb;
}

.timeline-cell {
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #606266;
  border-right: 1px solid #e5e6eb;
  background-color: #fafafa;
  min-width: 80px;
}

.date-text {
  writing-mode: vertical-rl;
  text-orientation: mixed;
  transform: rotate(180deg);
  white-space: nowrap;
}

/* 甘特图主体 */
.gantt-body {
  display: flex;
  flex: 1;
  overflow: auto;
}

.task-name-row {
  height: 40px;
  display: flex;
  align-items: center;
  padding: 0 10px;
  border-bottom: 1px solid #e5e6eb;
  background-color: white;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 甘特图区域 */
.gantt-chart-area {
  flex: 1;
  overflow-x: auto;
  background-color: #fafafa;
}

.gantt-chart {
  position: relative;
  background-color: white;
}

/* 网格线 */
.grid-lines {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

.grid-line {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 1px;
  background-color: #e5e6eb;
}

/* 任务条形图容器 */
.task-bar-container {
  position: absolute;
  left: 0;
  right: 0;
  height: 40px;
  display: flex;
  align-items: center;
  padding: 0 4px;
  box-sizing: border-box;
}

/* 任务条形图 */
.task-bar {
  position: relative;
  height: 28px;
  background-color: #5cadff;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.task-bar:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

/* 任务进度条 */
.task-progress {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  background-color: #409eff;
  transition: width 0.3s ease;
}

/* 任务条形图文字 */
.task-bar-text {
  position: relative;
  z-index: 1;
  color: white;
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  padding: 0 8px;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

/* 悬浮提示 */
.gantt-tooltip {
  position: fixed;
  background-color: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 12px;
  border-radius: 6px;
  font-size: 12px;
  z-index: 1000;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  pointer-events: none;
  max-width: 250px;
}

.tooltip-title {
  font-size: 14px;
  font-weight: 600;
  margin: 0 0 8px 0;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
}

.tooltip-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.tooltip-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.tooltip-label {
  color: #b0b0b0;
  margin-right: 8px;
}

.tooltip-value {
  font-weight: 500;
  text-align: right;
}

/* 滚动条样式 */
.timeline-container::-webkit-scrollbar,
.gantt-body::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.timeline-container::-webkit-scrollbar-track,
.gantt-body::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.timeline-container::-webkit-scrollbar-thumb,
.gantt-body::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.timeline-container::-webkit-scrollbar-thumb:hover,
.gantt-body::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>