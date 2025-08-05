import React, { useRef, useState } from "react";
import { Upload, X, File } from "lucide-react";

// Type definitions
interface FileUploadProps {
  fileType?: string;
  instantUpload?: boolean;
  onUpload?: (file: File) => Promise<string>;
  selectedFile?: File | null;
  uploadedUrl?: string;
  onFileSelect?: (file: File) => void;
  onClear?: () => void;
  className?: string;
  placeHolder?: string;
}

const FileUpload: React.FC<FileUploadProps> = ({
  fileType = "*/*",
  instantUpload = false,
  onUpload,
  selectedFile,
  uploadedUrl,
  onFileSelect,
  onClear,
  className = "",
  placeHolder = "Drag and drop a file here or click to select",
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [isUploading, setIsUploading] = useState<boolean>(false);

  const handleFileSelect = async (file: File): Promise<void> => {
    if (!file) return;

    onFileSelect?.(file);

    if (instantUpload && onUpload) {
      setIsUploading(true);
      try {
        const url = await onUpload(file);
        // The parent component should handle setting the uploadedUrl
      } catch (error) {
        console.error("Upload failed:", error);
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>): void => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>): void => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>): void => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleClear = (): void => {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    onClear?.();
  };

  const handleClick = (): void => {
    fileInputRef.current?.click();
  };

  const isImage: boolean =
    selectedFile?.type?.startsWith("image/") || !!uploadedUrl;
  const fileName: string = selectedFile?.name || "Unknown file";

  // Show preview if we have a file or uploaded URL
  const showPreview: boolean = !!(selectedFile || uploadedUrl);

  return (
    <div className={`relative ${className}`}>
      {showPreview ? (
        // Preview State
        <div className="relative">
          {isImage ? (
            // Image Preview
            <div className="relative border-2 rounded-[5px] overflow-hidden py-2 flex items-center justify-center">
              <img
                src={
                  uploadedUrl ||
                  (selectedFile ? URL.createObjectURL(selectedFile) : "")
                }
                alt="Preview"
                className="h-32"
              />
              {isUploading && (
                <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                  <div className="text-white text-sm">Uploading...</div>
                </div>
              )}
            </div>
          ) : (
            // File Preview
            <div className="border-2 rounded-lg py-4">
              <div className="flex items-center space-x-3">
                <File className="w-8 h-8 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {fileName}
                  </p>
                  <p className="text-xs text-gray-500">
                    {selectedFile
                      ? `${(selectedFile.size / 1024).toFixed(1)} KB`
                      : "Uploaded"}
                  </p>
                </div>
              </div>
              {isUploading && (
                <div className="mt-2 text-xs text-blue-600">Uploading...</div>
              )}
            </div>
          )}
          {/* Clear Button */}
          <button
            onClick={handleClear}
            className="absolute -top-2 -right-2 w-6 h-6 bg-gray-800 text-white rounded-full flex items-center justify-center hover:bg-[#0a0a0a] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        // Upload State
        <div
          className={`relative border-0 rounded-[5px] bg-zinc-100 py-[20px] text-center cursor-pointer transition-all ${
            isDragOver
              ? "border-gray-800"
              : "border-gray-300 hover:border-gray-900 hover:bg-gray-200"
          }`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={handleClick}
        >
          <div className="flex flex-col items-center justify-center">
            <Upload className="w-8 h-8  mx-auto mb-3" />
            <p className="text-sm font-normal leading-5 text-neutral-400 text-center p-0 m-0">
              {placeHolder}
            </p>
          </div>
        </div>
      )}

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept={fileType}
        onChange={handleInputChange}
        className="hidden"
      />
    </div>
  );
};

export default FileUpload;
