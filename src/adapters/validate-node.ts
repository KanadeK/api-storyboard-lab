import SwaggerParser from "@apidevtools/swagger-parser";
import { parseOpenApi } from "../core/model";
import type { ApiModel } from "../core/types";

/** Node-only adapter for CI/CLI validation; the browser uses the network-free parser. */
export async function validateOpenApiInNode(value: object): Promise<ApiModel> {
  return parseOpenApi(await SwaggerParser.validate(value as never));
}
