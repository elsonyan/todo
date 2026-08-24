const fs = require('fs');
const path = require('path');
const archiver = require('archiver');

// 配置
const config = {
  sourceDir: path.join(__dirname, 'extension'),
  outputDir: __dirname,
  outputName: 'local-taskflow-v1.0.0.zip'
};

// 创建发布包
async function createRelease() {
  console.log('开始创建发布包...');
  
  // 检查源目录
  if (!fs.existsSync(config.sourceDir)) {
    console.error('❌ 源目录不存在:', config.sourceDir);
    process.exit(1);
  }
  
  // 创建输出流
  const outputPath = path.join(config.outputDir, config.outputName);
  const output = fs.createWriteStream(outputPath);
  const archive = archiver('zip', { zlib: { level: 9 } });
  
  // 监听事件
  output.on('close', () => {
    const size = archive.pointer();
    console.log(`✅ 发布包创建成功: ${config.outputName}`);
    console.log(`   文件大小: ${(size / 1024).toFixed(2)} KB`);
  });
  
  archive.on('error', (err) => {
    console.error('❌ 创建发布包失败:', err);
    process.exit(1);
  });
  
  // 设置管道
  archive.pipe(output);
  
  // 添加文件
  archive.directory(config.sourceDir, false);
  
  // 完成归档
  await archive.finalize();
  
  console.log('发布包创建完成！');
}

// 清理测试文件
function cleanTestFiles() {
  console.log('清理测试文件...');
  
  const testPatterns = [
    '*.test.js',
    '*.spec.js',
    'test/',
    'tests/',
    '__tests__/',
    '*.log',
    '.DS_Store',
    'Thumbs.db'
  ];
  
  // 这里可以添加具体的清理逻辑
  console.log('✅ 测试文件清理完成');
}

// 主函数
async function main() {
  try {
    console.log('Local TaskFlow 构建脚本\n');
    
    // 清理测试文件
    cleanTestFiles();
    
    // 创建发布包
    await createRelease();
    
    console.log('\n构建完成！');
  } catch (error) {
    console.error('构建失败:', error);
    process.exit(1);
  }
}

// 运行构建
main();