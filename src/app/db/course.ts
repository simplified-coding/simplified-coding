import type { RxJsonSchema } from "rxdb"
import * as z from "zod"

const DbCourse = z.object({
    id: z.string().max(100),
    icon: z.string(),
    difficulty: z.number(),
    visible: z.boolean(),
    updatedAt: z.number()
})

const DbCourseTranslation = z.object({
    id: z.string().max(100),
    courseId: z.string().max(100),
    lang: z.string(),
    title: z.string(),
    description: z.string(),
    material: z.string(),
    requirements: z.string(),
    duration: z.string(),
    updatedAt: z.number()
})

const Course = DbCourse
    .omit({ updatedAt: true })
    .extend(DbCourseTranslation.omit({ id: true, courseId: true, updatedAt: true }))

export type DbCourse = z.infer<typeof DbCourse>
export const DbCourseSchema = z.toJSONSchema(DbCourse)
export const DbCourseSchemaRx = {
    version: 0,
    primaryKey: 'id',
    ...DbCourseSchema
} as unknown as RxJsonSchema<DbCourse>;

export type DbCourseTranslation = z.infer<typeof DbCourseTranslation>
export const DbCourseTranslationSchema = z.toJSONSchema(DbCourseTranslation)
export const DbCourseTranslationSchemaRx = {
    version: 1,
    primaryKey: 'id',
    ...DbCourseTranslation
} as unknown as RxJsonSchema<DbCourseTranslation>;

export type Course = z.infer<typeof Course>