# 贡献指南

感谢您对 Local TaskFlow 的关注！本文档将帮助您开始贡献代码。

## 开发环境

### 前提条件
- Chrome 浏览器（版本 92 或更高）
- 文本编辑器（推荐 VS Code）
- Git

### 设置开发环境
1. 克隆项目
   ```bash
   git clone <repository-url>
   cd local-taskflow
   ```

2. 在 Chrome 中加载扩展
   - 打开 `chrome://extensions/`
   - 开启"开发者模式"
   - 点击"加载已解压的扩展程序"
   - 选择 `extension` 目录

3. 开始开发
   - 修改代码后，在扩展管理页面点击"重新加载"按钮
   - 刷新 Popup 或 Options 页面查看更改

## 项目结构

```
local-taskflow/
├── extension/           # 扩展主目录
│   ├── manifest.json    # 扩展配置文件
│   ├── popup.html       # Popup 页面
│   ├── options.html     # 设置页面
│   ├── css/             # 样式文件
│   ├── js/              # JavaScript 文件
│   │   ├── views/       # 视图组件
│   │   ├── models/      # 数据模型
│   │   ├── services/    # 业务服务
│   │   ├── repositories/# 数据存储
│   │   └── utils/       # 工具函数
│   └── icons/           # 图标文件
├── tests/               # 测试文件
├── package.json         # 项目配置
└── README.md            # 项目说明
```

## 开发规范

### 代码风格
- 使用 ES6+ 语法
- 使用 2 个空格缩进
- 使用单引号字符串
- 使用模板字符串
- 避免使用 `var`，使用 `const` 和 `let`

### 命名规范
- 文件名：使用 kebab-case（如 `task-service.js`）
- 类名：使用 PascalCase（如 `TaskService`）
- 函数名：使用 camelCase（如 `createTask`）
- 常量：使用 UPPER_SNAKE_CASE（如 `TASK_STATUS`）

### 提交规范
使用 [Conventional Commits](https://www.conventionalcommits.org/) 规范：

- `feat:` 新功能
- `fix:` 修复 bug
- `docs:` 文档更新
- `style:` 代码格式调整
- `refactor:` 代码重构
- `test:` 测试相关
- `chore:` 构建/工具相关

示例：
```
feat: 添加任务评论功能
fix: 修复任务进度显示错误
docs: 更新 README 安装说明
```

## 功能开发流程

### 1. 创建功能分支
```bash
git checkout -b feature/your-feature-name
```

### 2. 开发功能
- 遵循项目结构
- 编写清晰的代码
- 添加必要的注释

### 3. 测试
- 在 Chrome 中加载扩展进行手动测试
- 确保所有功能正常工作
- 测试边界情况

### 4. 提交代码
```bash
git add .
git commit -m "feat: 添加你的功能描述"
```

### 5. 推送分支
```bash
git push origin feature/your-feature-name
```

### 6. 创建 Pull Request
- 提供清晰的描述
- 说明测试情况
- 关联相关 Issue

## 报告问题

### Bug 报告
请提供：
- 问题描述
- 复现步骤
- 期望行为
- 实际行为
- Chrome 版本
- 操作系统

### 功能请求
请提供：
- 功能描述
- 使用场景
- 期望行为

## 行为准则

- 尊重所有贡献者
- 接受建设性批评
- 专注于对社区最有利的事情
- 对其他社区成员表示同理心

## 许可证

贡献即表示您同意您的代码在 MIT 许可证下发布。