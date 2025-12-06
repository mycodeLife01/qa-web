import { cn } from '@/lib/utils';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  className
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  };

  return (
    <div
      className={cn(
        'animate-spin rounded-full border-2 border-current border-t-transparent',
        sizeClasses[size],
        className
      )}
    />
  );
};

interface LoadingDotsProps {
  className?: string;
}

export const LoadingDots: React.FC<LoadingDotsProps> = ({ className }) => {
  return (
    <div className={cn('flex space-x-1', className)}>
      <div className='w-2 h-2 bg-current rounded-full animate-bounce' style={{ animationDelay: '0ms' }}></div>
      <div className='w-2 h-2 bg-current rounded-full animate-bounce' style={{ animationDelay: '150ms' }}></div>
      <div className='w-2 h-2 bg-current rounded-full animate-bounce' style={{ animationDelay: '300ms' }}></div>
    </div>
  );
};

interface LoadingProps {
  message?: string;
  className?: string;
}

export const Loading: React.FC<LoadingProps> = ({ message = '加载中...', className }) => {
  return (
    <div className={cn('flex flex-col items-center justify-center space-y-2', className)}>
      <LoadingSpinner size='lg' />
      <p className='text-sm text-muted-foreground'>{message}</p>
    </div>
  );
};