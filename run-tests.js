const fs = require('fs');
const path = require('path');

// 测试配置
const config = {
  extensionDir: path.join(__dirname, 'extension'),
  testDir: path.join(__dirname, 'tests')
};

// 检查文件是否存在
function checkFileExists(filePath) {
  return fs.existsSync(filePath);
}

// 检查目录结构
function checkDirectoryStructure() {
  console.log('检查目录结构...\n');
  
  const requiredFiles = [
    'manifest.json',
    'popup.html',
    'options.html',
    'css/common.css',
    'css/popup.css',
    'css/options.css',
    'js/popup.js',
    'js/options.js',
    'js/router.js',
    'js/constants.js',
    'js/i18n.js',
    'js/views/task-list-view.js',
    'js/views/task-form-view.js',
    'js/views/task-detail-view.js',
    'js/views/comments-view.js',
    'js/views/recycle-bin-view.js',
    'js/models/task.js',
    'js/models/comment.js',
    'js/services/task-service.js',
    'js/services/comment-service.js',
    'js/services/backup-service.js',
    'js/services/draft-service.js',
    'js/services/statistics-service.js',
    'js/services/validation-service.js',
    'js/repositories/storage-repository.js',
    'js/utils/date-utils.js',
    'js/utils/dom-utils.js',
    'js/utils/error-utils.js',
    'js/utils/id-utils.js',
    'icons/icon16.png',
    'icons/icon32.png',
    'icons/icon48.png',
    'icons/icon128.png'
  ];
  
  let allFilesExist = true;
  
  requiredFiles.forEach(file => {
    const filePath = path.join(config.extensionDir, file);
    const exists = checkFileExists(filePath);
    
    if (exists) {
      console.log(`✅ ${file}`);
    } else {
      console.log(`❌ ${file} - 文件缺失`);
      allFilesExist = false;
    }
  });
  
  console.log('');
  return allFilesExist;
}

// 检查 manifest.json
function checkManifest() {
  console.log('检查 manifest.json...\n');
  
  const manifestPath = path.join(config.extensionDir, 'manifest.json');
  
  if (!checkFileExists(manifestPath)) {
    console.log('❌ manifest.json 文件不存在');
    return false;
  }
  
  try {
    const manifestContent = fs.readFileSync(manifestPath, 'utf8');
    const manifest = JSON.parse(manifestContent);
    
    // 检查必要字段
    const requiredFields = [
      'manifest_version',
      'name',
      'version',
      'permissions',
      'action',
      'icons'
    ];
    
    let allFieldsExist = true;
    
    requiredFields.forEach(field => {
      if (manifest[field]) {
        console.log(`✅ ${field}: ${JSON.stringify(manifest[field]).substring(0, 50)}...`);
      } else {
        console.log(`❌ ${field} - 字段缺失`);
        allFieldsExist = false;
      }
    });
    
    // 检查权限
    if (manifest.permissions && manifest.permissions.includes('storage')) {
      console.log('✅ storage 权限已声明');
    } else {
      console.log('❌ storage 权限未声明');
      allFieldsExist = false;
    }
    
    // 检查 Manifest V3
    if (manifest.manifest_version === 3) {
      console.log('✅ 使用 Manifest V3');
    } else {
      console.log('❌ 未使用 Manifest V3');
      allFieldsExist = false;
    }
    
    console.log('');
    return allFieldsExist;
  } catch (error) {
    console.log('❌ manifest.json 解析失败:', error.message);
    return false;
  }
}

