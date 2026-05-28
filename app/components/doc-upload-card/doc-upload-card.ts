import { Component, Input, Output, EventEmitter, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-doc-upload-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './doc-upload-card.html',
  styleUrl: './doc-upload-card.scss'
})
export class DocUploadCardComponent {
  @Input() label!: string;
  @Input() description = 'Supports PDF format (Max 5MB)';
  @Input() isRequired = true;
  @Input() fieldName!: string;
  
  @Output() fileSelected = new EventEmitter<{ fieldName: string, file: File | null }>();

  file: File | null = null;
  isDragActive = false;
  isUploading = false;
  uploadProgress = 0;
  errorMessage = '';

  constructor(private toastService: ToastService) {}

  @HostListener('dragover', ['$event'])
  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragActive = true;
  }

  @HostListener('dragleave', ['$event'])
  onDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragActive = false;
  }

  @HostListener('drop', ['$event'])
  onDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragActive = false;
    
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.handleFile(files[0]);
    }
  }

  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.handleFile(input.files[0]);
    }
  }

  handleFile(file: File) {
    this.errorMessage = '';
    
    // Type validation: PDF only
    if (file.type !== 'application/pdf' && !file.name.endsWith('.pdf')) {
      this.errorMessage = 'Invalid file type. Only PDF documents are allowed.';
      this.toastService.showError(`Error uploading ${this.label}: Only PDF allowed.`);
      return;
    }

    // Size validation: 5MB
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      this.errorMessage = 'File exceeds maximum limit of 5MB.';
      this.toastService.showError(`Error uploading ${this.label}: Exceeds 5MB.`);
      return;
    }

    this.file = file;
    this.simulateUpload();
  }

  simulateUpload() {
    this.isUploading = true;
    this.uploadProgress = 0;

    const interval = setInterval(() => {
      if (this.uploadProgress < 100) {
        this.uploadProgress += 20;
      } else {
        clearInterval(interval);
        this.isUploading = false;
        this.fileSelected.emit({ fieldName: this.fieldName, file: this.file });
        this.toastService.showSuccess(`${this.label} uploaded successfully.`);
      }
    }, 150);
  }

  deleteFile() {
    this.file = null;
    this.uploadProgress = 0;
    this.isUploading = false;
    this.errorMessage = '';
    this.fileSelected.emit({ fieldName: this.fieldName, file: null });
  }

  triggerPreview() {
    if (this.file) {
      const fileUrl = URL.createObjectURL(this.file);
      window.open(fileUrl, '_blank');
    } else {
      this.toastService.showInfo('No document loaded for preview.', 3000);
    }
  }

  formatBytes(bytes: number, decimals = 2) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  }
}
