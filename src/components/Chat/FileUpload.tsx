import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Upload, X } from 'lucide-react';

interface FileUploadProps {
  onFileUpload: (file: File) => void;
  onClose: () => void;
}

export function FileUpload({ onFileUpload, onClose }: FileUploadProps) {
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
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
      
      <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center">
        <Upload className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
        <div className="mb-3">
          <p className="text-sm text-muted-foreground mb-1">
            Selecciona un archivo para subir
          </p>
          <p className="text-xs text-muted-foreground">
            Máximo 10MB - Imágenes, PDF, DOC, TXT
          </p>
        </div>
        
        <input
          type="file"
          onChange={handleFileChange}
          accept="image/*,.pdf,.doc,.docx,.txt"
          className="block w-full text-sm text-muted-foreground
                     file:mr-4 file:py-2 file:px-4
                     file:rounded-lg file:border-0
                     file:text-sm file:font-medium
                     file:bg-primary file:text-primary-foreground
                     hover:file:bg-primary/90 file:cursor-pointer"
        />
      </div>
    </Card>
  );
}