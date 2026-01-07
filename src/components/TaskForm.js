// TaskForm组件
const TaskForm = {
  props: {
    editTask: {
      type: Object,
      default: null
    }
  },
  emits: ['submit', 'cancel', 'close'],
  template: `
    <div class="task-form-container">
      <el-card shadow="hover" class="task-form-card">
        <template #header>
          <div class="card-header">
            <span>{{ editTask ? '编辑任务' : '新增任务' }}</span>
            <div class="header-buttons">
              <el-button 
                v-if="editTask" 
                type="text" 
                size="small" 
                @click="$emit('cancel')"
              >
                取消
              </el-button>
              <el-button 
                type="text" 
                size="small" 
                @click="$emit('close')"
              >
                关闭
              </el-button>
            </div>
          </div>
        </template>
        
        <el-form
          ref="formRef"
          :model="formData"
          :rules="formRules"
          label-width="80px"
          size="small"
          class="task-form"
        >
          <el-form-item label="任务名称" prop="name">
            <el-input
              v-model="formData.name"
              placeholder="请输入任务名称"
              clearable
            />
          </el-form-item>
          
          <div class="form-row">
            <el-form-item label="开始时间" prop="startTime">
              <el-date-picker
                v-model="formData.startTime"
                type="date"
                placeholder="选择开始时间"
                value-format="YYYY-MM-DD"
                style="width: 150px"
              />
            </el-form-item>
            
            <el-form-item label="结束时间" prop="endTime">
              <el-date-picker
                v-model="formData.endTime"
                type="date"
                placeholder="选择结束时间"
                value-format="YYYY-MM-DD"
                style="width: 150px"
              />
            </el-form-item>
          </div>
          
          <el-form-item label="负责人" prop="assignee">
            <el-input
              v-model="formData.assignee"
              placeholder="请输入负责人"
              clearable
            />
          </el-form-item>
          
          <el-form-item label="进度" prop="progress">
            <el-input-number
              v-model="formData.progress"
              :min="0"
              :max="100"
              :step="5"
              placeholder="0-100"
              style="width: 100%"
            />
            <div class="progress-slider">
              <el-slider
                v-model="formData.progress"
                :min="0"
                :max="100"
                :step="5"
                show-tooltip
              />
            </div>
          </el-form-item>
          
          <el-form-item>
            <el-button 
              type="primary" 
              @click="handleSubmit" 
              :loading="submitting"
              style="width: 100%"
            >
              {{ editTask ? '保存修改' : '新增任务' }}
            </el-button>
          </el-form-item>
        </el-form>
      </el-card>
    </div>
  `,
  data() {
    return {
      submitting: false,
      formData: {
        name: '',
        startTime: '',
        endTime: '',
        assignee: '',
        progress: 0
      },
      formRules: {
        name: [
          { required: true, message: '请填写任务名称', trigger: 'blur' },
          { min: 1, max: 100, message: '任务名称长度在 1 到 100 个字符', trigger: 'blur' }
        ],
        startTime: [
          { required: true, message: '请选择开始时间', trigger: 'change' }
        ],
        endTime: [
          { required: true, message: '请选择结束时间', trigger: 'change' }
        ],
        assignee: [
          { required: true, message: '请填写负责人', trigger: 'blur' },
          { min: 1, max: 50, message: '负责人长度在 1 到 50 个字符', trigger: 'blur' }
        ],
        progress: [
          { required: true, message: '请设置进度', trigger: 'change' },
          { type: 'number', min: 0, max: 100, message: '进度范围为 0-100', trigger: 'change' }
        ]
      }
    }
  },
  watch: {
    editTask: {
      handler(newVal) {
        if (newVal) {
          this.formData = { ...newVal }
        } else {
          this.resetForm()
        }
      },
      immediate: true,
      deep: true
    }
  },
  methods: {
    resetForm() {
      this.formData = {
        name: '',
        startTime: '',
        endTime: '',
        assignee: '',
        progress: 0
      }
      if (this.$refs.formRef) {
        this.$refs.formRef.resetFields()
      }
    },
    handleSubmit() {
      if (!this.$refs.formRef) return
      
      this.submitting = true
      
      this.$refs.formRef.validate((valid, fields) => {
        if (valid) {
          // 额外验证：结束时间不能早于开始时间
          if (this.formData.startTime && this.formData.endTime) {
            if (new Date(this.formData.endTime) < new Date(this.formData.startTime)) {
              ElementPlus.ElMessage.error('结束时间不能早于开始时间')
              this.submitting = false
              return
            }
          }
          
          // 提交表单数据
          this.$emit('submit', { ...this.formData })
          
          // 如果是新增任务，重置表单
          if (!this.editTask) {
            this.resetForm()
          }
        } else {
          ElementPlus.ElMessage.error('请检查表单填写是否正确')
        }
        this.submitting = false
      })
    }
  }
}