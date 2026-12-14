import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { WorkspaceMember } from '../schemas/workspace-member.schema.js';
import { BaseRepository } from '../../common/repositories/base.repository.js';

export interface CreateWorkspaceMemberData {
    workspaceId: Types.ObjectId;
    userId: Types.ObjectId;
    role: 'owner' | 'admin' | 'member';
}

@Injectable()
export class WorkspaceMembersRepository extends BaseRepository<WorkspaceMember> {
    constructor(
        @InjectModel(WorkspaceMember.name)
        memberModel: Model<WorkspaceMember>,
    ) {
        super(memberModel);
    }
}
