# API 文档

## 概述

Local TaskFlow 提供内部 API 用于任务管理和数据操作。所有 API 都在浏览器扩展环境中运行。

## 核心服务

### TaskService

任务管理服务，提供任务的增删改查功能。

#### 方法

##### createTask(input)
创建新任务。

**参数：**
```javascript
{
  title: string,           // 任务标题（必填）
  description: string,     // 任务描述
  status: string,          // 状态：NOT_STARTED, IN_PROGRESS, COMPLETED
  progress: number,        // 进度：0-100
  priority: string,        // 优先级：LOW, MEDIUM, HIGH
  dueDate: string,         // 截止日期（ISO 格式）
  tags: string[]           // 标签数组
}
```

**返回：** Task 对象

**示例：**
```javascript
const task = await taskService.createTask({
  title: '完成项目文档',
  description: '编写项目 README 和 API 文档',
  priority: 'HIGH',
  dueDate: '2026-08-30T00:00:00.000Z'
});
```

##### getTask(taskId)
获取单个任务。

**参数：**
- `taskId`: 任务 ID

**返回：** Task 对象

##### getTasks(filter)
获取任务列表。

**参数：**
```javascript
{
  search: string,          // 搜索关键词
  status: string,          // 状态筛选
  priority: string,        // 优先级筛选
  tags: string[],          // 标签筛选
  overdue: boolean,        // 仅显示逾期任务
  completed: boolean       // 仅显示已完成任务
}
```

**返回：** Task 数组

##### updateTask(taskId, input)
更新任务。

**参数：**
- `taskId`: 任务 ID
- `input`: 更新的数据对象

**返回：** 更新后的 Task 对象

##### deleteTask(taskId)
软删除任务。

**参数：**
- `taskId`: 任务 ID

**返回：** void

##### restoreTask(taskId)
恢复已删除的任务。

**参数：**
- `taskId`: 任务 ID

**返回：** 恢复后的 Task 对象

##### permanentlyDeleteTask(taskId)
彻底删除任务。

**参数：**
- `taskId`: 任务 ID

**返回：** void

##### updateProgress(taskId, progress)
更新任务进度。

**参数：**
- `taskId`: 任务 ID
- `progress`: 进度值（0-100）

**返回：** 更新后的 Task 对象

### CommentService

评论管理服务，提供评论的增删改查功能。

#### 方法

##### addComment(taskId, content)
添加评论。

**参数：**
- `taskId`: 任务 ID
- `content`: 评论内容

**返回：** Comment 对象

##### updateComment(taskId, commentId, content)
更新评论。

**参数：**
- `taskId`: 任务 ID
- `commentId`: 评论 ID
- `content`: 新的评论内容

**返回：** 更新后的 Comment 对象

##### deleteComment(taskId, commentId)
删除评论。

**参数：**
- `taskId`: 任务 ID
- `commentId`: 评论 ID

**返回：** void

##### getComments(taskId)
获取任务的所有评论。

**参数：**
- `taskId`: 任务 ID

**返回：** Comment 数组

### BackupService

备份服务，提供数据导出和导入功能。

#### 方法

##### exportToJson()
导出数据为 JSON 字符串。

**返回：** JSON 字符串

##### downloadJson(filename)
下载 JSON 文件。

**参数：**
- `filename`: 文件名（可选）

**返回：** 文件名

##### validateImportFile(file)
验证导入文件。

**参数：**
- `file`: File 对象

**返回：** 解析后的数据对象

##### importFromJson(data, mode)
导入数据。

**参数：**
- `data`: 导入的数据对象
- `mode`: 导入模式（'merge' 或 'overwrite'）

**返回：** 导入结果对象

### StatisticsService

统计服务，提供数据统计功能。

#### 方法

##### getTaskStatistics()
获取任务统计数据。

**返回：**
```javascript
{
  total: number,           // 总任务数
  completed: number,       // 已完成数
  inProgress: number,      // 进行中数
  notStarted: number,      // 未开始数
  overdue: number,         // 逾期数
  priorityCounts: {        // 优先级分布
    HIGH: number,
    MEDIUM: number,
    LOW: number
  },
  tagCounts: object        // 标签使用频率
}
```

##### getStorageStatistics()
获取存储统计数据。

**返回：**
```javascript
{
  usedBytes: number,       // 已使用字节数
  limit: number,           // 总容量
  usagePercent: number,    // 使用百分比
  status: string,          // 状态：normal, warning, danger, block
  usedFormatted: string,   // 格式化的已使用大小
  limitFormatted: string,  // 格式化的总容量
  percentFormatted: string // 格式化的百分比
}
```

## 数据模型

### Task

