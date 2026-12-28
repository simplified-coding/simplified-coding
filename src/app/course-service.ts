import { inject, isDevMode, LOCALE_ID, Service } from '@angular/core';

import { getRxStorageDexie } from 'rxdb/plugins/storage-dexie';
import { wrappedValidateAjvStorage } from 'rxdb/plugins/validate-ajv';
import { addRxPlugin, createRxDatabase, RxCollection, RxDatabase, RxStorage } from 'rxdb/plugins/core';
import { replicateGraphQL, RxGraphQLReplicationState } from 'rxdb/plugins/replication-graphql';
import { environment } from '../environments/environment';
import { combineLatest, distinctUntilChanged, firstValueFrom, map, Observable, Subscription } from 'rxjs';
import { RxDBMigrationSchemaPlugin } from 'rxdb/plugins/migration-schema';
import { Course, DbCourse, DbCourseSchemaRx, DbCourseTranslation, DbCourseTranslationSchemaRx, zipCourseAndTranslation } from './db/course';

interface PullCheckpoint {
    id: number | string,
    updatedAt: number
};

@Service()
export class CourseService {
    private readonly language = inject(LOCALE_ID)

    private storage: RxStorage<any, any> = getRxStorageDexie();
    private database: RxDatabase = null!;

    private coursesCollection: RxCollection = null!;
    private coursesReplication: RxGraphQLReplicationState<any, PullCheckpoint | null> = null!;
    private translationsCollection: RxCollection = null!;
    private translationsReplication: RxGraphQLReplicationState<any, PullCheckpoint | null> = null!;

    async initialize() {
        console.log("INTL ", this.language)

        if (isDevMode()) {
            const { RxDBDevModePlugin } = await import('rxdb/plugins/dev-mode');
            addRxPlugin(RxDBDevModePlugin);
        }

        this.storage = wrappedValidateAjvStorage({ storage: this.storage });
        this.database = await createRxDatabase({
            name: 'sc-courses',
            storage: this.storage
        });

        addRxPlugin(RxDBMigrationSchemaPlugin)
        const {courses, translations} = await this.database.addCollections({
            courses: {
                schema: DbCourseSchemaRx,
                migrationStrategies: {
                    1: function(old) { return old; },
                    2: function(old) { return old; }
                }
            },
            translations: {
                schema: DbCourseTranslationSchemaRx,
                migrationStrategies: {
                    1: function(old) { return old; },
                    2: function(old) { return old; },
                    3: function(old) { return old; }
                }
            }
        })

        this.coursesCollection = courses
        this.translationsCollection = translations
    }

    private translationsPullQuery(checkpoint: PullCheckpoint | null | undefined, limit: number) {
        if (!checkpoint) {
            checkpoint = {id: 0, updatedAt: 0};
        }

        const query = `query PullTranslations($lang: String!, $checkpoint: CourseTranslationPullCheckpointDtoInput, $limit: Int!) {
            pullCourseTranslationsFromLang(lang: $lang, checkpoint: $checkpoint, limit: $limit) {
                documents {
                    id
                    courseId
                    lang
                    title
                    description
                    material
                    requirements
                    duration
                    updatedAt
                }
                checkpoint {
                    id
                    updatedAt
                }
            }
        }`

        checkpoint.id = Number(checkpoint.id)

        return {
            query: query,
            operationName: 'PullTranslations',
            variables: {
                checkpoint, limit, lang: this.language
            }
        };
    }

    private coursesPullQuery(checkpoint: PullCheckpoint | null | undefined, limit: number) {
        if (!checkpoint) {
            checkpoint = {id: 0, updatedAt: 0};
        }

        const query = `query PullCourses($checkpoint: CoursePullCheckpointDtoInput, $limit: Int!) {
            pullCourses(checkpoint: $checkpoint, limit: $limit) {
                documents {
                    id
                    icon
                    difficulty
                    visible
                    updatedAt
                }
                checkpoint {
                    id
                    updatedAt
                }
            }
        }`

        checkpoint.id = Number(checkpoint.id)

        return {
            query: query,
            operationName: 'PullCourses',
            variables: {
                checkpoint, limit
            }
        };
    }

    async sync() {
        console.log("Starting Courses Replication...")
        this.coursesReplication = replicateGraphQL({
            collection: this.coursesCollection,
            replicationIdentifier: 'courses-graphql-replication',
            url: {
                http: `${environment.API_GATEWAY}/db/courses/graphql`
            },
            pull: {
                queryBuilder: this.coursesPullQuery.bind(this),
                modifier: doc => ({
                    ...doc,
                    id: String(doc.id)
                }),
                dataPath: undefined,
                batchSize: 20
            },
            deletedField: 'deleted',
            live: true,
            retryTime: 1000 * 6,
            waitForLeadership: true,
            autoStart: true
        });

        this.translationsReplication = replicateGraphQL({
            collection: this.translationsCollection,
            replicationIdentifier: 'courses-translations-graphql-replication',
            url: {
                http: `${environment.API_GATEWAY}/db/courses/graphql`
            },
            pull: {
                queryBuilder: this.translationsPullQuery.bind(this),
                modifier: doc => ({
                    ...doc,
                    id: String(doc.id),
                    courseId: String(doc.courseId)
                }),
                dataPath: undefined,
                batchSize: 20
            },
            deletedField: 'deleted',
            live: true,
            retryTime: 1000 * 6,
            waitForLeadership: true,
            autoStart: true
        });
    }

    async getCourses(): Promise<Course[]> {
        const dbCourses = await this.getDbCourses();
        const dbTranslation = await this.getDbCourseTranslations();
        const dbTranslationMap = new Map(
            dbTranslation.map((t) => [t.courseId, t])
        )

        return dbCourses.flatMap((c) => {
            const t = dbTranslationMap.get(c.id)
            return t ? [zipCourseAndTranslation(c, t)] : []
        })
    }

    async getCourse(id: number): Promise<Course | null> {
        const c = await this.getDbCourse(id)
        if (c == null) return null;

        const t = await this.getDbCourseTranslation(id)
        if (t == null) return null;

        return zipCourseAndTranslation(c, t)
    }

    async getDbCourses(): Promise<DbCourse[]> {
        return (await this.coursesCollection.find().exec()).map(c => c.toJSON())
    }

    async getDbCourse(id: number): Promise<DbCourse | null> {
        return (await this.coursesCollection.findOne(String(id)).exec()).toJSON()
    }

    async getDbCourseTranslations(): Promise<DbCourseTranslation[]> {       
        return (await this.translationsCollection.find({
            selector: { lang: this.language }
        }).exec()).map(c => c.toJSON());
    }

    async getDbCourseTranslation(id: number): Promise<DbCourseTranslation | null> {
        return this.translationsCollection.findOne(String(id)).exec().then(c => c.toJSON())
    }

    async getDbCourseTranslationForCourse(courseId: number): Promise<DbCourseTranslation | null> {
        return this.translationsCollection.findOne({
            selector: { courseId: String(courseId), lang: this.language }
        }).exec().then(c => c.toJSON())
    }
}
