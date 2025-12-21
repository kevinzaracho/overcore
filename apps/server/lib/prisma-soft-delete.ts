/**
 * Prisma Soft Delete Extension
 * 
 * This file implements soft delete functionality for Prisma using extensions.
 * 
 * @remarks
 * The use of `any` types in this file is intentional and unavoidable.
 * Prisma's extension API uses highly dynamic types that cannot be fully
 * typed without losing functionality. The extension context ($parent, $name)
 * and query arguments are dynamically generated based on the schema.
 * 
 * See: https://www.prisma.io/docs/concepts/components/prisma-client/client-extensions
 * See: https://github.com/prisma/prisma/issues/18628 (extension typing limitations)
 * 
 * @module prisma-soft-delete
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

import { Prisma } from "../prisma/generated/client.ts";

/**
 * Models that support soft delete (have deletedAt field)
 */
export const SOFT_DELETE_MODELS = [
  "User",
  "Project",
  "ProjectUserMember",
  "Theme",
  "Page",
] as const;

export type SoftDeleteModel = (typeof SOFT_DELETE_MODELS)[number];

/**
 * Check if a model supports soft delete
 */
export function isSoftDeleteModel(model: string): model is SoftDeleteModel {
  return SOFT_DELETE_MODELS.includes(model as SoftDeleteModel);
}

/**
 * Add deletedAt: null filter to where clause for soft delete models
 */
function addSoftDeleteFilter(args: any): any {
  // Check if deletedAt is already specified (user wants to see deleted records)
  if (args?.where?.deletedAt !== undefined) {
    return args;
  }
  
  return {
    ...args,
    where: {
      ...args?.where,
      deletedAt: null,
    },
  };
}

/**
 * Convert model name to Prisma client property name (camelCase)
 * e.g., "Page" -> "page", "ProjectUserMember" -> "projectUserMember"
 */
function toClientPropertyName(model: string): string {
  return model.charAt(0).toLowerCase() + model.slice(1);
}

/**
 * Prisma extension for soft delete functionality
 * 
 * This extension:
 * 1. Converts delete/deleteMany to update with deletedAt = now()
 * 2. Automatically filters out soft-deleted records in find operations
 * 3. Provides $hardDelete for permanent deletion
 * 4. Provides restore() to undelete records
 */
