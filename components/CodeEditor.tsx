import React from 'react';

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({ value, onChange, disabled }) => {
  return (
    <div className="relative h-full w-full bg-gray-900 rounded-xl border border-gray-700 overflow-hidden shadow-inner flex flex-col">
       <div className="bg-gray-800 px-4 py-2 border-b border-gray-700 flex justify-between items-center">
         <span className="text-xs font-mono text-gray-400">input.tex</span>
         <span className="text-xs text-gray-500">LaTeX Source</span>
       </div>
      <textarea
        className="flex-1 w-full h-96 md:h-full bg-[#111827] text-gray-200 font-mono text-sm p-4 resize-none focus:outline-none focus:ring-0 border-none"
        placeholder="% Paste your LaTeX code here..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        spellCheck={false}
      />
    </div>
  );
};
