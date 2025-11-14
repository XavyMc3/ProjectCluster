// https://astro.build/db/config
import { defineDb, defineTable, column } from "astro:db";

const Feedback = defineTable({
  columns: {
    slug: column.text({ primaryKey: true }),
    helpful: column.number({ default: 0 }),
    notHelpful: column.number({ default: 0 })
  },
});

const Datasets = defineTable({
  columns: {
    id: column.text({ primaryKey: true }),
    filename: column.text(),
    originalName: column.text(),
    size: column.number(),
    rowCount: column.number(),
    columnCount: column.number(),
    columns: column.json(),
    data: column.json(),
    uploadDate: column.date(),
    status: column.text(),
  },
});

const Analysis = defineTable({
  columns: {
    id: column.text({ primaryKey: true }),
    datasetId: column.text(),
    type: column.text(),
    config: column.json(),
    results: column.json(),
    createdAt: column.date(),
    status: column.text(),
  },
});

const ClusterResults = defineTable({
  columns: {
    id: column.text({ primaryKey: true }),
    analysisId: column.text(),
    algorithm: column.text(),
    nClusters: column.number(),
    metrics: column.json(),
    clusterLabels: column.json(),
    visualization: column.json(),
    createdAt: column.date(),
  },
});

export default defineDb({
  tables: { Feedback, Datasets, Analysis, ClusterResults },
});