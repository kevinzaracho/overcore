/**
 * Prisma Soft Delete Extension
 * 
 * This file implements soft delete functionality for Prisma using extensions.
 * 
 * @remarks
 * Prisma's extension API uses highly dynamic types. We use minimal type assertions
 * where necessary for dynamic model access. See:
 * - https://www.prisma.io/docs/concepts/components/prisma-client/client-extensions
 * - https://github.com/prisma/prisma/issues/18628 (extension typing limitations)
 * 
 * @module prisma-soft-delete
 */

import { Prisma, PrismaClient } from "../prisma/generated/client.ts";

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
 * Type for query arguments with optional where clause
 */
interface QueryArgs {
  where?: Record<string, unknown> & { deletedAt?: Date | null | { not: null } };
  select?: Record<string, unknown>;
  data?: Record<string, unknown>;
}

/**
 * Type for Prisma extension context
 */
interface ExtensionContext {
  $name: string;
}

/**
 * Type for soft-deletable record (has deletedAt field)
 */
export interface SoftDeletableRecord {
  id: string;
  deletedAt?: Date | null;
}

/**
 * Type for dynamic model delegate operations
 * Note: where is required but can be undefined for exactOptionalPropertyTypes compatibility
 */
type ModelDelegate = {
  update: (args: { where: { id: string }; data: Record<string, unknown> }) => Promise<unknown>;
  updateMany: (args: { where: Record<string, unknown> | undefined; data: Record<string, unknown> }) => Promise<unknown>;
  findMany: (args: { where: Record<string, unknown> | undefined }) => Promise<SoftDeletableRecord[]>;
  count: (args: { where: Record<string, unknown> | undefined }) => Promise<number>;
};

/**
 * Helper to get model delegate from client
 * Uses type assertion for dynamic model access (unavoidable with Prisma)
 */
function getModelDelegate(client: PrismaClient, model: SoftDeleteModel): ModelDelegate {
  const propName = toClientPropertyName(model);
  // Dynamic access to Prisma client models requires type assertion
  return (client as unknown as Record<string, ModelDelegate>)[propName];
}

/**
 * Check if a model supports soft delete
 */
export function isSoftDeleteModel(model: string): model is SoftDeleteModel {
  return SOFT_DELETE_MODELS.includes(model as SoftDeleteModel);
}

/**
 * Add deletedAt: null filter to where clause for soft delete models
 */
