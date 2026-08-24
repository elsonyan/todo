# Local TaskFlow

完全本地运行的任务管理 Chrome 插件，支持任务进度、描述和评论。

## 功能特性

- 任务增删改查
- 任务进度管理（0% - 100%）
- 任务描述
- 任务评论
- 搜索与筛选
- 数据导出与导入
- 设置与备份
- 完全本地存储，离线可用

## 安装方法

1. 下载或克隆本项目
2. 打开 Chrome 浏览器，访问 `chrome://extensions/`
3. 开启右上角的"开发者模式"
4. 点击"加载已解压的扩展程序"
5. 选择 `local-taskflow/extension` 目录
6. 在 Chrome 工具栏中固定 Local TaskFlow 图标

## 使用说明

### 创建任务
1. 点击插件图标打开 Popup
2. 点击右上角"+ 新建任务"按钮
3. 填写任务信息（标题为必填项）
4. 点击"保存"按钮

### 管理任务
- 点击任务卡片查看详情
- 使用复选框快速标记完成
- 使用搜索框搜索任务
- 使用筛选标签过滤任务

### 评论功能
- 在任务详情页可以添加评论
- 支持编辑和删除评论

### 数据备份
1. 点击底部"设置"按钮
2. 选择"备份与恢复"
3. 点击"导出数据"按钮
4. 选择保存位置

### 数据恢复
1. 进入设置页面
2. 选择"备份与恢复"
3. 点击"选择文件"选择 JSON 备份文件
4. 选择导入模式（合并或覆盖）
5. 点击"导入数据"按钮

## 技术栈

- Chrome Extension Manifest V3
- 原生 HTML5 + CSS3 + JavaScript ES Modules
- chrome.storage.local 本地存储
- 无远程依赖，完全离线运行

## 项目结构

```
local-taskflow/
├── extension/
│   ├── manifest.json
│   ├── popup.html
│   ├── options.html
│   ├── css/
│   │   ├── common.css
│   │   ├── popup.css
│   │   └── options.css
│   ├── js/
│   │   ├── popup.js
│   │   ├── options.js
│   │   ├── router.js
│   │   ├── constants.js
│   │   ├── i18n.js
│   │   ├── views/
│   │   ├── models/
│   │   ├── services/
│   │   ├── repositories/
│   │   └── utils/
│   └── icons/
├── tests/
├── package.json
└── README.md
```

## 开发说明

### 本地开发
1. 克隆项目
2. 在 Chrome 中加载扩展
3. 修改代码后点击"重新加载"按钮

### 测试
- 在 Chrome 中加载扩展后进行手动测试
- 断开网络验证离线功能
- 检查开发者工具控制台无错误

## 许可证

MIT License