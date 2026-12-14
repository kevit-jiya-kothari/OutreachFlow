import {
    Model,
    HydratedDocument,
    Types,
    QueryFilter,
    UpdateQuery,
    DeleteResult,
    UpdateResult,
} from 'mongoose';

export abstract class BaseRepository<T> {
    constructor(protected readonly model: Model<T>) {}

    // CREATE
    async create(data: Partial<T>): Promise<HydratedDocument<T>> {
        return this.model.create(data);
    }

    // FIND ALL
    async findAll(filter: QueryFilter<T> = {}): Promise<HydratedDocument<T>[]> {
        return this.model.find(filter).exec();
    }

    // FIND BY ID
    async findById(
        id: Types.ObjectId,
        filter: QueryFilter<T> = {},
    ): Promise<HydratedDocument<T> | null> {
        return this.model
            .findOne({
                _id: id,
                ...filter,
            })
            .exec();
    }

    // FIND ONE
    async findOne(filter: QueryFilter<T>): Promise<HydratedDocument<T> | null> {
        return this.model.findOne(filter).exec();
    }

    // UPDATE BY ID
    async update(
        id: Types.ObjectId,
        filter: QueryFilter<T>,
        data: UpdateQuery<T>,
    ): Promise<HydratedDocument<T> | null> {
        return this.model
            .findOneAndUpdate(
                {
                    _id: id,
                    ...filter,
                },
                data,
                {
                    new: true,
                    runValidators: true,
                },
            )
            .exec();
    }

    // UPDATE MANY
    async updateMany(filter: QueryFilter<T>, data: UpdateQuery<T>): Promise<UpdateResult> {
        return this.model.updateMany(filter, data, { runValidators: true }).exec();
    }

    // DELETE BY ID
    async delete(
        id: Types.ObjectId,
        filter: QueryFilter<T> = {},
    ): Promise<HydratedDocument<T> | null> {
        return this.model
            .findOneAndDelete({
                _id: id,
                ...filter,
            })
            .exec();
    }

    // DELETE MANY
    async deleteMany(filter: QueryFilter<T>): Promise<DeleteResult> {
        return this.model.deleteMany(filter).exec();
    }

    // COUNT DOCUMENTS
    async count(filter: QueryFilter<T> = {}): Promise<number> {
        return this.model.countDocuments(filter).exec();
    }

    // CHECK EXISTENCE
    async exists(filter: QueryFilter<T>): Promise<boolean> {
        const result = await this.model.exists(filter);
        return result !== null;
    }

    // PAGINATION
    async findWithPagination(
        filter: QueryFilter<T>,
        page: number,
        limit: number,
    ): Promise<{
        data: HydratedDocument<T>[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }> {
        const skip: number = (page - 1) * limit;

        const [data, total] = await Promise.all([
            this.model.find(filter).skip(skip).limit(limit).exec(),

            this.model.countDocuments(filter).exec(),
        ]);

        return {
            data,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }
}
