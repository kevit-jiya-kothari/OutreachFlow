import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type TemplateDocument = HydratedDocument<Template>;

@Schema({ timestamps: true })
export class Template {
    @Prop({ required: true, trim: true })
    name: string;

    @Prop({
        type: String,
        enum: ['text', 'image'],
        required: true,
    })
    type: 'text' | 'image';

    @Prop({ required: true, trim: true })
    content: string;

    // Cloudinary image URL
    @Prop({ trim: true })
    imageUrl?: string;

    // Original uploaded image filename
    @Prop({ trim: true })
    imageName?: string;

    // Cloudinary public ID used for deleting images
    @Prop({ trim: true })
    imagePublicId?: string;

    // Image upload timestamp
    @Prop({ type: Date })
    imageUploadedAt?: Date;

    @Prop({
        type: Types.ObjectId,
        ref: 'Workspace',
        required: true,
    })
    workspaceId: Types.ObjectId;

    @Prop({
        type: Types.ObjectId,
        ref: 'User',
        required: true,
    })
    createdBy: Types.ObjectId;
}

export const TemplateSchema = SchemaFactory.createForClass(Template);
