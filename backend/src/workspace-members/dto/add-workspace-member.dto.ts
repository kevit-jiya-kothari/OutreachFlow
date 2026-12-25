import { IsEmail, IsEnum, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class AddWorkspaceMemberDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    name: string;

    @IsEmail()
    @IsNotEmpty()
    email: string;

    @IsEnum(['editor', 'viewer'])
    role: 'editor' | 'viewer' = 'viewer';
}
