import { Injectable, ConflictException } from '@nestjs/common';
import { Types } from 'mongoose';
import { WorkspacesRepository, CreateWorkspaceData } from './repositories/workspaces.repository.js';
import { WorkspaceDocument } from './schemas/workspace.schema.js';

@Injectable()
export class WorkspacesService {
    constructor(private readonly workspacesRepository: WorkspacesRepository) {}

    async createWorkspace(name: string, ownerId: Types.ObjectId): Promise<WorkspaceDocument> {
        const slug: string = name.toLowerCase().trim().replace(/\s+/g, '-');

        const existingWorkspace: WorkspaceDocument | null = await this.workspacesRepository.findOne(
            { slug },
        );

        if (existingWorkspace) {
            throw new ConflictException('Workspace already exists');
        }

        const data: CreateWorkspaceData = {
            name,
            slug,
            ownerId,
        };

        return this.workspacesRepository.create(data);
    }

    async findById(id: Types.ObjectId): Promise<WorkspaceDocument | null> {
        return this.workspacesRepository.findById(id);
    }

    async findByOwner(ownerId: Types.ObjectId): Promise<WorkspaceDocument[]> {
        return this.workspacesRepository.findAll({ ownerId });
    }

    async findAllWorkspaces(): Promise<WorkspaceDocument[]> {
        return this.workspacesRepository.findAll({});
    }
}
