import {
    BadRequestException,
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Post,
    Put,
    Query,
    Req,
    UseGuards,
    UseInterceptors,
    UploadedFile,
    ParseFilePipe,
    MaxFileSizeValidator,
    FileTypeValidator,
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';
import type { Request } from 'express';
import { Types } from 'mongoose';
import { TemplatesService } from './templates.service.js';
import { CreateTemplateDto } from './dto/create-template.dto.js';
import { TemplateDocument } from './schemas/template.schema.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';

interface MulterFile {
    buffer: Buffer;
    originalname: string;
    mimetype: string;
    size: number;
}

interface AuthenticatedRequest extends Request {
    user: {
        sub: string;
        email: string;
    };
}

interface ImageUploadResponse {
    imageUrl: string;
    imageName: string;
    imagePublicId: string;
    imageUploadedAt: string;
}

@Controller('templates')
@UseGuards(JwtAuthGuard)
export class TemplatesController {
    constructor(
        private readonly templatesService: TemplatesService,
        private readonly cloudinaryService: CloudinaryService,
    ) {}

    private parseObjectId(id: string): Types.ObjectId {
        if (!Types.ObjectId.isValid(id)) {
            throw new BadRequestException('Invalid ID');
        }

        return new Types.ObjectId(id);
    }

    // Upload an image to Cloudinary
    @Post('upload-image')
    @UseInterceptors(
        FileInterceptor('image', {
            limits: {
                fileSize: 5 * 1024 * 1024,
            },
            fileFilter: (_request, file, callback) => {
                const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];

                if (!allowedMimeTypes.includes(file.mimetype)) {
                    callback(
                        new BadRequestException(
                            'Only JPG, JPEG, PNG and WEBP images are supported.',
                        ),
                        false,
                    );
                    return;
                }

                callback(null, true);
            },
        }),
    )
    async uploadImage(
        @UploadedFile(
            new ParseFilePipe({
                validators: [
                    new MaxFileSizeValidator({
                        maxSize: 5 * 1024 * 1024,
                    }),
                    new FileTypeValidator({
                        fileType: /^image\/(jpeg|png|webp)$/,
                    }),
                ],
            }),
        )
        file: MulterFile,
    ): Promise<ImageUploadResponse> {
        const result = await this.cloudinaryService.uploadImage(file);

        return {
            imageUrl: result.secure_url,
            imageName: file.originalname,
            imagePublicId: result.public_id,
            imageUploadedAt: result.created_at,
        };
    }

    @Post()
    async create(
        @Body() dto: CreateTemplateDto,
        @Query('workspaceId') workspaceId: string,
        @Req() request: AuthenticatedRequest,
    ): Promise<TemplateDocument> {
        return this.templatesService.create(
            dto,
            this.parseObjectId(workspaceId),
            this.parseObjectId(request.user.sub),
        );
    }

    @Get()
    async findAll(@Query('workspaceId') workspaceId: string): Promise<TemplateDocument[]> {
        return this.templatesService.findAll(this.parseObjectId(workspaceId));
    }

    @Get(':id')
    async findOne(
        @Param('id') id: string,
        @Query('workspaceId') workspaceId: string,
    ): Promise<TemplateDocument> {
        return this.templatesService.findOne(
            this.parseObjectId(id),
            this.parseObjectId(workspaceId),
        );
    }

    @Put(':id')
    async update(
        @Param('id') id: string,
        @Query('workspaceId') workspaceId: string,
        @Body() dto: CreateTemplateDto,
    ): Promise<TemplateDocument> {
        return this.templatesService.update(
            this.parseObjectId(id),
            this.parseObjectId(workspaceId),
            dto,
        );
    }

    @Delete(':id')
    async delete(
        @Param('id') id: string,
        @Query('workspaceId') workspaceId: string,
    ): Promise<TemplateDocument> {
        return this.templatesService.delete(
            this.parseObjectId(id),
            this.parseObjectId(workspaceId),
        );
    }
}
