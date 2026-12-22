import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { Template } from '../schemas/template.schema.js';
import { BaseRepository } from '../../common/repositories/base.repository.js';

export interface CreateTemplateData {
    name: string;
    type: 'text' | 'image';
    content: string;

    // Cloudinary image details
    imageUrl?: string;
    imageName?: string;
    imagePublicId?: string;
    imageUploadedAt?: Date;

    workspaceId: Types.ObjectId;
    createdBy: Types.ObjectId;
}

@Injectable()
export class TemplatesRepository extends BaseRepository<Template> {
    constructor(
        @InjectModel(Template.name)
        templateModel: Model<Template>,
    ) {
        super(templateModel);
    }
}
