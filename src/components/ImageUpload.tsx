import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, Camera, X, Image } from 'lucide-react';

interface ImageUploadProps {
  onImageUpload: (file: File) => void;
  isLoading: boolean;
}

const ImageUpload: React.FC<ImageUploadProps> = ({ onImageUpload, isLoading }) => {
  const [preview, setPreview] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      
      // Create preview
      const reader = new FileReader();
      reader.onload = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);

      // Upload file
      onImageUpload(file);
    }
  }, [onImageUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.bmp', '.webp']
    },
    multiple: false,
    disabled: isLoading
  });

  const clearPreview = () => {
    setPreview(null);
  };

  return (
    <div className="space-y-4">
      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`
          relative border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors duration-200
          ${isDragActive 
            ? 'border-green-400 bg-green-50' 
            : 'border-gray-300 hover:border-green-400 hover:bg-green-50'
          }
          ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <input {...getInputProps()} />
        
        <div className="space-y-3">
          <div className="flex justify-center">
            {isDragActive ? (
              <div className="p-3 bg-green-100 rounded-full">
                <Upload className="h-8 w-8 text-green-600" />
              </div>
            ) : (
              <div className="p-3 bg-gray-100 rounded-full">
                <Image className="h-8 w-8 text-gray-600" />
              </div>
            )}
          </div>
          
          <div>
            {isDragActive ? (
              <p className="text-green-600 font-medium">Drop the image here!</p>
            ) : (
              <>
                <p className="text-gray-700 font-medium">
                  {isLoading ? 'Processing...' : 'Drag & drop an image here'}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  or click to browse your files
                </p>
              </>
            )}
          </div>
          
          <div className="flex items-center justify-center space-x-2 text-xs text-gray-500">
            <Camera className="h-4 w-4" />
            <span>Supports JPG, PNG, WebP up to 10MB</span>
          </div>
        </div>
      </div>

      {/* Preview */}
      {preview && (
        <div className="relative">
          <div className="relative bg-gray-100 rounded-lg overflow-hidden">
            <img
              src={preview}
              alt="Upload preview"
              className="w-full h-48 object-cover"
            />
            <button
              onClick={clearPreview}
              className="absolute top-2 right-2 p-1 bg-white bg-opacity-80 hover:bg-opacity-100 rounded-full transition-colors"
              disabled={isLoading}
            >
              <X className="h-4 w-4 text-gray-600" />
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-2 text-center">
            Image uploaded and ready for analysis
          </p>
        </div>
      )}

      {/* File Input Alternative */}
      <div className="flex items-center justify-center">
        <label className={`
          inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 cursor-pointer transition-colors
          ${isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:border-green-400'}
        `}>
          <Upload className="h-4 w-4 mr-2" />
          Choose File
          <input
            type="file"
            className="sr-only"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                onDrop([file]);
              }
            }}
            disabled={isLoading}
          />
        </label>
      </div>
    </div>
  );
};

export default ImageUpload;