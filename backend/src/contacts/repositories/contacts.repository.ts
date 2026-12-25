import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { Contact } from '../schemas/contact.schema.js';
import { BaseRepository } from '../../common/repositories/base.repository.js';

export interface CreateContactData {
    name: string;
    email: string;
    phone: string;
    tags?: ('lead' | 'premium' | 'VIP')[];
    workspaceId: Types.ObjectId;
    createdBy: Types.ObjectId;
}

@Injectable()
export class ContactsRepository extends BaseRepository<Contact> {
    constructor(
        @InjectModel(Contact.name)
        contactModel: Model<Contact>,
    ) {
        super(contactModel);
    }
}
