import { IsEnum, IsNotEmpty, IsString, IsUrl, IsDateString, ValidateIf } from 'class-validator';

export class CreateTemplateDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsEnum(['text', 'image'])
    type: 'text' | 'image';

    @IsString()
    @IsNotEmpty()
    content: string;

    // Cloudinary image URL
    @ValidateIf((dto: CreateTemplateDto) => dto.type === 'image')
    @IsString()
    @IsNotEmpty()
    @IsUrl()
    imageUrl?: string;

    // Original image filename
    @ValidateIf((dto: CreateTemplateDto) => dto.type === 'image')
    @IsString()
    @IsNotEmpty()
    imageName?: string;

    // Cloudinary public ID
    @ValidateIf((dto: CreateTemplateDto) => dto.type === 'image')
    @IsString()
    @IsNotEmpty()
    imagePublicId?: string;

    // Image upload timestamp
    @ValidateIf((dto: CreateTemplateDto) => dto.type === 'image')
    @IsDateString()
    imageUploadedAt?: string;
}
