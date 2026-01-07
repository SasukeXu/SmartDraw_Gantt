// TaskList组件
const TaskList = {
  props: {
    tasks: {
      type: Array,
      default: () => []
    }
  },
  emits: ['edit', 'delete', 'add'],
  template: `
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
          <!-- 表格列定义 -->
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
          
          <el-table-column label="操作" width="120" fixed="right">
            <template #default="scope">
              <div class="operation-buttons">
                <el-button
                  type="primary"
                  size="small"
                  @click="$emit('edit', scope.row)"
                  title="编辑"
                >
                  编辑
                </el-button>
                <el-button
                  type="danger"
                  size="small"
                  @click="handleDelete(scope.row)"
                  title="删除"
                >
                  删除
                </el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
        
        <!-- 添加任务按钮 -->
        <div class="add-task-container">
          <el-button
            type="primary"
            size="large"
            round
            class="add-task-button"
            @click="$emit('add')"
          >
            + 新增任务
          </el-button>
        </div>
      </el-card>
    </div>
  `,
  methods: {
    handleDelete(task) {
      ElementPlus.ElMessageBox.confirm(
        `确定要删除任务"${task.name}"吗？`,
        '删除确认',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      ).then(() => {
        this.$emit('delete', task.id)
      }).catch(() => {
        // 取消删除，不做任何操作
      })
    }
  }
}