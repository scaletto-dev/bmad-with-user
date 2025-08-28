/**
 * CSV Import Modal Component
 * Handles CSV file upload with drag-and-drop support and validation
 */
'use client';

import React, { useState, useCallback } from 'react';
import Modal from '../ui/Modal';

/**
 * Import result interface
 */
interface ImportResult {
  imported: number;
  errors: Array<{
    row: number;
    error: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    data?: Record<string, any>;
  }>;
  failedRowsCsv?: string;
}

/**
 * Import progress states
 */
type ImportState = 'idle' | 'uploading' | 'processing' | 'completed' | 'error';

/**
 * CSV Import Modal Props
 */
export interface CsvImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (result: ImportResult) => void;
  onError?: (error: string) => void;
}

/**
 * CSV Import Modal Component
 */
const CsvImportModal: React.FC<CsvImportModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  onError,
}) => {
  const [importState, setImportState] = useState<ImportState>('idle');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  /**
   * Validate CSV file
   */
  const validateFile = (file: File): string | null => {
    if (!file.name.toLowerCase().endsWith('.csv')) {
      return 'Please select a CSV file (.csv)';
    }

    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      return 'File size must be less than 10MB';
    }

    return null;
  };

  /**
   * Handle file selection
   */
  const handleFileSelect = useCallback((file: File) => {
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSelectedFile(file);
    setError(null);
    setImportResult(null);
  }, []);

  /**
   * Handle file input change
   */
  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  /**
   * Handle drag over
   */
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  }, []);

  /**
   * Handle drag leave
   */
  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  }, []);

  /**
   * Handle file drop
   */
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  }, [handleFileSelect]);

  /**
   * Upload and import CSV file
   */
  const handleImport = async () => {
    if (!selectedFile) return;

    setImportState('uploading');
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const response = await fetch('/api/users/import', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'Import failed');
      }

      const result = await response.json();
      const importData = result.data as ImportResult;

      setImportState('completed');
      setImportResult(importData);

      if (onSuccess) {
        onSuccess(importData);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Import failed';
      setImportState('error');
      setError(errorMessage);

      // For error state, we still want to show some result info
      setImportResult({
        imported: 0,
        errors: [{ row: 0, error: errorMessage }],
        failedRowsCsv: undefined
      });

      if (onError) {
        onError(errorMessage);
      }
    }
  };

  /**
   * Download failed rows CSV
   */
  const downloadFailedRows = () => {
    if (!importResult?.failedRowsCsv) return;

    const blob = new Blob([importResult.failedRowsCsv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', 'import_errors.csv');
    link.style.visibility = 'hidden';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  /**
   * Reset modal state
   */
  const resetModal = () => {
    setSelectedFile(null);
    setImportState('idle');
    setImportResult(null);
    setError(null);
    setDragActive(false);
  };

  /**
   * Handle modal close
   */
  const handleClose = () => {
    resetModal();
    onClose();
  };

  /**
   * Handle start over
   */
  const handleStartOver = () => {
    resetModal();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Import Users from CSV"
      size="lg"
    >
      <div className="space-y-6">
        {importState === 'idle' && (
          <>
            {/* File Upload Area */}
            <div
              className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                dragActive
                  ? 'border-blue-400 bg-blue-50'
                  : selectedFile
                  ? 'border-green-400 bg-green-50'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <input
                type="file"
                accept=".csv"
                onChange={handleFileInputChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />

              <div className="space-y-4">
                <div className="mx-auto w-12 h-12 text-gray-400">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                    />
                  </svg>
                </div>

                {selectedFile ? (
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-gray-900">File selected:</p>
                    <p className="text-sm text-gray-600">{selectedFile.name}</p>
                    <p className="text-xs text-gray-500">
                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-gray-900">
                      Drop your CSV file here, or{' '}
                      <span className="text-blue-600 underline">browse</span>
                    </p>
                    <p className="text-sm text-gray-500">
                      CSV files only, up to 10MB
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Error Display */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-md p-4">
                <div className="flex">
                  <svg className="w-5 h-5 text-red-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                  <p className="text-sm text-red-800">{error}</p>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3">
              <button
                onClick={handleClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Cancel
              </button>
              <button
                onClick={handleImport}
                disabled={!selectedFile || !!error}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Import Users
              </button>
            </div>
          </>
        )}

        {importState === 'uploading' && (
          <div className="text-center space-y-4">
            <div className="inline-flex items-center">
              <svg className="animate-spin h-6 w-6 text-blue-600 mr-3" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span className="text-sm font-medium text-gray-900">Uploading and processing CSV file...</span>
            </div>
            <p className="text-sm text-gray-600">This may take a few moments for large files</p>
          </div>
        )}

        {(importState === 'completed' || importState === 'error') && importResult && (
          <>
            {/* Import Results */}
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Import Results</h3>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="bg-green-50 border border-green-200 rounded-md p-3">
                    <p className="text-sm font-medium text-green-800">Successfully Imported</p>
                    <p className="text-2xl font-bold text-green-600">{importResult.imported}</p>
                  </div>

                  <div className="bg-red-50 border border-red-200 rounded-md p-3">
                    <p className="text-sm font-medium text-red-800">Errors</p>
                    <p className="text-2xl font-bold text-red-600">{importResult.errors.length}</p>
                  </div>
                </div>

                {importResult.errors.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-sm font-medium text-gray-900">Error Details</h4>
                    <div className="max-h-40 overflow-y-auto bg-red-50 border border-red-200 rounded-md p-3">
                      {importResult.errors.slice(0, 5).map((error, index) => (
                        <div key={index} className="text-sm text-red-800 mb-2 last:mb-0">
                          <span className="font-medium">Row {error.row}:</span> {error.error}
                        </div>
                      ))}
                      {importResult.errors.length > 5 && (
                        <p className="text-sm text-red-700 font-medium">
                          ... and {importResult.errors.length - 5} more errors
                        </p>
                      )}
                    </div>

                    {importResult.failedRowsCsv && (
                      <button
                        onClick={downloadFailedRows}
                        className="inline-flex items-center px-3 py-2 text-sm font-medium text-red-700 bg-red-50 border border-red-300 rounded-md hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                      >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        Download Failed Rows CSV
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-3">
                <button
                  onClick={handleStartOver}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Import Another File
                </button>
                <button
                  onClick={handleClose}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Close
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
};

export default CsvImportModal;
