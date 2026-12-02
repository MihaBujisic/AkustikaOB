import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const catalogCategories = defineCollection({
  loader: glob({ base: './src/content/categories', pattern: '**/*.json' }),
  schema: z.object({
    slug: z.string(),
    order: z.number(),
    code: z.string(),
    studioImage: z.string(),
    titleSr: z.string(),
    titleEn: z.string(),
    navShortSr: z.string(),
    navShortEn: z.string(),
    shortSr: z.string(),
    shortEn: z.string(),
    descriptionSr: z.string(),
    descriptionEn: z.string(),
    materialsSr: z.array(z.string()),
    materialsEn: z.array(z.string()),
    standardsSr: z.array(z.string()),
    standardsEn: z.array(z.string()),
    rfqDefaultType: z.enum(['serijska-oem', 'usluzna-cnc', 'katalog-proizvod', 'opruge-zica']),
    rfqDefaultMaterial: z.string(),
  }),
});

const catalogItems = defineCollection({
  loader: glob({ base: './src/content/items', pattern: '**/*.json' }),
  schema: z.object({
    id: z.string(),
    order: z.number(),
    categorySlug: z.string(),
    code: z.string(),
    image: z.string(),
    schematicImage: z.string().optional(),
    galleryImages: z.array(z.string()).optional(),
    chipSr: z.string(),
    chipEn: z.string(),
    nameSr: z.string(),
    nameEn: z.string(),
    shortSr: z.string(),
    shortEn: z.string(),
    summarySr: z.string(),
    summaryEn: z.string(),
    materialSr: z.string(),
    materialEn: z.string(),
    dimensionsSr: z.string(),
    dimensionsEn: z.string(),
    surfaceFinishSr: z.string(),
    surfaceFinishEn: z.string(),
    standardSr: z.string(),
    standardEn: z.string(),
    variantsSr: z.array(z.string()),
    variantsEn: z.array(z.string()),
    specTableRows: z
      .array(
        z.object({
          model: z.string(),
          specSr: z.string(),
          specEn: z.string(),
        }),
      )
      .optional(),
    rfqType: z.enum(['serijska-oem', 'usluzna-cnc', 'katalog-proizvod', 'opruge-zica']),
    rfqMaterial: z.string(),
    searchKeywords: z.array(z.string()),
  }),
});

export const collections = {
  categories: catalogCategories,
  items: catalogItems,
};
