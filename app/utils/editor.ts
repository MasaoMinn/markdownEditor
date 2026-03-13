import type { EditorView } from "prosemirror-view";

// 定义 AI 修改的类型
export interface AIModification {
  text: string
  from: number
  to: number
}

/**
 * 应用 AI 修改到编辑器
 * @param view 编辑器视图
 * @param modifications AI 修改数组
 */
export function applyAIModifications(view: EditorView | null, modifications: AIModification[]) {
  if (!view) {
    console.error('Editor view is not available');
    return;
  }

  // 按照从后往前的顺序应用修改，避免位置偏移
  const sortedModifications = [...modifications].sort((a, b) => b.from - a.from);

  sortedModifications.forEach((mod) => {
    try {
      const { from, to, text } = mod;
      const { state, dispatch } = view;

      // 创建一个事务来替换文本
      const tr = state.tr.replaceWith(from, to, state.schema.text(text));

      // 应用事务
      dispatch(tr);

      console.log(`Applied modification: from ${from} to ${to}, text: ${text}`);
    } catch (error) {
      console.error(`Error applying modification: ${error}`);
    }
  });
}