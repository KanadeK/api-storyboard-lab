import { Faker, en } from "@faker-js/faker";
import { resolveSchema } from "./model";
import type { JsonSchema } from "./types";

export function generateMock(
  schema: JsonSchema | undefined,
  schemas: Record<string, JsonSchema>,
  seed = 42,
): unknown {
  const faker = new Faker({ locale: [en] });
  faker.seed(seed);
  return generate(resolveSchema(schema, schemas), schemas, faker, new Set());
}
function generate(
  schema: JsonSchema | undefined,
  schemas: Record<string, JsonSchema>,
  faker: Faker,
  seen: Set<string>,
): unknown {
  if (!schema) return null;
  if (schema.$ref) {
    if (seen.has(schema.$ref)) return null;
    seen.add(schema.$ref);
    return generate(resolveSchema(schema, schemas), schemas, faker, seen);
  }
  if (schema.example !== undefined) return schema.example;
  if (schema.enum?.length) return schema.enum[0];
  if (schema.type === "array")
    return [
      generate(schema.items, schemas, faker, seen),
      generate(schema.items, schemas, faker, seen),
    ];
  if (schema.type === "object" || schema.properties)
    return Object.fromEntries(
      Object.entries(schema.properties ?? {}).map(([key, value]) => [
        key,
        generate(value, schemas, faker, new Set(seen)),
      ]),
    );
  if (schema.type === "integer") return faker.number.int({ min: 1, max: 999 });
  if (schema.type === "number")
    return faker.number.float({ min: 1, max: 999, fractionDigits: 2 });
  if (schema.type === "boolean") return faker.datatype.boolean();
  if (schema.format === "email") return faker.internet.email();
  if (schema.format === "date-time")
    return faker.date.recent({ days: 30 }).toISOString();
  if (schema.format === "uuid") return faker.string.uuid();
  return faker.lorem.words(2);
}