function addSoftDeleteFilter<T extends QueryArgs>(args: T): T {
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
  } as T;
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
    // Cast client for dynamic model access helper
    const baseClient = client as unknown as PrismaClient;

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
            const delegate = getModelDelegate(baseClient, model);
            return delegate.update({
              where: (args as QueryArgs).where as { id: string },
              data: { deletedAt: new Date() },
            });
          },

          // Convert deleteMany to soft delete
          async deleteMany({ model, args, query }) {
            if (!isSoftDeleteModel(model)) {
              return query(args);
            }

            // Perform soft delete instead
            const delegate = getModelDelegate(baseClient, model);
            return delegate.updateMany({
              where: (args as QueryArgs).where,
              data: { deletedAt: new Date() },
            });
          },

          // Filter out soft-deleted records in findFirst
          async findFirst({ model, args, query }) {
            if (!isSoftDeleteModel(model)) {
              return query(args);
            }
            return query(addSoftDeleteFilter(args as QueryArgs));
          },

          // Filter out soft-deleted records in findFirstOrThrow
          async findFirstOrThrow({ model, args, query }) {
            if (!isSoftDeleteModel(model)) {
              return query(args);
            }
            return query(addSoftDeleteFilter(args as QueryArgs));
          },

          // Filter out soft-deleted records in findUnique
          async findUnique({ model, args, query }) {
            if (!isSoftDeleteModel(model)) {
              return query(args);
            }

            const typedArgs = args as QueryArgs;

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

            // Type assertion needed: Prisma expects exact type but we're modifying args
            const result = await query(modifiedArgs as typeof args);

            // Check if the result is soft-deleted
            const record = result as SoftDeletableRecord | null;
            if (record?.deletedAt != null) {
              return null;
            }

            // Remove deletedAt from result if it wasn't in the original select
            if (result && originalSelect && !originalSelect.deletedAt) {
              const mutableResult = result as Record<string, unknown>;
              delete mutableResult.deletedAt;
            }

            return result;
          },

          // Filter out soft-deleted records in findUniqueOrThrow
          async findUniqueOrThrow({ model, args, query }) {
            if (!isSoftDeleteModel(model)) {
              return query(args);
            }

            const typedArgs = args as QueryArgs;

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

            // Type assertion needed: Prisma expects exact type but we're modifying args
            const result = await query(modifiedArgs as typeof args);

            const record = result as SoftDeletableRecord;
            if (record.deletedAt != null) {
              throw new Error(`No ${model} found`);
            }

            // Remove deletedAt from result if it wasn't in the original select
            if (originalSelect && !originalSelect.deletedAt) {
              const mutableResult = result as Record<string, unknown>;
              delete mutableResult.deletedAt;
            }

            return result;
          },

          // Filter out soft-deleted records in findMany
          async findMany({ model, args, query }) {
            if (!isSoftDeleteModel(model)) {
              return query(args);
            }
            return query(addSoftDeleteFilter(args as QueryArgs));
          },

          // Filter out soft-deleted records in count
          async count({ model, args, query }) {
            if (!isSoftDeleteModel(model)) {
              return query(args);
            }
            return query(addSoftDeleteFilter(args as QueryArgs));
          },

          // Filter out soft-deleted records in aggregate
          async aggregate({ model, args, query }) {
            if (!isSoftDeleteModel(model)) {
              return query(args);
            }
            return query(addSoftDeleteFilter(args as QueryArgs));
          },

          // Filter out soft-deleted records in groupBy
          // groupBy has a different signature (requires 'by'), so we handle it specifically
          async groupBy({ model, args, query }) {
            if (!isSoftDeleteModel(model)) {
              return query(args);
            }
            // groupBy args have 'by' and 'where' properties
            // We only modify the where clause to add deletedAt filter
            const groupByArgs = args as { where?: QueryArgs["where"]; by: unknown };
            const filtered = addSoftDeleteFilter({ where: groupByArgs.where ?? {} });
            // Type assertion needed: we're modifying args structure
            return query({ ...args, where: filtered.where } as typeof args);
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
          ): Promise<unknown> {
            const context = Prisma.getExtensionContext(this) as ExtensionContext;
            const model = context.$name;
            
            if (!isSoftDeleteModel(model)) {
              throw new Error(`Model ${model} does not support soft delete`);
            }
            
            // Use raw query to permanently delete
            return baseClient.$queryRawUnsafe(
              `DELETE FROM "${model}" WHERE id = $1 RETURNING *`,
              args.where.id
            );
          },

          /**
           * Hard delete many - permanently remove multiple records
           */
          async hardDeleteMany<T>(
            this: T,
            args?: { where?: Record<string, unknown> }
          ): Promise<{ count: number }> {
            const context = Prisma.getExtensionContext(this) as ExtensionContext;
            const model = context.$name;
            
            if (!isSoftDeleteModel(model)) {
              throw new Error(`Model ${model} does not support soft delete`);
            }
            
            // Build WHERE clause from args
            if (!args?.where) {
              await baseClient.$queryRawUnsafe(
                `DELETE FROM "${model}" RETURNING *`
              );
              return { count: 0 };
            }
            
            // For simple id-based deletion
            const whereId = args.where.id as string | undefined;
            if (whereId) {
              await baseClient.$queryRawUnsafe(
                `DELETE FROM "${model}" WHERE id = $1 RETURNING *`,
                whereId
              );
              return { count: 1 };
            }
            
            // For more complex where clauses, need to iterate
            const delegate = getModelDelegate(baseClient, model);
            const toDelete = await delegate.findMany({
              where: { ...args.where, deletedAt: undefined },
            });
            
            const ids = toDelete.map((r) => r.id);
            if (ids.length === 0) return { count: 0 };
            
            await baseClient.$queryRawUnsafe(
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
          ): Promise<unknown> {
            const context = Prisma.getExtensionContext(this) as ExtensionContext;
            const model = context.$name;
            
            if (!isSoftDeleteModel(model)) {
              throw new Error(`Model ${model} does not support soft delete`);
            }
            
            // Use the base client to bypass the soft delete filter
            const delegate = getModelDelegate(baseClient, model);
            return delegate.update({
              where: args.where,
              data: { deletedAt: null },
            });
          },

          /**
           * Find records including soft-deleted ones
           */
          async findManyWithDeleted<T>(
            this: T,
            args?: { where?: Record<string, unknown> }
          ): Promise<SoftDeletableRecord[]> {
            const context = Prisma.getExtensionContext(this) as ExtensionContext;
            const model = context.$name;
            
            if (!isSoftDeleteModel(model)) {
              throw new Error(`Model ${model} does not support soft delete`);
            }
            
            // Bypass extension by going to base client and including all records
            const delegate = getModelDelegate(baseClient, model);
            return delegate.findMany({
              where: args?.where,
              // Explicitly not filtering by deletedAt
            });
          },

          /**
           * Find only soft-deleted records
           */
          async findManyDeleted<T>(
            this: T,
            args?: { where?: Record<string, unknown> }
          ): Promise<SoftDeletableRecord[]> {
            const context = Prisma.getExtensionContext(this) as ExtensionContext;
            const model = context.$name;
            
            if (!isSoftDeleteModel(model)) {
              throw new Error(`Model ${model} does not support soft delete`);
            }
            
            const delegate = getModelDelegate(baseClient, model);
            return delegate.findMany({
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
            args?: { where?: Record<string, unknown> }
          ): Promise<number> {
            const context = Prisma.getExtensionContext(this) as ExtensionContext;
            const model = context.$name;
            
            if (!isSoftDeleteModel(model)) {
              throw new Error(`Model ${model} does not support soft delete`);
            }
            
            const delegate = getModelDelegate(baseClient, model);
            return delegate.count({
              where: args?.where,
              // Explicitly not filtering by deletedAt - counts all including deleted
            });
          },
        },
      },
    });
  });
}
