1. **分析问题**：通过 CDN 引入 Element Plus 时，`ElMessage` 和 `ElMessageBox` 不是全局变量，而是 `ElementPlus` 对象的属性，因此直接使用会导致 `ReferenceError`。

2. **修复方案**：将所有直接使用 `ElMessage` 和 `ElMessageBox` 的地方改为通过 `ElementPlus` 命名空间访问。

3. **修改文件**：

   * `src/components/TaskForm.js`：将第175行和189行的 `ElMessage` 改为 `ElementPlus.ElMessage`

   * `src/components/TaskList.js`：将第94行的 `ElMessageBox` 改为 `ElementPlus.ElMessageBox`

   * `src/App.js`：将所有9处 `ElMessage` 改为 `ElementPlus.ElMessage`

4. **验证方法**：修改后重启开发服务器，检查浏览器控制台是否还有

