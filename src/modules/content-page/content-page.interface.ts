import type { z } from "zod";

import type { updateContentPageSchema } from "./content-page.validation.ts";

export type IUpdateContentPageInput = z.infer<typeof updateContentPageSchema>;
