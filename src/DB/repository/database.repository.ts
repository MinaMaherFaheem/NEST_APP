import { ApplyBasicCreateCasting, CreateOptions, DeepPartial, DeleteResult, FlattenMaps, HydratedDocument, Model, MongooseUpdateQueryOptions, PopulateOption, PopulateOptions, ProjectionType, QueryOptions, Require_id, StrictRootFilterOperators, Types, UpdateQuery, UpdateWriteOpResult } from "mongoose";


export type Lean<T> = FlattenMaps<T>;

export abstract class DatabaseRepository<TRowDocument , TDocument= HydratedDocument<TRowDocument>> {
    protected constructor(protected model: Model<TDocument>){}


    async findById({
        id,
        options,
        select
    }: {
        id?: Types.ObjectId;
        options?: QueryOptions<TRowDocument> | null;
        select?: ProjectionType<TRowDocument> | null;
    }) : Promise<TDocument | null | Lean<TDocument>> {
        const doc = this.model.findById(id).select(select || '');
        if (options?.populate) {
            doc.populate(options.populate as PopulateOptions[])
        }
        if (options?.lean) {
            doc.lean(options.lean)
        }
        return (await doc.exec()) as TDocument | null | Lean<TDocument>;
    }

    async find({
        filter,
        options,
        select
    }: {
        filter?: StrictRootFilterOperators<TRowDocument>;
        options?: QueryOptions<TRowDocument> | null;
        select?: ProjectionType<TRowDocument> | null;
    }) : Promise<TDocument[] | [] | Lean<TDocument>[]> {
        const doc = this.model.find(filter || {}).select(select || '');
        if (options?.populate) {
            doc.populate(options.populate as PopulateOptions[])
        }
        if (options?.skip) {
            doc.skip(options.skip)
        }
        if (options?.limit) {
            doc.limit(options.limit)
        }
        if (options?.lean) {
            doc.lean(options.lean)
        }
        return await doc.exec();
    }

    async findOne({
        filter,
        options,
        select
    }: {
        filter?: StrictRootFilterOperators<TRowDocument>;
        options?: ProjectionType<TDocument> | any | null;
        select?: QueryOptions<TRowDocument> | null;
    }) : Promise<TDocument | null | Lean<TDocument>> {
        const doc = this.model.findOne(filter).select(select || '');
        if (options?.populate) {
            doc.populate(options.populate)
        }
        if (options?.lean) {
            doc.lean(options.lean)
        }
        return (await doc.exec()) as TDocument | null | Lean<TDocument>;
    }

    async paginate({
        filter = {},
        options = {},
        select,
        page = 'all',
        size = 5,
    }: {
        filter: StrictRootFilterOperators<TRowDocument>;
        options?: QueryOptions<TRowDocument> | undefined;
        select?: ProjectionType<TRowDocument> | undefined;
        page?: number | 'all';
        size?: number;
    }) : Promise<{
            docsCount?: number,
            limit?: number,
            pages?: number,
            currentPage?: number | undefined,
            result: TDocument[] | Lean<TDocument>[]
    }>  {
        let docsCount: number | undefined = undefined;
        let pages: number | undefined = undefined;
        if (page !== 'all') {
            page = Math.floor(!page || page < 1 ? 1 : page);
            options.limit = Math.floor(size < 1 || !size ? 5 : size);
            options.skip = (page - 1) * options.limit;

            docsCount = await this.model.countDocuments(filter);
            pages = Math.ceil(docsCount / options.limit);
        }
        const result = await this.model.find({ filter, select, options });
        return {
            docsCount,
            limit: options.limit,
            pages,
            currentPage: page !== 'all' ? page : undefined,
            result
        }
    }

    async create({
        data,
        options = {}
    }: {
data: DeepPartial<ApplyBasicCreateCasting<Require_id<TDocument>>>[],        options?: CreateOptions | undefined;
    }) : Promise<TDocument[]> {
        return (await this.model.create(data, options)) || [];
    }

    async insertMany({
        data
    }: {
        data: Partial<TDocument>[];
    }): Promise<TDocument[]> {
        return (await this.model.insertMany(data)) as TDocument[];
    }

    async updateOne({
        filter,
        update,
        options
    }: {
        filter?: StrictRootFilterOperators<TRowDocument>;
        update: UpdateQuery<TDocument>;
        options?: MongooseUpdateQueryOptions<TDocument> | null;
    }) : Promise<UpdateWriteOpResult> {
        if (Array.isArray(update)) {
            update.push({
                $set: {
                __v: { $add: ['__v', 1] }
                }
            })
            return await this.model.updateOne(filter || {}, update, options)   
        }                               
        return await this.model.updateOne(
            filter || {},
            { $inc: { __v: 1 }, ...update},
            options
        );
    }

    async findOneAndUpdate({
        filter,
        update,
        options = {new: true}
    }: {
        filter?: StrictRootFilterOperators<TRowDocument>;
        update: UpdateQuery<TDocument>;
        options?: QueryOptions<TDocument> | null;
    }) : Promise<TDocument | Lean<TDocument> | null> {
        if (Array.isArray(update)) {
            update.push({
                $set: {
                __v: { $add: ['__v', 1] }
                }
            })
            return await this.model.findOneAndUpdate(filter || {}, update, options)   
        }  
        return await this.model.findOneAndUpdate(
            filter || {},
            {...update, $inc: { __v: 1 }},
            options
        );
    }

    async findOneAndDelete({
        filter
    }: {
        filter?: StrictRootFilterOperators<TRowDocument>;
    }) : Promise<TDocument | Lean<TDocument> | null> {
        return await this.model.findOneAndDelete(
            filter || {}
        );
    }

    async findByIdAndUpdate({
        id,
        update,
        options = { new: true }
    }: {
        id: Types.ObjectId;
        update: UpdateQuery<TDocument>;
        options?: QueryOptions<TDocument> | null;
    }) : Promise<TDocument | Lean<TDocument> | null> {
        return await this.model.findByIdAndUpdate(
            id,
            {...update, $inc: { __v: 1 }},
            options
        );
    }

    async deleteOne({
        filter
    }: {
        filter: StrictRootFilterOperators<TRowDocument>;
    }) : Promise<DeleteResult> {
        return (await this.model.deleteOne(filter || []));
    }

    async deleteMany({
        filter
    }: {
        filter: StrictRootFilterOperators<TRowDocument>;
    }) : Promise<DeleteResult> {
        return (await this.model.deleteMany(filter || []));
    }

}