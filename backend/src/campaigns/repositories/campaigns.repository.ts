import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Campaign } from '../schemas/campaign.schema.js';
import { BaseRepository } from '../../common/repositories/base.repository.js';

export interface CreateCampaignData {
    name: string;
    templateId: Types.ObjectId;
    targetTags: ('lead' | 'premium' | 'VIP')[];
    status: 'draft' | 'running' | 'completed';
    scheduledAt?: Date;
    workspaceId: Types.ObjectId;
    createdBy: Types.ObjectId;
}

@Injectable()
export class CampaignsRepository extends BaseRepository<Campaign> {
    constructor(
        @InjectModel(Campaign.name)
        campaignModel: Model<Campaign>,
    ) {
        super(campaignModel);
    }
}
