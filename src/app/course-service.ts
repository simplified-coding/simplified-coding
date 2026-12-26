import { inject, isDevMode, Service } from '@angular/core';

import { getRxStorageDexie } from 'rxdb/plugins/storage-dexie';
import { wrappedValidateAjvStorage } from 'rxdb/plugins/validate-ajv';
import { addRxPlugin, createRxDatabase, RxCollection, RxDatabase, RxStorage } from 'rxdb/plugins/core';
import { replicateGraphQL, RxGraphQLReplicationState } from 'rxdb/plugins/replication-graphql';
import { environment } from '../environments/environment';
import { combineLatest, distinctUntilChanged, firstValueFrom, map, Observable, Subscription } from 'rxjs';
import { RxDBMigrationSchemaPlugin } from 'rxdb/plugins/migration-schema';
import { LangService } from './lang-service';

interface PullCheckpoint {
    id: number | string,
    updatedAt: number
};

@Service()
export class CourseService {
    private readonly langService = inject(LangService);

    private storage: RxStorage<any, any> = getRxStorageDexie();
    private database: RxDatabase = null!;

    private coursesCollection: RxCollection = null!;
    private coursesReplication: RxGraphQLReplicationState<any, PullCheckpoint | null> = null!;
    private translationsCollection: RxCollection = null!;
    private translationsReplication: RxGraphQLReplicationState<any, PullCheckpoint | null> = null!;

    private currentLang: string = "";


    async initialize() {
        this.currentLang = await firstValueFrom(this.langService.currentLanguage$)
        console.log("INTL ", this.currentLang)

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
                schema: {
                    version: 0,
                    primaryKey: 'id',
                    type: 'object',
                    properties: {
                        id: {
                            type: "string",
                            maxLength: 100
                        },
                        icon: {
                            type: "string"
                        },
                        difficulty: {
                            type: "number"
                        },
                        visible: {
                            type: "boolean"
                        },
                        updatedAt: {
                            type: "number"
                        }
                    },
                    required: ['id', 'icon', 'difficulty', 'visible', 'updatedAt']
                }
            },
            translations: {
                schema: {
                    version: 1,
                    primaryKey: 'id',
                    type: 'object',
                    properties: {
                        id: {
                            type: "string",
                            maxLength: 100
                        },
                        courseId: {
                            type: "string",
                            maxLength: 100
                        },
                        lang: {
                            type: "string",
                        },
                        title: {
                            type: "string"
                        },
                        description: {
                            type: "string"
                        },
                        material: {
                            type: "string"
                        },
                        requirements: {
                            type: "string"
                        },
                        duration: {
                            type: "string"
                        },
                        updatedAt: {
                            type: "number"
                        }
                    },
                    required: ['id', 'updatedAt']
                },
                migrationStrategies: {
                    1: function(old) {return old;}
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
                checkpoint, limit, lang: this.currentLang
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

    // isSyncing$ = combineLatest([
    //     this.coursesReplication.active$, this.translationsReplication.active$
    // ]).pipe(
    //     map(([i1, i2]) => i1 || i2),
    //     distinctUntilChanged()
    // );

    // TODO: A
    async getCourses() {
        const data = await this.translationsCollection.find().exec();
        console.log(data)
    }
}
