import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { WorkspaceMember } from '../schemas/workspace-member.schema.js';
import { BaseRepository } from '../../common/repositories/base.repository.js';

@Injectable()
export class WorkspaceMembersRepository extends BaseRepository<WorkspaceMember> {
    constructor(
        @InjectModel(WorkspaceMember.name)
        memberModel: Model<WorkspaceMember>,
    ) {
        super(memberModel);
    }
    async findAllWithDetails(filter: Record<string, unknown>): Promise<unknown[]> {
        return this.model
            .find(filter)
            .populate('workspaceId', 'name slug createdAt ')
            .populate('userId', 'name email')
            .exec();
    }
}
