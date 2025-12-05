import React from 'react';
import { ExecutionResult } from '../types';

interface TerminalProps {
  result: ExecutionResult | null;
  loading: boolean;
}

export const Terminal: React.FC<TerminalProps> = React.memo(({ result, loading }) => {
  return (
    <div className="bg-slate-900 rounded-xl overflow-hidden shadow-xl border border-slate-700 h-full flex flex-col font-mono text-sm">
      <div className="bg-slate-800 px-4 py-2 flex items-center justify-between border-b border-slate-700">
        <div className="flex gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
        </div>
        <div className="flex items-center gap-3">
          {result && (
            <>
              {result.executionTime !== undefined && (
                <span className="text-cyan-400 text-xs flex items-center gap-1">
                  <span>⏱️</span> {result.executionTime}ms
                </span>
              )}
              {result.memoryUsed !== undefined && (
                <span className="text-purple-400 text-xs flex items-center gap-1">
                  <span>💾</span> {result.memoryUsed}MB
                </span>
              )}
            </>
          )}
          <span className="text-slate-400 text-xs">execution_environment.sh</span>
        </div>
      </div>
      
      <div className="p-4 flex-1 overflow-y-auto text-slate-300 space-y-4">
        {loading ? (
            <div className="flex items-center gap-2 text-cyan-400 animate-pulse">
                <span>{'>'} Compiling deck...</span>
                <span className="w-2 h-4 bg-cyan-400 block"></span>
            </div>
        ) : !result ? (
            <div className="text-slate-500 italic">
                {'>'} Waiting for program...<br/>
                {'>'} Assemble cards and press Execute.
            </div>
        ) : (
            <>
                <div className="space-y-1">
                    <div className="text-slate-500 border-b border-slate-700 pb-2 mb-2 block">Source Code:</div>
                    <pre className="text-purple-300 font-bold whitespace-pre-wrap">{result.code}</pre>
                </div>

                <div className="space-y-1 mt-4">
                     <div className="text-slate-500 border-b border-slate-700 pb-2 mb-2 block">Console Output:</div>
                    <pre className={`${result.success ? 'text-green-400' : 'text-red-400'} whitespace-pre-wrap break-words`}>
                        {result.output}
                    </pre>
                </div>

                {result.feedback && (
                    <div className="mt-4 p-3 bg-slate-800/50 rounded border-l-2 border-yellow-500 text-yellow-100 text-xs">
                        <span className="font-bold block mb-1">AI Assistant:</span>
                        {result.feedback}
                    </div>
                )}
            </>
        )}
      </div>
    </div>
  );
});