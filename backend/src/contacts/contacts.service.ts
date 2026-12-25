import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';

import { Types } from 'mongoose';

import { ContactsRepository, CreateContactData } from './repositories/contacts.repository.js';

import { WorkspaceMembersService } from '../workspace-members/workspace-members.service.js';

import { CreateContactDto } from './dto/create-contact.dto.js';
import { ContactDocument } from './schemas/contact.schema.js';

@Injectable()
export class ContactsService {
    constructor(
        private readonly contactsRepository: ContactsRepository,
        private readonly workspaceMembersService: WorkspaceMembersService,
    ) {}

    private async checkWorkspaceMembership(
        workspaceId: Types.ObjectId,
        userId: Types.ObjectId,
    ): Promise<void> {
        const isMember: boolean = await this.workspaceMembersService.isWorkspaceMember(
            workspaceId,
            userId,
        );

        if (!isMember) {
            throw new ForbiddenException('You are not a member of this workspace');
        }
    }

    // CREATE CONTACT
    async create(
        dto: CreateContactDto,
        workspaceId: Types.ObjectId,
        userId: Types.ObjectId,
    ): Promise<ContactDocument> {
        await this.checkWorkspaceMembership(workspaceId, userId);

        const data: CreateContactData = {
            ...dto,
            workspaceId,
            createdBy: userId,
        };

        return this.contactsRepository.create(data);
    }

    // GET ALL CONTACTS
    async findAll(workspaceId: Types.ObjectId, userId: Types.ObjectId): Promise<ContactDocument[]> {
        await this.checkWorkspaceMembership(workspaceId, userId);

        return this.contactsRepository.findAll({ workspaceId });
    }

    // GET SINGLE CONTACT
    async findOne(
        id: Types.ObjectId,
        workspaceId: Types.ObjectId,
        userId: Types.ObjectId,
    ): Promise<ContactDocument> {
        await this.checkWorkspaceMembership(workspaceId, userId);

        const contact: ContactDocument | null = await this.contactsRepository.findById(id, {
            workspaceId,
        });

        if (!contact) {
            throw new NotFoundException('Contact not found');
        }

        return contact;
    }

    // UPDATE CONTACT
    async update(
        id: Types.ObjectId,
        workspaceId: Types.ObjectId,
        userId: Types.ObjectId,
        dto: Partial<CreateContactDto>,
    ): Promise<ContactDocument> {
        await this.checkWorkspaceMembership(workspaceId, userId);

        const contact: ContactDocument | null = await this.contactsRepository.update(
            id,
            { workspaceId },
            dto,
        );

        if (!contact) {
            throw new NotFoundException('Contact not found');
        }

        return contact;
    }

    // DELETE CONTACT
    async remove(
        id: Types.ObjectId,
        workspaceId: Types.ObjectId,
        userId: Types.ObjectId,
    ): Promise<ContactDocument> {
        await this.checkWorkspaceMembership(workspaceId, userId);

        const contact: ContactDocument | null = await this.contactsRepository.delete(id, {
            workspaceId,
        });

        if (!contact) {
            throw new NotFoundException('Contact not found');
        }

        return contact;
    }
}
