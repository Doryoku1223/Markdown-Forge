/**
 * 构建 Windows ICO 图标
 * 从 PNG 图片生成多尺寸 ICO 文件
 */
const pngToIcoModule = require('png-to-ico');
const pngToIco = pngToIcoModule.default || pngToIcoModule;
const fs = require('fs');
const path = require('path');

const inputPng = path.join(__dirname, '..', 'build', 'icon.png');
const outputIco = path.join(__dirname, '..', 'build', 'icon.ico');

async function buildIcon() {
  try {
    // 检查源文件是否存在
    if (!fs.existsSync(inputPng)) {
      console.error('❌ 找不到源图片:', inputPng);
      process.exit(1);
    }

    console.log('🔄 正在转换 PNG 到 ICO...');
    
    // 转换为 ICO
    const icoBuffer = await pngToIco(inputPng);
    fs.writeFileSync(outputIco, icoBuffer);
    
    console.log('✅ ICO 图标已生成:', outputIco);
    console.log('   文件大小:', (fs.statSync(outputIco).size / 1024).toFixed(2), 'KB');
  } catch (error) {
    console.error('❌ 转换失败:', error.message);
    process.exit(1);
  }
}

buildIcon();
