import { dialog, BrowserWindow } from 'electron';
import * as fs from 'fs';
import * as path from 'path';
import { FileOperationResult, SaveFileParams } from './types';

/**
 * Markdown 文件过滤器
 */
const MD_FILE_FILTERS = [
  { name: 'Markdown 文件', extensions: ['md', 'markdown'] },
  { name: '所有文件', extensions: ['*'] },
];

/**
 * 打开 Markdown 文件
 * 弹出文件选择对话框，读取选中的文件内容
 * @param win 父窗口
 * @returns 文件操作结果
 */
export async function openMdFile(win: BrowserWindow | null): Promise<FileOperationResult> {
  try {
    const result = await dialog.showOpenDialog(win || undefined as unknown as BrowserWindow, {
      title: '打开 Markdown 文件',
      filters: MD_FILE_FILTERS,
      properties: ['openFile'],
    });

    if (result.canceled || result.filePaths.length === 0) {
      return { success: false };
    }

    const filePath = result.filePaths[0];
    const content = await fs.promises.readFile(filePath, 'utf-8');

    return {
      success: true,
      filePath,
      content,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '读取文件时发生未知错误';
    return {
      success: false,
      error: errorMessage,
    };
  }
}

/**
 * 保存 Markdown 文件
 * 如果提供了文件路径则直接保存，否则弹出另存为对话框
 * @param win 父窗口
 * @param params 保存参数
 * @returns 文件操作结果
 */
export async function saveMdFile(
  win: BrowserWindow | null,
  params: SaveFileParams
): Promise<FileOperationResult> {
  try {
    let targetPath = params.filePath;

    // 如果没有指定文件路径，弹出另存为对话框
    if (!targetPath) {
      const result = await dialog.showSaveDialog(win || undefined as unknown as BrowserWindow, {
        title: '保存 Markdown 文件',
        filters: MD_FILE_FILTERS,
        defaultPath: '未命名.md',
      });

      if (result.canceled || !result.filePath) {
        return { success: false };
      }

      targetPath = result.filePath;
    }

    // 确保文件扩展名
    if (!targetPath.endsWith('.md') && !targetPath.endsWith('.markdown')) {
      targetPath += '.md';
    }

    // 确保目录存在
    const dir = path.dirname(targetPath);
    await fs.promises.mkdir(dir, { recursive: true });

    // 写入文件
    await fs.promises.writeFile(targetPath, params.content, 'utf-8');

    return {
      success: true,
      filePath: targetPath,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '保存文件时发生未知错误';
    return {
      success: false,
      error: errorMessage,
    };
  }
}
