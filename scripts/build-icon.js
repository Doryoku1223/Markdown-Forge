/**
 * 构建 Windows ICO 图标
 * 从 PNG 图片生成多尺寸 ICO 文件
 * 包含 16, 24, 32, 48, 64, 128, 256 像素尺寸
 */
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const inputPng = path.join(__dirname, '..', 'build', 'icon.png');
const outputIco = path.join(__dirname, '..', 'build', 'icon.ico');

// ICO 文件需要的尺寸
const sizes = [16, 24, 32, 48, 64, 128, 256];

/**
 * 创建 ICO 文件
 * ICO 文件格式: ICONDIR + ICONDIRENTRY[] + 图像数据
 */
async function buildIcon() {
  try {
    // 检查源文件是否存在
    if (!fs.existsSync(inputPng)) {
      console.error('❌ 找不到源图片:', inputPng);
      process.exit(1);
    }

    console.log('🔄 正在生成多尺寸 ICO 图标...');
    
    // 生成所有尺寸的 PNG
    const images = [];
    for (const size of sizes) {
      const buffer = await sharp(inputPng)
        .resize(size, size, { 
          fit: 'contain',
          background: { r: 0, g: 0, b: 0, alpha: 0 }
        })
        .png()
        .toBuffer();
      
      images.push({ size, buffer });
      console.log(`   ✓ 生成 ${size}x${size} 尺寸`);
    }

    // 构建 ICO 文件
    const icoBuffer = createIcoBuffer(images);
    fs.writeFileSync(outputIco, icoBuffer);
    
    console.log('✅ ICO 图标已生成:', outputIco);
    console.log('   包含尺寸:', sizes.join(', '), '像素');
    console.log('   文件大小:', (fs.statSync(outputIco).size / 1024).toFixed(2), 'KB');
  } catch (error) {
    console.error('❌ 转换失败:', error.message);
    process.exit(1);
  }
}

/**
 * 创建 ICO 文件缓冲区
 */
function createIcoBuffer(images) {
  // ICONDIR 头部 (6 bytes)
  // + ICONDIRENTRY 数组 (每个 16 bytes)
  // + 图像数据
  
  const headerSize = 6;
  const entrySize = 16;
  const entriesSize = images.length * entrySize;
  
  // 计算图像数据的偏移量
  let dataOffset = headerSize + entriesSize;
  
  // 准备所有数据
  const entries = [];
  const imageDataParts = [];
  
  for (const { size, buffer } of images) {
    entries.push({
      width: size >= 256 ? 0 : size,  // 256 用 0 表示
      height: size >= 256 ? 0 : size,
      colorCount: 0,
      reserved: 0,
      planes: 1,
      bitCount: 32,
      bytesInRes: buffer.length,
      imageOffset: dataOffset
    });
    
    imageDataParts.push(buffer);
    dataOffset += buffer.length;
  }
  
  // 创建最终缓冲区
  const totalSize = headerSize + entriesSize + imageDataParts.reduce((a, b) => a + b.length, 0);
  const ico = Buffer.alloc(totalSize);
  
  // 写入 ICONDIR 头部
  ico.writeUInt16LE(0, 0);           // 保留，必须为 0
  ico.writeUInt16LE(1, 2);           // 类型：1 = ICO
  ico.writeUInt16LE(images.length, 4); // 图像数量
  
  // 写入 ICONDIRENTRY 数组
  let offset = headerSize;
  for (const entry of entries) {
    ico.writeUInt8(entry.width, offset);
    ico.writeUInt8(entry.height, offset + 1);
    ico.writeUInt8(entry.colorCount, offset + 2);
    ico.writeUInt8(entry.reserved, offset + 3);
    ico.writeUInt16LE(entry.planes, offset + 4);
    ico.writeUInt16LE(entry.bitCount, offset + 6);
    ico.writeUInt32LE(entry.bytesInRes, offset + 8);
    ico.writeUInt32LE(entry.imageOffset, offset + 12);
    offset += entrySize;
  }
  
  // 写入图像数据
  for (const data of imageDataParts) {
    data.copy(ico, offset);
    offset += data.length;
  }
  
  return ico;
}

buildIcon();
