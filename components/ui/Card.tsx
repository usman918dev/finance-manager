import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  elevation?: 'flat' | 'default' | 'elevated';
  hoverable?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  elevation = 'default',
  hoverable = false,
  className = '',
  ...props
}) => {
  const elevationStyles = {
    flat: 'bg-white border border-stone-200/80 shadow-none',
    default: 'bg-white border border-stone-200/60 shadow-sm',
    elevated: 'bg-white border border-stone-100 shadow-md',
  };

  const hoverStyle = hoverable
    ? 'transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 hover:border-stone-300'
    : '';

  return (
    <div
      className={`rounded-2xl p-5 sm:p-6 text-stone-900 ${elevationStyles[elevation]} ${hoverStyle} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  children,
  className = '',
  ...props
}) => (
  <div className={`flex flex-col gap-1 mb-4 ${className}`} {...props}>
    {children}
  </div>
);

export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({
  children,
  className = '',
  ...props
}) => (
  <h3 className={`text-xl sm:text-2xl font-bold tracking-tight text-stone-900 ${className}`} {...props}>
    {children}
  </h3>
);

export const CardDescription: React.FC<React.HTMLAttributes<HTMLParagraphElement>> = ({
  children,
  className = '',
  ...props
}) => (
  <p className={`text-stone-500 text-sm sm:text-base ${className}`} {...props}>
    {children}
  </p>
);

export const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  children,
  className = '',
  ...props
}) => (
  <div className={`space-y-4 ${className}`} {...props}>
    {children}
  </div>
);
