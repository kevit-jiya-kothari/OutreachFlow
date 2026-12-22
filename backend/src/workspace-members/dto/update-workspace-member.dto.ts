import { IsIn } from 'class-validator';

export class UpdateWorkspaceMemberDto {
    @IsIn(['viewer', 'editor'])
    role: 'viewer' | 'editor';
}
