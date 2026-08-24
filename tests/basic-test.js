// 基本功能测试脚本
// 在 Chrome 控制台中运行此脚本来测试插件功能

console.log('Local TaskFlow 基本功能测试');

// 测试存储功能
async function testStorage() {
  console.log('测试存储功能...');
  
  try {
    // 测试写入
    await chrome.storage.local.set({ testKey: 'testValue' });
    
    // 测试读取
    const result = await chrome.storage.local.get('testKey');
    
    if (result.testKey === 'testValue') {
      console.log('✅ 存储读写测试通过');
    } else {
      console.error('❌ 存储读写测试失败');
    }
    
    // 清理测试数据
    await chrome.storage.local.remove('testKey');
    
    console.log('✅ 存储功能测试完成');
  } catch (error) {
    console.error('❌ 存储功能测试失败:', error);
  }
}

// 测试任务服务
async function testTaskService() {
  console.log('测试任务服务...');
  
  try {
    // 动态导入任务服务
    const { taskService } = await import('../js/services/task-service.js');
    
    // 创建测试任务
    const task = await taskService.createTask({
      title: '测试任务',
      description: '这是一个测试任务',
      priority: 'HIGH'
    });
    
    console.log('✅ 任务创建成功:', task.id);
    
    // 获取任务
    const retrievedTask = await taskService.getTask(task.id);
    if (retrievedTask.title === '测试任务') {
      console.log('✅ 任务获取成功');
    } else {
      console.error('❌ 任务获取失败');
    }
    
    // 更新任务
    const updatedTask = await taskService.updateTask(task.id, {
      title: '更新后的测试任务',
      progress: 50
    });
    
    if (updatedTask.title === '更新后的测试任务' && updatedTask.progress === 50) {
      console.log('✅ 任务更新成功');
    } else {
      console.error('❌ 任务更新失败');
    }
    
    // 删除任务
    await taskService.deleteTask(task.id);
    console.log('✅ 任务删除成功');
    
    console.log('✅ 任务服务测试完成');
  } catch (error) {
    console.error('❌ 任务服务测试失败:', error);
  }
}

// 运行测试
async function runTests() {
  console.log('开始测试...\n');
  
  await testStorage();
  console.log('');
  
  await testTaskService();
  console.log('');
  
  console.log('测试完成！');
}

// 如果在 Chrome 扩展环境中运行
if (typeof chrome !== 'undefined' && chrome.storage) {
  runTests();
} else {
  console.log('请在 Chrome 扩展环境中运行此测试');
}