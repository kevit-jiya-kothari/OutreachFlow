import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Workspace } from '../schemas/workspace.schema.js';
import { BaseRepository } from '../../common/repositories/base.repository.js';

export interface CreateWorkspaceData {
    name: string;
    slug: string;
    ownerId: Types.ObjectId;
}

@Injectable()
export class WorkspacesRepository extends BaseRepository<Workspace> {
    constructor(
        @InjectModel(Workspace.name)
        workspaceModel: Model<Workspace>,
    ) {
        super(workspaceModel);
    }
}
