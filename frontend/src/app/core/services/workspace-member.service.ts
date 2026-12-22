import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface UserWorkspace {
  _id: string;
  workspaceId: {
    _id: string;
    name: string;
    slug: string;
    createdAt: string;
  };
  userId: {
    _id: string;
    name: string;
    email: string;
  };
  role: 'editor' | 'viewer';
}

@Injectable({
  providedIn: 'root',
})
export class WorkspaceMemberService {
  private readonly apiService = inject(ApiService);

  getMyWorkspaces(): Observable<UserWorkspace[]> {
    return this.apiService.get<UserWorkspace[]>('api/workspace-members/my-workspaces');
  }
}
