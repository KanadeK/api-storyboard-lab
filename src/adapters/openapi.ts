import SwaggerParser from '@apidevtools/swagger-parser';
import { parseOpenApi } from '../core/model';
import type { ApiModel } from '../core/types';
export async function importOpenApi(value: string | object): Promise<ApiModel> { const parsed = typeof value === 'string' ? JSON.parse(value) : value; const validated = await SwaggerParser.validate(parsed); return parseOpenApi(validated); }
