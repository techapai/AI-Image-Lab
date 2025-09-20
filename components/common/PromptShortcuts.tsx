
import React from 'react';
import { SHORTCUT_PROMPTS } from '../../constants';
import Icon from './Icon';

interface PromptShortcutsProps {
  onSelect: (prompt: string) => void;
}

const PromptShortcuts: React.FC<PromptShortcutsProps> = ({ onSelect }) => {
  return (
    <div>
      <h3 className="text-sm font-semibold text-neutral-400 mb-3 flex items-center gap-2">
        <Icon name="wand" className="w-4 h-4" />
        Quick Prompts
      </h3>
      <div className="flex flex-wrap gap-2">
        {SHORTCUT_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            onClick={() => onSelect(prompt)}
            className="px-3 py-1 bg-slate-700/60 text-neutral-300 text-xs font-medium rounded-full hover:bg-slate-600/80 hover:text-white transition-colors duration-200"
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );
};

export default PromptShortcuts;