```javascript
{
  id: string,              // 任务 ID（UUID）
  title: string,           // 任务标题
  description: string,     // 任务描述
  status: string,          // 状态
  progress: number,        // 进度（0-100）
  priority: string,        // 优先级
  dueDate: string|null,    // 截止日期
  tags: string[],          // 标签数组
  comments: Comment[],     // 评论数组
  createdAt: string,       // 创建时间
  updatedAt: string,       // 更新时间
  completedAt: string|null,// 完成时间
  deletedAt: string|null   // 删除时间
}
```

### Comment

```javascript
{
  id: string,              // 评论 ID（UUID）
  taskId: string,          // 关联任务 ID
  content: string,         // 评论内容
  createdAt: string,       // 创建时间
  updatedAt: string,       // 更新时间
  deletedAt: string|null   // 删除时间
}
```

### UserSettings

```javascript
{
  theme: string,           // 主题：LIGHT, DARK, SYSTEM
  defaultSort: string,     // 默认排序方式
  confirmBeforeDelete: boolean // 删除前确认
}
```

## 常量

### VIEW_TYPES

```javascript
{
  TASK_LIST: 'TASK_LIST',
  TASK_CREATE: 'TASK_CREATE',
  TASK_EDIT: 'TASK_EDIT',
  TASK_DETAIL: 'TASK_DETAIL',
  RECYCLE_BIN: 'RECYCLE_BIN'
}
```

### TASK_STATUS

```javascript
{
  NOT_STARTED: 'NOT_STARTED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED'
}
```

### TASK_PRIORITY

```javascript
{
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH'
}
```

### STORAGE_KEYS

```javascript
{
  META: 'localTaskFlowMeta',
  TASKS: 'localTaskFlowTasks',
  SETTINGS: 'localTaskFlowSettings',
  DRAFT: 'localTaskFlowDraft',
  IMPORT_ROLLBACK: 'localTaskFlowImportRollback',
  IMPORT_STATUS: 'localTaskFlowImportStatus'
}
```

## 错误处理

### 错误代码

```javascript
{
  TASK_NOT_FOUND: 'TASK_NOT_FOUND',
  COMMENT_NOT_FOUND: 'COMMENT_NOT_FOUND',
  INVALID_TASK_TITLE: 'INVALID_TASK_TITLE',
  INVALID_PROGRESS: 'INVALID_PROGRESS',
  INVALID_IMPORT_FILE: 'INVALID_IMPORT_FILE',
  UNSUPPORTED_SCHEMA_VERSION: 'UNSUPPORTED_SCHEMA_VERSION',
  STORAGE_READ_FAILED: 'STORAGE_READ_FAILED',
  STORAGE_WRITE_FAILED: 'STORAGE_WRITE_FAILED',
  STORAGE_QUOTA_EXCEEDED: 'STORAGE_QUOTA_EXCEEDED',
  STORAGE_REVISION_CONFLICT: 'STORAGE_REVISION_CONFLICT',
  IMPORT_INTERRUPTED: 'IMPORT_INTERRUPTED',
  IMPORT_CONFLICT: 'IMPORT_CONFLICT',
  DATA_MIGRATION_FAILED: 'DATA_MIGRATION_FAILED',
  INVALID_DUE_DATE: 'INVALID_DUE_DATE'
}
```

### 错误处理示例

```javascript
try {
  const task = await taskService.createTask({ title: '' });
} catch (error) {
  if (error.code === 'INVALID_TASK_TITLE') {
    console.error('任务标题无效:', error.message);
  }
}
```

## 使用示例

### 创建任务

```javascript
import { taskService } from './services/task-service.js';

const task = await taskService.createTask({
  title: '完成项目文档',
  description: '编写 README 和 API 文档',
  priority: 'HIGH',
  tags: ['文档', '项目']
});

console.log('任务创建成功:', task.id);
```

### 搜索任务

```javascript
const tasks = await taskService.getTasks({
  search: '文档',
  status: 'IN_PROGRESS',
  priority: 'HIGH'
});

console.log('找到任务:', tasks.length);
```

### 添加评论

```javascript
import { commentService } from './services/comment-service.js';

const comment = await commentService.addComment(taskId, '开始编写文档');

console.log('评论添加成功:', comment.id);
```

### 导出数据

```javascript
import { backupService } from './services/backup-service.js';

const filename = await backupService.downloadJson('my-backup.json');

console.log('数据导出成功:', filename);
```

## 注意事项

1. 所有操作都是异步的，需要使用 `async/await`
2. 数据存储在本地，卸载插件可能导致数据丢失
3. 建议定期导出 JSON 备份
4. 导入数据时请确认数据来源可信