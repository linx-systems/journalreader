import { save } from '@tauri-apps/plugin-dialog';
import { writeFile, writeTextFile } from '@tauri-apps/plugin-fs';

/**
 * File export through the native save dialog and the fs plugin.
 *
 * Blob/`<a download>` links do not work reliably in the Tauri WebKitGTK
 * webview, so every export goes through dialog save() + plugin-fs. The
 * selected path is added to the fs scope by the dialog plugin.
 */

export interface SaveFileOptions {
  defaultPath: string;
  filterName: string;
  extension: string;
}

async function pickPath({ defaultPath, filterName, extension }: SaveFileOptions): Promise<string | null> {
  const filePath = await save({
    defaultPath,
    filters: [{ name: filterName, extensions: [extension] }],
  });
  return filePath || null;
}

/** File name part of a path, for user-facing messages. */
export function fileNameFromPath(filePath: string): string {
  return filePath.split(/[\\/]/).pop() || filePath;
}

/**
 * Ask for a destination and write text to it.
 * Resolves to the written path, or null when the user cancelled.
 * Rejects when the dialog or the write fails.
 */
export async function saveTextFile(
  options: SaveFileOptions,
  contents: string,
): Promise<string | null> {
  const filePath = await pickPath(options);
  if (!filePath) return null;
  await writeTextFile(filePath, contents);
  return filePath;
}

/**
 * Ask for a destination and write binary data to it.
 * Resolves to the written path, or null when the user cancelled.
 * Rejects when the dialog or the write fails.
 */
export async function saveBinaryFile(
  options: SaveFileOptions,
  data: Uint8Array,
): Promise<string | null> {
  const filePath = await pickPath(options);
  if (!filePath) return null;
  await writeFile(filePath, data);
  return filePath;
}
