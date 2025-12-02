import React, { useState, useCallback, useEffect } from 'react';
import { perlService } from './services/perlService';
import { AppStatus, TexCountResult } from './types';
import { CodeEditor } from './components/CodeEditor';
import { StatsBoard } from './components/StatsBoard';
import { RotateCcw, FileUp, Loader2, Info } from 'lucide-react';
import clsx from 'clsx';

const DEFAULT_LATEX = `\\documentclass{article}
\\begin{document}

\\title{Sample LaTeX Document}
\\author{Author Name}
\\maketitle

\\begin{abstract}
This is a simple abstract with a few words.
\\end{abstract}

\\section{Introduction}
Welcome to the world of LaTeX counting. This tool runs on a local Node.js backend using Perl.

\\section{Methodology}
Here is an inline equation: $E=mc^2$.
And a display equation:
\\[
  \\int_0^\\infty e^{-x^2} dx = \\frac{\\sqrt{\\pi}}{2}
\\]

\\end{document}
`;

// Hook for debouncing values
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
}

function App() {
  const [status, setStatus] = useState<AppStatus>(AppStatus.READY);
  const [latexCode, setLatexCode] = useState(DEFAULT_LATEX);
  const [result, setResult] = useState<TexCountResult | null>(null);
  const [useCharCount, setUseCharCount] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Debounce the latex code input to prevent spamming server
  const debouncedLatex = useDebounce(latexCode, 800);

  const handleRun = useCallback(async (codeToRun: string, isChar: boolean) => {
    if (!codeToRun.trim()) {
      setResult(null);
      setStatus(AppStatus.READY);
      setErrorMsg(null);
      return;
    }

    setStatus(AppStatus.RUNNING);
    setErrorMsg(null);

    try {
      const output = await perlService.runTexCount(codeToRun, isChar);
      const parsed = parseOutput(output);
      setResult(parsed);
      setStatus(AppStatus.READY);
    } catch (e: any) {
      console.error(e);
      // Only show error if it's not a cancellation or user typing
      setErrorMsg(e.message || "Failed to connect to server. Is 'node server.js' running?");
      setStatus(AppStatus.ERROR);
    }
  }, []);

  // Effect to auto-run when debounced code or options change
  useEffect(() => {
    handleRun(debouncedLatex, useCharCount);
  }, [debouncedLatex, useCharCount, handleRun]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        if (typeof evt.target?.result === 'string') {
          setLatexCode(evt.target.result);
        }
      };
      reader.readAsText(file);
    }
  };

  const parseOutput = (raw: string): TexCountResult => {
    // Parsing of TexCount Verbose Output (Supports both Words and Letters output)
    const getValue = (regex: RegExp) => {
      const match = raw.match(regex);
      return match ? parseInt(match[1], 10) : 0;
    };

    // Regex explanation:
    // (?:Words|Letters) -> Match either "Words" or "Letters" (non-capturing group)
    // in text: -> literal match
    // \s+ -> one or more spaces
    // (\d+) -> capture the number

    const textCount = getValue(/(?:Words|Letters) in text:\s+(\d+)/);
    const headersCount = getValue(/(?:Words|Letters) in headers:\s+(\d+)/);

    // Captions text varies slightly:
    // Word mode: "Words outside text (captions, etc.):"
    // Char mode: "Letters in captions:"
    const captionsCount = getValue(/(?:Words outside text|Letters in captions).*?:\s+(\d+)/);

    const mathInline = getValue(/Number of math inlines:\s+(\d+)/);
    const mathDisplay = getValue(/Number of math displayed:\s+(\d+)/);

    // Total logic:
    // TexCount sometimes prints "Total words: X" or "Total letters: X"
    // If not found, we sum the parts.
    let total = getValue(/Total (?:words|letters):\s+(\d+)/);
    if (total === 0) {
      total = textCount + headersCount + captionsCount;
    }

    return {
      rawOutput: raw,
      total: total,
      headers: headersCount,
      captions: captionsCount,
      mathInline: mathInline,
      mathDisplay: mathDisplay,
      breakdown: [
        { name: 'Text Body', value: textCount },
        { name: 'Headers', value: headersCount },
        { name: 'Captions', value: captionsCount },
        { name: 'Math', value: mathInline + mathDisplay },
      ],
    };
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans selection:bg-teal-500/30">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-br from-teal-500 to-emerald-600 w-8 h-8 rounded-lg flex items-center justify-center shadow-lg shadow-teal-500/20">
              <span className="text-white font-bold text-lg">T</span>
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
              TexCount Web
            </h1>
          </div>

          <div className="flex items-center space-x-4">
            {status === AppStatus.ERROR && (
              <div className="flex items-center text-xs text-red-400 animate-pulse">
                <Info className="w-3 h-3 mr-1" />
                Server Disconnected
              </div>
            )}
            {status === AppStatus.RUNNING && (
              <div className="flex items-center text-xs text-teal-400">
                <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                Processing...
              </div>
            )}
            <a
              href="https://app.uio.no/ifi/texcount/index.html"
              target="_blank"
              rel="noreferrer"
              className="text-gray-500 hover:text-white transition-colors"
            >
              <Info className="w-5 h-5" />
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-6 lg:p-8">
        {/* Layout: Desktop uses fixed height calc, Mobile uses auto height to prevent clipping */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:h-[calc(100vh-8rem)] h-auto">
          {/* Left Column: Editor & Controls */}
          {/* Mobile: Fixed height for editor to be usable. Desktop: Fill available space */}
          <div className="flex flex-col space-y-4 h-[600px] lg:h-full">
            {/* Toolbar */}
            <div className="flex items-center justify-between bg-gray-800 p-3 rounded-xl border border-gray-700 shadow-sm">
              <div className="flex items-center space-x-2">
                <label className="flex items-center px-3 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg cursor-pointer transition-colors text-sm font-medium">
                  <FileUp className="w-4 h-4 mr-2 text-gray-300" />
                  Upload .tex
                  <input
                    type="file"
                    accept=".tex,.txt"
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                </label>
                <button
                  onClick={() => setLatexCode(DEFAULT_LATEX)}
                  className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
                  title="Reset to Default"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center space-x-3">
                <label className="flex items-center space-x-2 text-sm text-gray-300 cursor-pointer select-none">
                  <span
                    className={clsx(
                      'text-xs transition-colors',
                      !useCharCount ? 'text-white font-bold' : 'text-gray-500'
                    )}
                  >
                    Words
                  </span>
                  <div
                    onClick={() => setUseCharCount(!useCharCount)}
                    className="w-10 h-5 bg-gray-700 rounded-full relative cursor-pointer border border-gray-600"
                  >
                    {/* top-[1px] centers the 16px circle inside the 18px content box (20px - 2px border) */}
                    <div
                      className={clsx(
                        'absolute top-[1px] left-0.5 w-4 h-4 bg-teal-500 rounded-full transition-all duration-300 shadow-sm',
                        useCharCount ? 'translate-x-5' : 'translate-x-0'
                      )}
                    />
                  </div>
                  <span
                    className={clsx(
                      'text-xs transition-colors',
                      useCharCount ? 'text-white font-bold' : 'text-gray-500'
                    )}
                  >
                    Chars
                  </span>
                </label>
              </div>
            </div>

            {/* Error Message */}
            {errorMsg && (
              <div className="bg-red-900/50 border border-red-800 text-red-200 text-sm px-4 py-3 rounded-lg flex items-center animate-in fade-in slide-in-from-top-2">
                <Info className="w-4 h-4 mr-2 flex-shrink-0" />
                {errorMsg}
              </div>
            )}

            {/* Editor Area */}
            <div className="flex-1 min-h-[400px]">
              <CodeEditor value={latexCode} onChange={setLatexCode} />
            </div>
          </div>

          {/* Right Column: Results */}
          {/* Desktop: Hidden overflow to prevent main scrollbar, flex column to distribute space */}
          <div className="lg:h-full lg:overflow-hidden flex flex-col">
            {result ? (
              <StatsBoard result={result} isCharMode={useCharCount} />
            ) : (
              <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-gray-500 border-2 border-dashed border-gray-800 rounded-xl bg-gray-900/50 p-8">
                <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mb-4">
                  <Loader2 className="w-8 h-8 text-gray-600 ml-1 animate-spin-slow" />
                </div>
                <h3 className="text-lg font-medium text-gray-400">Waiting for input...</h3>
                <p className="text-sm text-gray-600 mt-2 text-center max-w-xs">
                  Start typing or upload a file. The count updates automatically.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
