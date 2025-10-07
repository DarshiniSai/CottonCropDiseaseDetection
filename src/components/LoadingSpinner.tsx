import React from 'react';
import { Loader, Leaf } from 'lucide-react';

interface LoadingSpinnerProps {
  message?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ 
  message = 'Processing...' 
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      {/* Animated Icon */}
      <div className="relative mb-4">
        <div className="animate-spin">
          <Loader className="h-8 w-8 text-green-600" />
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <Leaf className="h-4 w-4 text-green-500 animate-pulse" />
        </div>
      </div>

      {/* Loading Message */}
      <div className="text-center">
        <p className="text-lg font-medium text-gray-900 mb-1">{message}</p>
        <p className="text-sm text-gray-500">This may take a few moments...</p>
      </div>

      {/* Progress Dots */}
      <div className="flex space-x-1 mt-4">
        <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce"></div>
        <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
        <div className="w-2 h-2 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
      </div>
    </div>
  );
};

export default LoadingSpinner;