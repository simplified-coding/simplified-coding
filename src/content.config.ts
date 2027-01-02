// SPDX-FileCopyrightText: 2024 The Simplified Coding Team <main@simplifiedcoding.org>
//
// SPDX-License-Identifier: GPL-3.0-only

import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const base = "./src/content/lessons";

const lessons = defineCollection({
  loader: glob({ pattern: ["*.json", "!courses.json"], base }),
  schema: z.object({
    data: z.array(z.object({
      slug: z.string(),
      title: z.string(),
      description: z.string(),
    })),
  }),
});

const courses = defineCollection({
  loader: glob({ pattern: "courses.json", base }),
  schema: z.object({
    courses: z.array(z.object({
      slug: z.string(),
      icon: z.string(),
      language: z.string(),
      header: z.string(),
      description: z.string(),
    })),
  }),
});

export const collections = { lessons, courses };