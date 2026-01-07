<template>
  <div class="task-list-container">
    <el-card shadow="hover" class="task-list-card">
      <template #header>
        <div class="card-header">
          <span>任务列表</span>
          <span class="task-count">({{ tasks.length }} 个任务)</span>
        </div>
      </template>
      
      <div v-if="tasks.length === 0" class="empty-tasks">
        <el-empty description="暂无任务" :image-size="100" />
        <p class="empty-hint">点击上方"新增任务"按钮开始创建任务</p>
      </div>
      
      <el-table
        v-else
        :data="tasks"
        size="small"
        stripe
        border
        highlight-current-row
        class="task-table"
        style="width: 100%"
      >
        <el-table-column prop="name" label="任务名称" min-width="150">
          <template #default="scope">
            <div class="task-name">{{ scope.row.name }}</div>
          </template>
        </el-table-column>
        
        <el-table-column label="时间范围" width="180">
          <template #default="scope">
            <div class="time-range">
              <span class="start-time">{{ scope.row.startTime }}</span>
              <span class="time-separator">至</span>
              <span class="end-time">{{ scope.row.endTime }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="assignee" label="负责人" width="100" />
        
        <el-table-column prop="progress" label="进度" width="120">
          <template #default="scope">
            <div class="progress-container">
              <el-progress
                :percentage="scope.row.progress"
                :stroke-width="8"
                :show-text="false"
              />
              <span class="progress-text">{{ scope.row.progress }}%</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="scope">
            <div class="operation-buttons">
              <el-button
                type="primary"
                size="small"
                circle
                @click="$emit('edit', scope.row)"
                title="编辑"
              >
                <el-icon><EditPen /></el-icon>
              </el-button>
              <el-button
                type="danger"
                size="small"
                circle
                @click="handleDelete(scope.row)"
                title="删除"
              >
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script>
import { Delete, EditPen } from '@element-plus/icons-vue'
import { ElMessageBox } from 'element-plus'

export default {
  name: 'TaskList',
  components: {
    Delete,
    EditPen
  },
  props: {
    tasks: {
      type: Array,
      default: () => []
    }
  },
  emits: ['edit', 'delete'],
  setup(props, { emit }) {
    // 处理删除确认
    const handleDelete = (task) => {
      ElMessageBox.confirm(
        `确定要删除任务"${task.name}"吗？`,
        '删除确认',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      ).then(() => {
        emit('delete', task.id)
      }).catch(() => {
        // 取消删除，不做任何操作
      })
    }
    
    return {
      handleDelete
    }
  }
}
</script>

<style scoped>
.task-list-container {
  width: 100%;
  flex: 1;
  overflow: hidden;
}

.task-list-card {
  height: 100%;
  display: flex;
  flex-direction: column;
  border-radius: 8px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
}

.task-count {
  font-size: 12px;
  color: #909399;
  font-weight: normal;
}

.empty-tasks {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  text-align: center;
}

.empty-hint {
  margin-top: 16px;
  color: #909399;
  font-size: 14px;
}

.task-table {
  flex: 1;
  overflow: auto;
}

.task-name {
  font-weight: 500;
  color: #303133;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.time-range {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #606266;
}

.time-separator {
  color: #c0c4cc;
  margin: 0 2px;
}

.progress-container {
  display: flex;
  align-items: center;
  gap: 8px;
}

.progress-text {
  font-size: 12px;
  color: #606266;
  min-width: 36px;
  text-align: right;
}

.operation-buttons {
  display: flex;
  gap: 4px;
  justify-content: center;
}

/* 滚动条样式 */
.task-table ::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.task-table ::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.task-table ::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.task-table ::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>