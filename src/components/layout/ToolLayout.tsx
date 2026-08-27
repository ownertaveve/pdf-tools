import React from 'react';
import { ShieldCheck, Lock, Layers } from 'lucide-react';
import { ToolDefinition } from '../../app/config/tools';
import { ToolIcon } from '../common/ToolIcon';
import { Badge, Card } from '../common/UIComponents';

interface ToolLayoutProps {
  tool: ToolDefinition;
  children: React.ReactNode;
}

export const ToolLayout: React.FC<ToolLayoutProps> = ({ tool, children }) => {
  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 py-2">
      {/* Shared Tool Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-brand-500/10 dark:bg-brand-500/20 text-brand-500 shadow-subtle-sm">
          <ToolIcon name={tool.iconName} className="w-7 h-7" />
        </div>

        <div className="flex items-center justify-center gap-2.5">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {tool.name}
          </h1>
          {tool.status !== 'stable' && (
            <Badge variant={tool.status as any} size="md">
              {tool.status}
            </Badge>
          )}
        </div>

        <p className="text-sm sm:text-base text-slate-600 dark:text-dark-muted leading-relaxed">
          {tool.description}
        </p>

        <div className="pt-1 flex items-center justify-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>Client-Side Processing • Your files stay 100% on your device</span>
        </div>
      </div>

      {/* Shared Tool Body Workspace */}
      <div className="w-full">{children}</div>
    </div>
  );
};
