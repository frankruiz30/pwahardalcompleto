import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Upload, X } from 'lucide-react';

interface FileUploadProps {
  onFileUpload: (file: File) => void;
  onClose: () => void;
}

export function FileUpload({ onFileUpload, onClose }: FileUploadProps) {
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileUpload(file);
    }
  };

  return (
    <Card className="p-4 border shadow-lg bg-background">
      <div className="flex justify-between items-center mb-3">
        <h4 className="font-medium">Subir archivo</h4>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>
      
      <div className="border-2 border-dashed rounded-lg p-6 text-center">
        <Upload className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
        <input
          type="file"
          accept="image/*,.pdf,.doc,.docx,.txt"
          onChange={handleFileSelect}
          className="hidden"
          id="file-upload"
        />
        <label htmlFor="file-upload" className="cursor-pointer">
          <div>
            <p className="text-sm text-muted-foreground mb-1">
              Haz clic para seleccionar un archivo
            </p>
            <p className="text-xs text-muted-foreground">
              Máximo 10MB - Imágenes, PDF, DOC, TXT
            </p>
          </div>
        </label>
      </div>
    </Card>
  );
}