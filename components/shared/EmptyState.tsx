import React from 'react';
import { Button } from '../ui/Button';

export interface EmptyStateProps {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
  icon,
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-3xl border border-stone-200/80 my-4">
      {icon ? (
        <div className="p-4 bg-orange-50 text-orange-500 rounded-2xl mb-4">
          {icon}
        </div>
      ) : (
        <div className="w-16 h-16 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center mb-4 text-3xl font-bold">
          🥐
        </div>
      )}
      <h3 className="text-xl font-bold text-stone-900">{title}</h3>
      {description && <p className="text-stone-500 text-base max-w-sm mt-1 mb-6">{description}</p>}
      {actionLabel && onAction && (
        <Button onClick={onAction} variant="primary">
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
