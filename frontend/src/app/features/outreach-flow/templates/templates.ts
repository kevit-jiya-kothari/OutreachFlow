import { Component, OnInit, OnDestroy, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { WorkspaceContextService } from '../../../core/services/workspace-context.service';

interface Template {
  _id: string;
  name: string;
  type: 'text' | 'image';
  content: string;

  imageUrl?: string;
  imageName?: string;
  imagePublicId?: string;
  imageUploadedAt?: string;

  workspaceId: string;
  createdBy: string;
}

interface TemplateForm {
  name: string;
  type: 'text' | 'image';
  content: string;

  imageUrl: string;
  imageName: string;
  imagePublicId: string;
  imageUploadedAt: string;
}

interface ImageUploadResponse {
  imageUrl: string;
  imageName: string;
  imagePublicId: string;
  imageUploadedAt: string;
}

@Component({
  selector: 'app-templates',
  imports: [CommonModule, FormsModule],
  templateUrl: './templates.html',
  styleUrl: './templates.css',
})
export class Templates implements OnInit, OnDestroy {
  private readonly apiService = inject(ApiService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly workspaceContextService = inject(WorkspaceContextService);

  private workspaceSubscription?: Subscription;
  private successMessageTimeout?: ReturnType<typeof setTimeout>;

  templates: Template[] = [];

  selectedTemplateFilter: 'all' | 'text' | 'image' = 'all';
  selectedWorkspaceId = '';
  selectedRole: 'editor' | 'viewer' | null = null;

  isLoading = false;
  isSaving = false;

  errorMessage = '';
  successMessage = '';

  showForm = false;
  showViewModal = false;

  editingTemplateId: string | null = null;
  selectedTemplate: Template | null = null;

  // IMAGE UPLOAD PROPERTIES
  selectedFile: File | null = null;
  imagePreview = '';

  readonly maxFileSize = 5 * 1024 * 1024;

  readonly allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp'];

  templateForm: TemplateForm = this.getEmptyForm();

  ngOnInit(): void {
    this.subscribeToWorkspaceChanges();
  }

  ngOnDestroy(): void {
    this.workspaceSubscription?.unsubscribe();
    this.clearSuccessMessageTimeout();
  }

  // EMPTY FORM
  private getEmptyForm(): TemplateForm {
    return {
      name: '',
      type: 'text',
      content: '',
      imageUrl: '',
      imageName: '',
      imagePublicId: '',
      imageUploadedAt: '',
    };
  }

  // CLEAR SUCCESS MESSAGE TIMER
  private clearSuccessMessageTimeout(): void {
    if (this.successMessageTimeout) {
      clearTimeout(this.successMessageTimeout);
      this.successMessageTimeout = undefined;
    }
  }

  // DISPLAY SUCCESS MESSAGE FOR 3 SECONDS
  private showSuccessMessage(message: string): void {
    this.clearSuccessMessageTimeout();

    this.successMessage = message;
    this.cdr.markForCheck();

    this.successMessageTimeout = setTimeout(() => {
      this.successMessage = '';
      this.successMessageTimeout = undefined;
      this.cdr.markForCheck();
    }, 3000);
  }

  // SUBSCRIBE TO WORKSPACE CHANGES
  subscribeToWorkspaceChanges(): void {
    this.workspaceSubscription = this.workspaceContextService.workspace$.subscribe((workspace) => {
      // Clear messages from the previous workspace.
      this.clearSuccessMessageTimeout();
      this.successMessage = '';
      this.errorMessage = '';

      if (workspace) {
        this.selectedWorkspaceId = workspace.workspaceId;
        this.selectedRole = workspace.role;

        this.showForm = false;
        this.showViewModal = false;
        this.selectedTemplate = null;

        this.resetForm();
        this.loadTemplates(workspace.workspaceId);
      } else {
        this.selectedWorkspaceId = '';
        this.selectedRole = null;
        this.templates = [];
        this.isLoading = false;

        this.showForm = false;
        this.showViewModal = false;

        this.resetForm();
        this.cdr.markForCheck();
      }
    });
  }

  // LOAD TEMPLATES
  loadTemplates(workspaceId: string): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.templates = [];

    this.apiService.get<Template[]>(`api/templates?workspaceId=${workspaceId}`).subscribe({
      next: (response: Template[]) => {
        if (this.selectedWorkspaceId !== workspaceId) return;

        this.templates = response;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        if (this.selectedWorkspaceId !== workspaceId) return;

        this.errorMessage = 'Failed to load templates.';
        this.isLoading = false;
        this.cdr.markForCheck();
      },
    });
  }

  // CHECK TEMPLATE MANAGEMENT PERMISSION
  get canManageTemplates(): boolean {
    return this.selectedRole === 'editor';
  }

  // CHECK VIEWER ROLE
  get isViewer(): boolean {
    return this.selectedRole === 'viewer';
  }

  get filteredTemplates(): Template[] {
    if (this.selectedTemplateFilter === 'all') {
      return this.templates;
    }

    return this.templates.filter((template) => template.type === this.selectedTemplateFilter);
  }
  // OPEN CREATE FORM
  openCreateForm(): void {
    if (!this.canManageTemplates) return;

    this.resetForm();

    this.errorMessage = '';
    this.successMessage = '';

    this.showViewModal = false;
    this.showForm = true;
  }

  // HANDLE TEMPLATE TYPE CHANGE
  onTemplateTypeChange(): void {
    if (this.templateForm.type === 'text') {
      this.clearImageSelection();

      this.templateForm.imageUrl = '';
      this.templateForm.imageName = '';
      this.templateForm.imagePublicId = '';
      this.templateForm.imageUploadedAt = '';
    }

    this.errorMessage = '';
  }

  // SELECT IMAGE
  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    this.errorMessage = '';

    if (!this.allowedImageTypes.includes(file.type)) {
      this.errorMessage = 'Only JPG, JPEG, PNG and WEBP images are supported.';

      input.value = '';
      return;
    }

    if (file.size > this.maxFileSize) {
      this.errorMessage = 'Image size must not exceed 5 MB.';

      input.value = '';
      return;
    }

    this.selectedFile = file;

    // Clear previous image metadata when a replacement is selected.
    this.templateForm.imageUrl = '';
    this.templateForm.imageName = '';
    this.templateForm.imagePublicId = '';
    this.templateForm.imageUploadedAt = '';

    this.createImagePreview(file);
  }

  // CREATE IMAGE PREVIEW
  private createImagePreview(file: File): void {
    const reader = new FileReader();

    reader.onload = () => {
      this.imagePreview = reader.result as string;
      this.cdr.markForCheck();
    };

    reader.onerror = () => {
      this.errorMessage = 'Failed to preview selected image.';
      this.clearImageSelection();
      this.cdr.markForCheck();
    };

    reader.readAsDataURL(file);
  }

  // REMOVE SELECTED IMAGE
  removeSelectedImage(): void {
    this.clearImageSelection();

    this.templateForm.imageUrl = '';
    this.templateForm.imageName = '';
    this.templateForm.imagePublicId = '';
    this.templateForm.imageUploadedAt = '';

    this.errorMessage = '';
  }

  // CLEAR IMAGE SELECTION
  private clearImageSelection(): void {
    this.selectedFile = null;
    this.imagePreview = '';

    const input = document.getElementById('templateImage') as HTMLInputElement | null;

    if (input) {
      input.value = '';
    }
  }

  // UPLOAD IMAGE TO CLOUDINARY THROUGH BACKEND
  private uploadImage(): void {
    if (!this.selectedFile) {
      this.saveTemplateToBackend();
      return;
    }

    const formData = new FormData();

    formData.append('image', this.selectedFile);

    this.apiService.post<ImageUploadResponse>('api/templates/upload-image', formData).subscribe({
      next: (response: ImageUploadResponse) => {
        this.templateForm.imageUrl = response.imageUrl;
        this.templateForm.imageName = response.imageName;
        this.templateForm.imagePublicId = response.imagePublicId;
        this.templateForm.imageUploadedAt = response.imageUploadedAt;

        this.selectedFile = null;

        this.saveTemplateToBackend();
      },
      error: () => {
        this.errorMessage = 'Image upload failed. Please try again.';
        this.isSaving = false;
        this.cdr.markForCheck();
      },
    });
  }

  // SAVE TEMPLATE
  saveTemplate(): void {
    if (!this.canManageTemplates || !this.selectedWorkspaceId) return;

    if (!this.templateForm.name.trim() || !this.templateForm.content.trim()) {
      this.errorMessage = 'Please fill in all required fields.';
      return;
    }

    if (this.templateForm.type === 'image' && !this.selectedFile && !this.templateForm.imageUrl) {
      this.errorMessage = 'Please select an image.';
      return;
    }

    this.isSaving = true;

    this.errorMessage = '';
    this.successMessage = '';

    if (this.templateForm.type === 'image') {
      this.uploadImage();
    } else {
      this.saveTemplateToBackend();
    }
  }

  // SAVE TEMPLATE TO BACKEND
  private saveTemplateToBackend(): void {
    const workspaceId = this.selectedWorkspaceId;
    const editingId = this.editingTemplateId;

    const payload = {
      name: this.templateForm.name.trim(),
      type: this.templateForm.type,
      content: this.templateForm.content.trim(),

      ...(this.templateForm.type === 'image'
        ? {
            imageUrl: this.templateForm.imageUrl,
            imageName: this.templateForm.imageName,
            imagePublicId: this.templateForm.imagePublicId,
            imageUploadedAt: this.templateForm.imageUploadedAt,
          }
        : {}),
    };

    const request = editingId
      ? this.apiService.put<Template>(
          `api/templates/${editingId}?workspaceId=${workspaceId}`,
          payload,
        )
      : this.apiService.post<Template>(`api/templates?workspaceId=${workspaceId}`, payload);

    request.subscribe({
      next: () => {
        if (this.selectedWorkspaceId !== workspaceId) return;

        this.showSuccessMessage(
          editingId ? 'Template updated successfully.' : 'Template created successfully.',
        );

        this.showForm = false;
        this.resetForm();

        this.loadTemplates(workspaceId);

        this.isSaving = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Failed to save template.';
        this.isSaving = false;
        this.cdr.markForCheck();
      },
    });
  }

  // VIEW TEMPLATE
  viewTemplate(templateId: string): void {
    if (!this.selectedWorkspaceId) return;

    const workspaceId = this.selectedWorkspaceId;

    this.errorMessage = '';

    this.apiService
      .get<Template>(`api/templates/${templateId}?workspaceId=${workspaceId}`)
      .subscribe({
        next: (response: Template) => {
          if (this.selectedWorkspaceId !== workspaceId) return;

          this.selectedTemplate = response;
          this.showViewModal = true;
          this.showForm = false;

          this.cdr.markForCheck();
        },
        error: () => {
          this.errorMessage = 'Failed to load template details.';
          this.cdr.markForCheck();
        },
      });
  }

  // CLOSE VIEW MODAL
  closeViewModal(): void {
    this.showViewModal = false;
    this.selectedTemplate = null;
  }

  // EDIT TEMPLATE
  editTemplate(template: Template): void {
    if (!this.canManageTemplates) return;

    this.editingTemplateId = template._id;

    this.templateForm = {
      name: template.name,
      type: template.type,
      content: template.content,

      imageUrl: template.imageUrl ?? '',
      imageName: template.imageName ?? '',
      imagePublicId: template.imagePublicId ?? '',
      imageUploadedAt: template.imageUploadedAt ?? '',
    };

    this.selectedFile = null;
    this.imagePreview = template.imageUrl ?? '';

    this.errorMessage = '';
    this.successMessage = '';

    this.showViewModal = false;
    this.selectedTemplate = null;
    this.showForm = true;
  }

  // DELETE TEMPLATE
  deleteTemplate(templateId: string): void {
    if (!this.canManageTemplates || !this.selectedWorkspaceId) return;

    if (!confirm('Are you sure you want to delete this template?')) {
      return;
    }

    const workspaceId = this.selectedWorkspaceId;

    this.apiService
      .delete<Template>(`api/templates/${templateId}?workspaceId=${workspaceId}`)
      .subscribe({
        next: () => {
          if (this.selectedWorkspaceId !== workspaceId) return;

          this.showSuccessMessage('Template deleted successfully.');

          this.loadTemplates(workspaceId);
          this.cdr.markForCheck();
        },
        error: () => {
          this.errorMessage = 'Failed to delete template.';
          this.cdr.markForCheck();
        },
      });
  }

  // RESET FORM
  resetForm(): void {
    this.editingTemplateId = null;
    this.templateForm = this.getEmptyForm();

    this.clearImageSelection();
  }

  // CANCEL FORM
  cancelForm(): void {
    this.showForm = false;

    this.resetForm();

    this.errorMessage = '';
  }
}
