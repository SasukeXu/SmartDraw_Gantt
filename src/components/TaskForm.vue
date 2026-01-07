<template>
  <div class="task-form-container">
    <el-card shadow="hover" class="task-form-card">
      <template #header>
        <div class="card-header">
          <span>{{ editTask ? '编辑任务' : '新增任务' }}</span>
          <el-button 
            v-if="editTask" 
            type="text" 
            size="small" 
            @click="$emit('cancel')"
          >
            取消
          </el-button>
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
</template>

<script>
import { ref, reactive, watch } from 'vue'
import { ElMessage } from 'element-plus'

export default {
  name: 'TaskForm',
  props: {
    editTask: {
      type: Object,
      default: null
    }
  },
  emits: ['submit', 'cancel'],
  setup(props, { emit }) {
    const formRef = ref(null)
    const submitting = ref(false)
    
    // 表单数据
    const formData = reactive({
      name: '',
      startTime: '',
      endTime: '',
      assignee: '',
      progress: 0
    })
    
    // 表单验证规则
    const formRules = {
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
    
    // 监听编辑任务变化，更新表单数据
    watch(
      () => props.editTask,
      (newVal) => {
        if (newVal) {
          Object.assign(formData, newVal)
        } else {
          resetForm()
        }
      },
      { immediate: true, deep: true }
    )
    
    // 重置表单
    const resetForm = () => {
      if (formRef.value) {
        formRef.value.resetFields()
      }
      Object.assign(formData, {
        name: '',
        startTime: '',
        endTime: '',
        assignee: '',
        progress: 0
      })
    }
    
    // 表单提交
    const handleSubmit = async () => {
      if (!formRef.value) return
      
      try {
        submitting.value = true
        
        // 表单验证
        await formRef.value.validate((valid, fields) => {
          if (!valid) {
            ElMessage.error('请检查表单填写是否正确')
            throw new Error('表单验证失败')
          }
        })
        
        // 额外验证：结束时间不能早于开始时间
        if (formData.startTime && formData.endTime) {
          if (new Date(formData.endTime) < new Date(formData.startTime)) {
            ElMessage.error('结束时间不能早于开始时间')
            throw new Error('结束时间不能早于开始时间')
          }
        }
        
        // 提交表单数据
        emit('submit', { ...formData })
        
        // 如果是新增任务，重置表单
        if (!props.editTask) {
          resetForm()
        }
      } catch (error) {
        console.error('表单提交失败:', error)
      } finally {
        submitting.value = false
      }
    }
    
    return {
      formRef,
      formData,
      formRules,
      submitting,
      handleSubmit
    }
  }
}
</script>

<style scoped>
.task-form-container {
  width: 100%;
}

.task-form-card {
  border-radius: 8px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
}

.task-form {
  width: 100%;
}

.form-row {
  display: flex;
  gap: 10px;
}

.progress-slider {
  margin-top: 10px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .form-row {
    flex-direction: column;
    gap: 0;
  }
}
</style>