// 检查 JavaScript 语法（简单检查）
function checkJavaScriptSyntax() {
  console.log('检查 JavaScript 语法...\n');
  
  const jsFiles = [
    'js/popup.js',
    'js/options.js',
    'js/router.js',
    'js/constants.js',
    'js/i18n.js'
  ];
  
  let allSyntaxValid = true;
  
  jsFiles.forEach(file => {
    const filePath = path.join(config.extensionDir, file);
    
    if (!checkFileExists(filePath)) {
      console.log(`❌ ${file} - 文件不存在`);
      allSyntaxValid = false;
      return;
    }
    
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      
      // 简单检查：是否有未闭合的括号
      const openBraces = (content.match(/{/g) || []).length;
      const closeBraces = (content.match(/}/g) || []).length;
      
      if (openBraces === closeBraces) {
        console.log(`✅ ${file} - 括号匹配`);
      } else {
        console.log(`❌ ${file} - 括号不匹配 (${openBraces} vs ${closeBraces})`);
        allSyntaxValid = false;
      }
      
      // 检查是否有 import 语句
      if (content.includes('import ')) {
        console.log(`✅ ${file} - 包含 ES6 import 语句`);
      }
    } catch (error) {
      console.log(`❌ ${file} - 读取失败: ${error.message}`);
      allSyntaxValid = false;
    }
  });
  
  console.log('');
  return allSyntaxValid;
}

// 检查 CSS 文件
function checkCSSFiles() {
  console.log('检查 CSS 文件...\n');
  
  const cssFiles = [
    'css/common.css',
    'css/popup.css',
    'css/options.css'
  ];
  
  let allCSSValid = true;
  
  cssFiles.forEach(file => {
    const filePath = path.join(config.extensionDir, file);
    
    if (!checkFileExists(filePath)) {
      console.log(`❌ ${file} - 文件不存在`);
      allCSSValid = false;
      return;
    }
    
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      
      // 简单检查：是否有未闭合的花括号
      const openBraces = (content.match(/{/g) || []).length;
      const closeBraces = (content.match(/}/g) || []).length;
      
      if (openBraces === closeBraces) {
        console.log(`✅ ${file} - 花括号匹配`);
      } else {
        console.log(`❌ ${file} - 花括号不匹配 (${openBraces} vs ${closeBraces})`);
        allCSSValid = false;
      }
    } catch (error) {
      console.log(`❌ ${file} - 读取失败: ${error.message}`);
      allCSSValid = false;
    }
  });
  
  console.log('');
  return allCSSValid;
}

// 检查图标文件
function checkIconFiles() {
  console.log('检查图标文件...\n');
  
  const iconFiles = [
    'icons/icon16.png',
    'icons/icon32.png',
    'icons/icon48.png',
    'icons/icon128.png'
  ];
  
  let allIconsExist = true;
  
  iconFiles.forEach(file => {
    const filePath = path.join(config.extensionDir, file);
    
    if (checkFileExists(filePath)) {
      const stats = fs.statSync(filePath);
      console.log(`✅ ${file} - ${stats.size} bytes`);
    } else {
      console.log(`❌ ${file} - 文件不存在`);
      allIconsExist = false;
    }
  });
  
  console.log('');
  return allIconsExist;
}

// 运行所有检查
function runAllChecks() {
  console.log('Local TaskFlow 项目检查\n');
  console.log('='.repeat(50) + '\n');
  
  const results = {
    directory: checkDirectoryStructure(),
    manifest: checkManifest(),
    javascript: checkJavaScriptSyntax(),
    css: checkCSSFiles(),
    icons: checkIconFiles()
  };
  
  console.log('='.repeat(50) + '\n');
  console.log('检查结果汇总:\n');
  
  Object.entries(results).forEach(([check, passed]) => {
    console.log(`${passed ? '✅' : '❌'} ${check}`);
  });
  
  const allPassed = Object.values(results).every(Boolean);
  
  console.log('');
  console.log('='.repeat(50) + '\n');
  
  if (allPassed) {
    console.log('🎉 所有检查通过！项目结构完整。');
    console.log('\n下一步:');
    console.log('1. 在 Chrome 中加载 extension 目录');
    console.log('2. 测试插件功能');
    console.log('3. 运行 node build.js 创建发布包');
  } else {
    console.log('⚠️  部分检查未通过，请修复上述问题。');
  }
  
  return allPassed;
}

// 运行检查
runAllChecks();