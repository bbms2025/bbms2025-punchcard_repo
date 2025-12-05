import { LevelType, CardCategory, LevelConfig } from './types';

export const LEVEL_CONFIGS: Record<LevelType, LevelConfig> = {
  [LevelType.ELEMENTARY]: {
    id: LevelType.ELEMENTARY,
    title: 'Elementary',
    description: 'Robot Recipe Cards',
    icon: '🤖',
    color: 'bg-green-500',
    initialCards: [
      { id: 'move-fwd', type: CardCategory.PROCESS, title: 'Move Forward', icon: '⬆️', description: 'Move 1 step', complexity: 1 },
      { id: 'turn-left', type: CardCategory.PROCESS, title: 'Turn Left', icon: '⬅️', description: 'Rotate 90° L', complexity: 1 },
      { id: 'turn-right', type: CardCategory.PROCESS, title: 'Turn Right', icon: '➡️', description: 'Rotate 90° R', complexity: 1 },
      { id: 'loop-3', type: CardCategory.CONTROL, title: 'Repeat 3x', icon: '🔁', description: 'Do next action 3x', complexity: 2 },
      { id: 'pick-up', type: CardCategory.PROCESS, title: 'Pick Up', icon: '📦', description: 'Grab object', complexity: 2 },
    ]
  },
  [LevelType.MIDDLE]: {
    id: LevelType.MIDDLE,
    title: 'Middle School',
    description: 'Algorithm Puzzles',
    icon: '🧩',
    color: 'bg-blue-500',
    initialCards: [
      { id: 'array-input', type: CardCategory.INPUT, title: 'Number List', icon: '🔢', description: 'Input array [5,2,8]', complexity: 2 },
      { id: 'sort', type: CardCategory.PROCESS, title: 'Sort', icon: '📊', description: 'Sort ascending', complexity: 3 },
      { id: 'loop-n', type: CardCategory.CONTROL, title: 'Loop N', icon: '🔄', description: 'Iterate N times', complexity: 3 },
      { id: 'if-condition', type: CardCategory.CONTROL, title: 'If > 5', icon: '⚖️', description: 'Check condition', complexity: 3 },
      { id: 'print', type: CardCategory.OUTPUT, title: 'Print', icon: '🖨️', description: 'Output result', complexity: 1 },
    ]
  },
  [LevelType.HIGH]: {
    id: LevelType.HIGH,
    title: 'High School',
    description: 'Python Scripting',
    icon: '🐍',
    color: 'bg-amber-500',
    initialCards: [
      { id: 'import-pd', type: CardCategory.DATA, title: 'Import Pandas', icon: '🐼', description: 'import pandas as pd', complexity: 1 },
      { id: 'read-csv', type: CardCategory.INPUT, title: 'Read CSV', icon: '📄', description: 'pd.read_csv()', complexity: 2 },
      { id: 'filter-data', type: CardCategory.PROCESS, title: 'Filter Rows', icon: '🔍', description: 'df[df.val > 0]', complexity: 3 },
      { id: 'def-func', type: CardCategory.CONTROL, title: 'Def Function', icon: 'ƒ', description: 'def process(x):', complexity: 4 },
      { id: 'plot', type: CardCategory.OUTPUT, title: 'Plot Data', icon: '📈', description: 'plt.show()', complexity: 2 },
    ]
  },
  [LevelType.UNIVERSITY]: {
    id: LevelType.UNIVERSITY,
    title: 'University',
    description: 'Neural Arch Search',
    icon: '🧠',
    color: 'bg-purple-600',
    initialCards: [
      { id: 'input-layer', type: CardCategory.AI, title: 'Input Layer', icon: '📥', description: 'Shape: (224, 224, 3)', complexity: 2 },
      { id: 'conv-2d', type: CardCategory.AI, title: 'Conv2D', icon: '🔳', description: 'Filters: 64, Kernel: 3', complexity: 4 },
      { id: 'max-pool', type: CardCategory.AI, title: 'Max Pooling', icon: '📉', description: 'Pool size: (2,2)', complexity: 3 },
      { id: 'dropout', type: CardCategory.AI, title: 'Dropout', icon: '🎲', description: 'Rate: 0.5', complexity: 2 },
      { id: 'dense', type: CardCategory.AI, title: 'Dense Layer', icon: '🕸️', description: 'Units: 128, ReLU', complexity: 3 },
      { id: 'softmax', type: CardCategory.AI, title: 'Softmax', icon: '📊', description: 'Output Probabilities', complexity: 2 },
    ]
  }
};