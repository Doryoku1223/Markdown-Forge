/**
 * PlantUML 编码工具模块
 * 将 PlantUML 文本编码为服务器可识别的格式
 * 
 * PlantUML 服务器要求的编码格式：
 * 1. 将文本进行 Deflate 压缩
 * 2. 使用 PlantUML 特定的 Base64 编码（使用不同的字符集）
 */

import pako from 'pako';

/**
 * PlantUML 使用的 Base64 字符集
 * 与标准 Base64 不同，使用了 URL 安全的字符
 */
const PLANTUML_ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';

/**
 * 将 6 位数值编码为 PlantUML Base64 字符
 * @param value 6 位数值 (0-63)
 * @returns 编码后的字符
 */
function encode6bit(value: number): string {
  if (value < 0 || value > 63) {
    throw new Error(`Invalid 6-bit value: ${value}`);
  }
  return PLANTUML_ALPHABET[value];
}

/**
 * 将 3 个字节编码为 4 个 PlantUML Base64 字符
 * @param b1 第一个字节
 * @param b2 第二个字节
 * @param b3 第三个字节
 * @returns 4 个编码字符
 */
function encode3bytes(b1: number, b2: number, b3: number): string {
  const c1 = b1 >> 2;
  const c2 = ((b1 & 0x3) << 4) | (b2 >> 4);
  const c3 = ((b2 & 0xf) << 2) | (b3 >> 6);
  const c4 = b3 & 0x3f;
  
  return encode6bit(c1) + encode6bit(c2) + encode6bit(c3) + encode6bit(c4);
}

/**
 * 将字节数组编码为 PlantUML Base64 字符串
 * @param data 压缩后的字节数组
 * @returns PlantUML Base64 编码字符串
 */
function encodePlantUmlBase64(data: Uint8Array): string {
  let result = '';
  const length = data.length;
  
  for (let i = 0; i < length; i += 3) {
    if (i + 2 < length) {
      result += encode3bytes(data[i], data[i + 1], data[i + 2]);
    } else if (i + 1 < length) {
      result += encode3bytes(data[i], data[i + 1], 0);
    } else {
      result += encode3bytes(data[i], 0, 0);
    }
  }
  
  return result;
}

/**
 * 将 PlantUML 文本编码为服务器 URL 格式
 * 
 * 编码流程：
 * 1. 将文本转换为 UTF-8 字节
 * 2. 使用 Deflate 算法压缩
 * 3. 使用 PlantUML 特定的 Base64 编码
 * 
 * @param text PlantUML 源代码
 * @returns 编码后的字符串，可直接用于构建服务器 URL
 * 
 * @example
 * const encoded = encodePlantUml('@startuml\nAlice -> Bob\n@enduml');
 * const url = `https://www.plantuml.com/plantuml/svg/${encoded}`;
 */
export function encodePlantUml(text: string): string {
  // 将字符串转换为 UTF-8 字节数组
  const textEncoder = new TextEncoder();
  const utf8Data = textEncoder.encode(text);
  
  // 使用 Deflate 压缩（raw deflate，不带头尾）
  const compressed = pako.deflateRaw(utf8Data, { level: 9 });
  
  // 使用 PlantUML 特定的 Base64 编码
  return encodePlantUmlBase64(compressed);
}

/**
 * 构建 PlantUML 服务器图片 URL
 * @param serverUrl PlantUML 服务器地址（如 https://www.plantuml.com/plantuml）
 * @param code PlantUML 源代码
 * @param format 输出格式 ('svg' | 'png' | 'txt')
 * @returns 完整的图片 URL
 */
export function buildPlantUmlUrl(
  serverUrl: string,
  code: string,
  format: 'svg' | 'png' | 'txt' = 'svg'
): string {
  const encoded = encodePlantUml(code);
  const normalizedServer = serverUrl.endsWith('/') ? serverUrl.slice(0, -1) : serverUrl;
  return `${normalizedServer}/${format}/${encoded}`;
}
