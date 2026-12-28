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
    .extend(DbCourseTranslation.omit({ id: true, courseId: true, updatedAt: true, lang: true }).shape)

export type DbCourse = z.infer<typeof DbCourse>
export const DbCourseSchema = z.toJSONSchema(DbCourse)
delete DbCourseSchema.$schema;
export const DbCourseSchemaRx = {
    version: 2,
    primaryKey: 'id',
    ...DbCourseSchema
} as unknown as RxJsonSchema<DbCourse>;

export type DbCourseTranslation = z.infer<typeof DbCourseTranslation>
export const DbCourseTranslationSchema = z.toJSONSchema(DbCourseTranslation)
delete DbCourseTranslationSchema.$schema;
export const DbCourseTranslationSchemaRx = {
    version: 3,
    primaryKey: 'id',
    ...DbCourseTranslationSchema
} as unknown as RxJsonSchema<DbCourseTranslation>;

export type Course = z.infer<typeof Course>

export function zipCourseAndTranslation(c: DbCourse, t: DbCourseTranslation): Course {
    const { updatedAt: _1, ...courseFields } = c;
    const { updatedAt: _2, courseId: _3, id: _4, lang: _5, ...translationFields } = t;
    return {...c, ...t};
}