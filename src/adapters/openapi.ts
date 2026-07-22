import { parseOpenApi } from "../core/model";
import type { ApiModel } from "../core/types";
export async function importOpenApi(value: string | object): Promise<ApiModel> {
  return parseOpenApi(typeof value === "string" ? JSON.parse(value) : value);
}
