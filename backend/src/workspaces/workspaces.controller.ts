import { Controller, Post, Get, Body, Req, UseGuards, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';
import { Types } from 'mongoose';
import { WorkspacesService } from './workspaces.service.js';
import { CreateWorkspaceDto } from './dto/create-workspace.dto.js';
import { WorkspaceDocument } from './schemas/workspace.schema.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { UsersService } from '../users/users.service.js';

interface AuthenticatedRequest extends Request {
    user: {
        sub: string;
        email: string;
    };
}

@Controller('workspaces')
@UseGuards(JwtAuthGuard)
export class WorkspacesController {
    constructor(
        private readonly workspacesService: WorkspacesService,
        private readonly usersService: UsersService,
    ) {}

    @Post()
    async createWorkspace(
        @Body() dto: CreateWorkspaceDto,
        @Req() request: AuthenticatedRequest,
    ): Promise<WorkspaceDocument> {
        const ownerId: Types.ObjectId = new Types.ObjectId(request.user.sub);

        return this.workspacesService.createWorkspace(dto.name, ownerId);
    }

    @Get()
    async findMyWorkspaces(@Req() request: AuthenticatedRequest): Promise<WorkspaceDocument[]> {
        const userId = new Types.ObjectId(request.user.sub);

        const user = await this.usersService.findById(userId);

        if (!user) {
            throw new UnauthorizedException('User not found');
        }

        if (user.isSuperAdmin) {
            return this.workspacesService.findAllWorkspaces();
        }

        return this.workspacesService.findByOwner(userId);
    }
}
