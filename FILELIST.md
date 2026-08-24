# 项目文件列表

## 项目根目录

| 文件名 | 类型 | 说明 |
|--------|------|------|
| README.md | 文档 | 项目说明文档 |
| QUICKSTART.md | 文档 | 快速开始指南 |
| CONTRIBUTING.md | 文档 | 贡献指南 |
| CHANGELOG.md | 文档 | 变更日志 |
| RELEASE.md | 文档 | 发布说明 |
| SECURITY.md | 文档 | 安全说明 |
| PERFORMANCE.md | 文档 | 性能说明 |
| API.md | 文档 | API 文档 |
| TROUBLESHOOTING.md | 文档 | 故障排除指南 |
| CHECKLIST.md | 文档 | 代码审查清单 |
| CONTRIBUTORS.md | 文档 | 贡献者名单 |
| CODE_OF_CONDUCT.md | 文档 | 行为准则 |
| SUMMARY.md | 文档 | 项目总结 |
| STATISTICS.md | 文档 | 项目统计 |
| ROADMAP.md | 文档 | 项目路线图 |
| FILELIST.md | 文档 | 文件列表 |
| LICENSE | 文档 | 许可证 |
| package.json | 配置 | 项目配置文件 |
| build.js | 脚本 | 构建脚本 |
| run-tests.js | 脚本 | 测试运行脚本 |
| generate-icons.js | 脚本 | 图标生成脚本 |

## extension/ 目录

### 根目录文件
| 文件名 | 类型 | 说明 |
|--------|------|------|
| manifest.json | 配置 | 扩展配置文件 |
| popup.html | HTML | Popup 页面 |
| options.html | HTML | 设置页面 |

### css/ 目录
| 文件名 | 类型 | 说明 |
|--------|------|------|
| common.css | CSS | 通用样式和变量 |
| popup.css | CSS | Popup 页面样式 |
| options.css | CSS | 设置页面样式 |

### icons/ 目录
| 文件名 | 类型 | 说明 |
|--------|------|------|
| icon.svg | 图标 | SVG 源文件 |
| icon16.png | 图标 | 16x16 图标 |
| icon32.png | 图标 | 32x32 图标 |
| icon48.png | 图标 | 48x48 图标 |
| icon128.png | 图标 | 128x128 图标 |

### js/ 根目录文件
| 文件名 | 类型 | 说明 |
|--------|------|------|
| popup.js | JavaScript | Popup 主入口 |
| options.js | JavaScript | 设置页面主入口 |
| router.js | JavaScript | 路由管理 |
| constants.js | JavaScript | 常量定义 |
| i18n.js | JavaScript | 国际化支持 |

### js/views/ 目录
| 文件名 | 类型 | 说明 |
|--------|------|------|
| task-list-view.js | JavaScript | 任务列表视图 |
| task-form-view.js | JavaScript | 任务表单视图 |
| task-detail-view.js | JavaScript | 任务详情视图 |
| comments-view.js | JavaScript | 评论视图 |
| recycle-bin-view.js | JavaScript | 回收站视图 |

### js/models/ 目录
| 文件名 | 类型 | 说明 |
|--------|------|------|
| task.js | JavaScript | 任务数据模型 |
| comment.js | JavaScript | 评论数据模型 |

### js/services/ 目录
| 文件名 | 类型 | 说明 |
|--------|------|------|
| task-service.js | JavaScript | 任务服务 |
| comment-service.js | JavaScript | 评论服务 |
| backup-service.js | JavaScript | 备份服务 |
| draft-service.js | JavaScript | 草稿服务 |
| statistics-service.js | JavaScript | 统计服务 |
| validation-service.js | JavaScript | 验证服务 |

### js/repositories/ 目录
| 文件名 | 类型 | 说明 |
|--------|------|------|
| storage-repository.js | JavaScript | 存储仓储 |

### js/utils/ 目录
| 文件名 | 类型 | 说明 |
|--------|------|------|
| date-utils.js | JavaScript | 日期工具 |
| dom-utils.js | JavaScript | DOM 工具 |
| error-utils.js | JavaScript | 错误工具 |
| id-utils.js | JavaScript | ID 工具 |

## tests/ 目录

| 文件名 | 类型 | 说明 |
|--------|------|------|
| basic-test.js | JavaScript | 基本功能测试 |
| test.html | HTML | 测试页面 |

## 文件统计

| 目录 | 文件数 | 说明 |
|------|--------|------|
| 根目录 | 21 | 项目配置和文档 |
| extension/ | 3 | 扩展入口文件 |
| extension/css/ | 3 | 样式文件 |
| extension/icons/ | 5 | 图标文件 |
| extension/js/ | 5 | JavaScript 入口 |
| extension/js/views/ | 5 | 视图组件 |
| extension/js/models/ | 2 | 数据模型 |
| extension/js/services/ | 6 | 业务服务 |
| extension/js/repositories/ | 1 | 数据存储 |
| extension/js/utils/ | 4 | 工具函数 |
| tests/ | 2 | 测试文件 |
| **总计** | **57** | |

## 文件大小

| 类型 | 总大小 | 平均大小 |
|------|--------|----------|
| JavaScript | ~150KB | ~6.5KB |
| CSS | ~30KB | ~10KB |
| HTML | ~5KB | ~2.5KB |
| 文档 | ~50KB | ~3KB |
| 图标 | ~2KB | ~0.4KB |
| **总计** | **~237KB** | |

## 代码行数

| 类型 | 行数 |
|------|------|
| JavaScript | 4,500+ |
| CSS | 1,200+ |
| HTML | 100+ |
| Markdown | 2,300+ |
| **总计** | **8,100+** |

---

*文件列表会随着项目发展持续更新。*
*最后更新：2026-08-24*