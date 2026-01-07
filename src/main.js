// 使用CDN提供的全局变量，不需要import
const { createApp } = Vue

// 注册全局组件
const app = createApp(App)
app.component('task-form', TaskForm)
app.component('task-list', TaskList)
app.component('gantt-chart', GanttChart)

// 使用Element Plus
app.use(ElementPlus)

// 挂载应用
app.mount('#app')