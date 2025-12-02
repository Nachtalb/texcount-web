import React from 'react';
import { TexCountResult } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { FileText, Type, Hash, Sigma, AlertTriangle } from 'lucide-react';
import clsx from 'clsx';

interface StatsBoardProps {
  result: TexCountResult | null;
  isCharMode: boolean;
}

const COLORS = ['#0d9488', '#f59e0b', '#6366f1', '#ec4899'];

export const StatsBoard: React.FC<StatsBoardProps> = ({ result, isCharMode }) => {
  if (!result) return null;

  const data = result.breakdown.filter((d) => d.value > 0);
  const unitLabel = isCharMode ? 'Chars' : 'Words';

  // Detect errors in the raw output (TexCount usually uses "!!!" or "Error:")
  const hasError = /!!!|Error:/i.test(result.rawOutput);

  return (
    <div className="flex flex-col h-full gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Summary Cards - Fixed Height (shrink-0) */}
      <div className="shrink-0 grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-gray-800 p-4 rounded-xl border border-gray-700 flex flex-col items-center justify-center text-center shadow-lg">
          <Sigma className="w-6 h-6 text-teal-400 mb-2" />
          <span className="text-3xl font-bold text-white">{result.total}</span>
          <span className="text-xs text-gray-400 uppercase tracking-wider mt-1">
            Total {unitLabel}
          </span>
        </div>
        <div className="bg-gray-800 p-4 rounded-xl border border-gray-700 flex flex-col items-center justify-center text-center shadow-lg">
          <Type className="w-6 h-6 text-indigo-400 mb-2" />
          <span className="text-3xl font-bold text-white">{result.headers}</span>
          <span className="text-xs text-gray-400 uppercase tracking-wider mt-1">
            Header {unitLabel}
          </span>
        </div>
        <div className="bg-gray-800 p-4 rounded-xl border border-gray-700 flex flex-col items-center justify-center text-center shadow-lg">
          <FileText className="w-6 h-6 text-amber-400 mb-2" />
          <span className="text-3xl font-bold text-white">{result.captions}</span>
          <span className="text-xs text-gray-400 uppercase tracking-wider mt-1">
            Caption {unitLabel}
          </span>
        </div>
        <div className="bg-gray-800 p-4 rounded-xl border border-gray-700 flex flex-col items-center justify-center text-center shadow-lg">
          <Hash className="w-6 h-6 text-pink-400 mb-2" />
          <span className="text-3xl font-bold text-white">
            {result.mathInline + result.mathDisplay}
          </span>
          <span className="text-xs text-gray-400 uppercase tracking-wider mt-1">Math Elements</span>
        </div>
      </div>

      {/* Chart Section - Fixed Height (shrink-0) */}
      <div className="shrink-0 bg-gray-800 rounded-xl border border-gray-700 p-6 shadow-lg flex flex-col md:flex-row items-center">
        <div className="w-full md:w-1/2 h-48 md:h-64">
          {data.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    borderColor: '#374151',
                    color: '#fff',
                  }}
                  itemStyle={{ color: '#fff' }}
                  formatter={(value: number) => [`${value} ${unitLabel.toLowerCase()}`, 'Count']}
                />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-gray-500">
              No data to chart
            </div>
          )}
        </div>
        <div className="w-full md:w-1/2 mt-4 md:mt-0 md:pl-8">
          <h3 className="text-lg font-semibold text-white mb-4">Detailed Breakdown</h3>
          <ul className="space-y-3">
            {result.breakdown.map((item, idx) => (
              <li key={item.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center">
                  <span
                    className="w-3 h-3 rounded-full mr-2"
                    style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                  ></span>
                  <span className="text-gray-300">{item.name}</span>
                </div>
                <span className="font-mono text-white">{item.value}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Raw Output Terminal - Flexible Height (fills remaining space) */}
      <div
        className={clsx(
          'flex-1 min-h-0 flex flex-col rounded-xl border overflow-hidden shadow-lg transition-colors duration-300',
          hasError ? 'bg-red-950/20 border-red-500/50' : 'bg-gray-900 border-gray-700'
        )}
      >
        {/* Terminal Header */}
        <div
          className={clsx(
            'shrink-0 px-4 py-2 border-b flex items-center justify-between',
            hasError ? 'bg-red-900/30 border-red-500/50' : 'bg-gray-800 border-gray-700'
          )}
        >
          <div className="flex items-center">
            <div className="flex space-x-2 mr-4">
              <div
                className={clsx('w-3 h-3 rounded-full', hasError ? 'bg-red-500' : 'bg-red-500/50')}
              ></div>
              <div
                className={clsx(
                  'w-3 h-3 rounded-full',
                  hasError ? 'bg-yellow-500' : 'bg-yellow-500/50'
                )}
              ></div>
              <div
                className={clsx(
                  'w-3 h-3 rounded-full',
                  hasError ? 'bg-gray-500' : 'bg-green-500/50'
                )}
              ></div>
            </div>
            <span
              className={clsx(
                'text-xs font-mono',
                hasError ? 'text-red-300 font-bold' : 'text-gray-400'
              )}
            >
              texcount output
            </span>
          </div>
          {hasError && (
            <div className="flex items-center text-red-400 text-xs uppercase font-bold tracking-wider">
              <AlertTriangle className="w-3 h-3 mr-1" /> Error Detected
            </div>
          )}
        </div>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
          <pre
            className={clsx(
              'text-xs md:text-sm font-mono whitespace-pre-wrap break-words',
              hasError ? 'text-red-200' : 'text-gray-300'
            )}
          >
            {result.rawOutput}
          </pre>
        </div>
      </div>
    </div>
  );
};
