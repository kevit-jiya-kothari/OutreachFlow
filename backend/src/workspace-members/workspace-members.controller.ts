import {
    Controller,
    Post,
    Get,
    Patch,
    Delete,
    Body,
    Param,
    Req,
    UseGuards,
    BadRequestException,
} from '@nestjs/common';
import type { Request } from 'express';
import { Types } from 'mongoose';
import { WorkspaceMembersService } from './workspace-members.service.js';
import { AddWorkspaceMemberDto } from './dto/add-workspace-member.dto.js';
import { UpdateWorkspaceMemberDto } from './dto/update-workspace-member.dto.js';
import { WorkspaceMemberDocument } from './schemas/workspace-member.schema.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

interface AuthenticatedRequest extends Request {
    user: {
        sub: string;
        email: string;
    };
}

@Controller('workspace-members')
@UseGuards(JwtAuthGuard)
export class WorkspaceMembersController {
    constructor(private readonly membersService: WorkspaceMembersService) {}

    @Get('my-workspaces')
    async getMyWorkspaces(@Req() request: AuthenticatedRequest): Promise<unknown[]> {
        const userId = new Types.ObjectId(request.user.sub);

        return this.membersService.getUserWorkspaces(userId);
    }

    @Post(':workspaceId')
    async addMember(
        @Param('workspaceId') workspaceId: string,
        @Body() dto: AddWorkspaceMemberDto,
        @Req() request: AuthenticatedRequest,
    ): Promise<WorkspaceMemberDocument> {
        if (!Types.ObjectId.isValid(workspaceId) || !Types.ObjectId.isValid(request.user.sub)) {
            throw new BadRequestException('Invalid workspace or requesting user ID');
        }

        const workspaceObjectId = new Types.ObjectId(workspaceId);
        const requestingUserId = new Types.ObjectId(request.user.sub);

        return this.membersService.addMember(
            workspaceObjectId,
            requestingUserId,
            dto.name,
            dto.email,
            dto.role,
        );
    }

    @Get(':workspaceId')
    async getWorkspaceMembers(
        @Param('workspaceId') workspaceId: string,
        @Req() request: AuthenticatedRequest,
    ): Promise<unknown[]> {
        if (!Types.ObjectId.isValid(workspaceId) || !Types.ObjectId.isValid(request.user.sub)) {
            throw new BadRequestException('Invalid workspace ID');
        }

        return this.membersService.getWorkspaceMembers(
            new Types.ObjectId(workspaceId),
            new Types.ObjectId(request.user.sub),
        );
    }

    @Patch(':workspaceId/:memberId')
    async updateMemberRole(
        @Param('workspaceId') workspaceId: string,
        @Param('memberId') memberId: string,
        @Body() dto: UpdateWorkspaceMemberDto,
        @Req() request: AuthenticatedRequest,
    ): Promise<WorkspaceMemberDocument> {
        if (
            !Types.ObjectId.isValid(workspaceId) ||
            !Types.ObjectId.isValid(memberId) ||
            !Types.ObjectId.isValid(request.user.sub)
        ) {
            throw new BadRequestException('Invalid workspace or member ID');
        }

        return this.membersService.updateMemberRole(
            new Types.ObjectId(workspaceId),
            new Types.ObjectId(memberId),
            new Types.ObjectId(request.user.sub),
            dto.role,
        );
    }

    @Delete(':workspaceId/:memberId')
    async removeMember(
        @Param('workspaceId') workspaceId: string,
        @Param('memberId') memberId: string,
        @Req() request: AuthenticatedRequest,
    ): Promise<WorkspaceMemberDocument> {
        if (
            !Types.ObjectId.isValid(workspaceId) ||
            !Types.ObjectId.isValid(memberId) ||
            !Types.ObjectId.isValid(request.user.sub)
        ) {
            throw new BadRequestException('Invalid workspace or member ID');
        }

        return this.membersService.removeMember(
            new Types.ObjectId(workspaceId),
            new Types.ObjectId(memberId),
            new Types.ObjectId(request.user.sub),
        );
    }
}