export function createSoftDeleteExtension() {
  return Prisma.defineExtension((client) => {
    return client.$extends({
      name: "soft-delete",
      query: {
        $allModels: {
          // Convert delete to soft delete
          async delete({ model, args, query }) {
            if (!isSoftDeleteModel(model)) {
              return query(args);
            }

            // Perform soft delete instead - use the base client to do an update
            const clientModel = toClientPropertyName(model);
            return (client as any)[clientModel].update({
              ...args,
              data: { deletedAt: new Date() },
            });
          },

          // Convert deleteMany to soft delete
          async deleteMany({ model, args, query }) {
            if (!isSoftDeleteModel(model)) {
              return query(args);
            }

            // Perform soft delete instead
            const clientModel = toClientPropertyName(model);
            return (client as any)[clientModel].updateMany({
              ...args,
              data: { deletedAt: new Date() },
            });
          },

          // Filter out soft-deleted records in findFirst
          async findFirst({ model, args, query }) {
            if (!isSoftDeleteModel(model)) {
              return query(args);
            }
            return query(addSoftDeleteFilter(args) as any);
          },

          // Filter out soft-deleted records in findFirstOrThrow
          async findFirstOrThrow({ model, args, query }) {
            if (!isSoftDeleteModel(model)) {
              return query(args);
            }
            return query(addSoftDeleteFilter(args) as any);
          },

          // Filter out soft-deleted records in findUnique
          async findUnique({ model, args, query }) {
            if (!isSoftDeleteModel(model)) {
              return query(args);
            }

            // Cast args to any since we know soft delete models have deletedAt
            const typedArgs = args as any;

            // Check if deletedAt is already specified (user wants to see deleted records)
            if (typedArgs?.where?.deletedAt !== undefined) {
              return query(args);
            }

            // For findUnique, we need to add deletedAt to the select to check soft delete status
            const originalSelect = typedArgs?.select;
            const modifiedArgs = originalSelect
              ? {
                  ...typedArgs,
                  select: {
                    ...originalSelect,
                    deletedAt: true,
                  },
                }
              : typedArgs;

            const result = await query(modifiedArgs as any);

            // Check if the result is soft-deleted
            if (result && (result as any).deletedAt != null) {
              return null;
            }

            // Remove deletedAt from result if it wasn't in the original select
            if (result && originalSelect && !originalSelect.deletedAt) {
              delete (result as any).deletedAt;
            }

            return result;
          },

          // Filter out soft-deleted records in findUniqueOrThrow
          async findUniqueOrThrow({ model, args, query }) {
            if (!isSoftDeleteModel(model)) {
              return query(args);
            }

            // Cast args to any since we know soft delete models have deletedAt
            const typedArgs = args as any;

            // Check if deletedAt is already specified (user wants to see deleted records)
            if (typedArgs?.where?.deletedAt !== undefined) {
              return query(args);
            }

            // For findUniqueOrThrow, we need to add deletedAt to the select to check soft delete status
            const originalSelect = typedArgs?.select;
            const modifiedArgs = originalSelect
              ? {
                  ...typedArgs,
                  select: {
                    ...originalSelect,
                    deletedAt: true,
                  },
                }
              : typedArgs;

            const result = await query(modifiedArgs as any);

            if ((result as any).deletedAt != null) {
              throw new Error(`No ${model} found`);
            }

            // Remove deletedAt from result if it wasn't in the original select
            if (originalSelect && !originalSelect.deletedAt) {
              delete (result as any).deletedAt;
            }

            return result;
          },

          // Filter out soft-deleted records in findMany
          async findMany({ model, args, query }) {
            if (!isSoftDeleteModel(model)) {
              return query(args);
            }
            return query(addSoftDeleteFilter(args) as any);
          },

          // Filter out soft-deleted records in count
          async count({ model, args, query }) {
            if (!isSoftDeleteModel(model)) {
              return query(args);
            }
            return query(addSoftDeleteFilter(args) as any);
          },

          // Filter out soft-deleted records in aggregate
          async aggregate({ model, args, query }) {
            if (!isSoftDeleteModel(model)) {
              return query(args);
            }
            return query(addSoftDeleteFilter(args) as any);
          },

          // Filter out soft-deleted records in groupBy
          async groupBy({ model, args, query }) {
            if (!isSoftDeleteModel(model)) {
              return query(args);
            }
            return query(addSoftDeleteFilter(args) as any);
          },
        },
      },
      model: {
        $allModels: {
          /**
           * Hard delete - permanently remove the record
           */
          async hardDelete<T>(
            this: T,
            args: { where: { id: string } }
          ): Promise<any> {
            const context = Prisma.getExtensionContext(this) as any;
            const model = context.$name;
            
            if (!isSoftDeleteModel(model)) {
              throw new Error(`Model ${model} does not support soft delete`);
            }
            
            // Use raw query to permanently delete
            return (client as any).$queryRawUnsafe(
              `DELETE FROM "${model}" WHERE id = $1 RETURNING *`,
              args.where.id
            );
          },

          /**
           * Hard delete many - permanently remove multiple records
           */
          async hardDeleteMany<T>(
            this: T,
            args?: { where?: any }
          ): Promise<any> {
            const context = Prisma.getExtensionContext(this) as any;
            const model = context.$name;
            
            if (!isSoftDeleteModel(model)) {
              throw new Error(`Model ${model} does not support soft delete`);
            }
            
            // Build WHERE clause from args
            if (!args?.where) {
              return (client as any).$queryRawUnsafe(
                `DELETE FROM "${model}" RETURNING *`
              );
            }
            
            // For simple id-based deletion
            if (args.where.id) {
              return (client as any).$queryRawUnsafe(
                `DELETE FROM "${model}" WHERE id = $1 RETURNING *`,
                args.where.id
              );
            }
            
            // For more complex where clauses, need to iterate
            const clientModel = toClientPropertyName(model);
            const toDelete = await (client as any)[clientModel].findMany({
              where: { ...args.where, deletedAt: undefined },
            });
            
            const ids = toDelete.map((r: any) => r.id);
            if (ids.length === 0) return { count: 0 };
            
            await (client as any).$queryRawUnsafe(
              `DELETE FROM "${model}" WHERE id = ANY($1)`,
              ids
            );
            
            return { count: ids.length };
          },

          /**
           * Restore a soft-deleted record
           */
          async restore<T>(
            this: T,
            args: { where: { id: string } }
          ): Promise<any> {
            const context = Prisma.getExtensionContext(this) as any;
            const model = context.$name;
            
            if (!isSoftDeleteModel(model)) {
              throw new Error(`Model ${model} does not support soft delete`);
            }
            
            // Use the base client to bypass the soft delete filter
            const clientModel = toClientPropertyName(model);
            return (client as any)[clientModel].update({
              where: args.where,
              data: { deletedAt: null },
            });
          },

          /**
           * Find records including soft-deleted ones
           */
          async findManyWithDeleted<T>(
            this: T,
            args?: any
          ): Promise<any[]> {
            const context = Prisma.getExtensionContext(this) as any;
            const model = context.$name;
            
            if (!isSoftDeleteModel(model)) {
              throw new Error(`Model ${model} does not support soft delete`);
            }
            
            // Bypass extension by going to base client and including all records
            const clientModel = toClientPropertyName(model);
            return (client as any)[clientModel].findMany({
              ...args,
              where: {
                ...args?.where,
                // Explicitly not filtering by deletedAt
              },
            });
          },

          /**
           * Find only soft-deleted records
           */
          async findManyDeleted<T>(
            this: T,
            args?: any
          ): Promise<any[]> {
            const context = Prisma.getExtensionContext(this) as any;
            const model = context.$name;
            
            if (!isSoftDeleteModel(model)) {
              throw new Error(`Model ${model} does not support soft delete`);
            }
            
            const clientModel = toClientPropertyName(model);
            return (client as any)[clientModel].findMany({
              ...args,
              where: {
                ...args?.where,
                deletedAt: { not: null },
              },
            });
          },

          /**
           * Count including soft-deleted records
           */
          async countWithDeleted<T>(
            this: T,
            args?: any
          ): Promise<number> {
            const context = Prisma.getExtensionContext(this) as any;
            const model = context.$name;
            
            if (!isSoftDeleteModel(model)) {
              throw new Error(`Model ${model} does not support soft delete`);
            }
            
            const clientModel = toClientPropertyName(model);
            return (client as any)[clientModel].count({
              ...args,
              where: {
                ...args?.where,
                // Explicitly not filtering by deletedAt
              },
            });
          },
        },
      },
    });
  });
}
