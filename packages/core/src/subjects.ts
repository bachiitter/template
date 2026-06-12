import { createSubjects } from "@kagii/openauth/subject";
import * as z from "zod";

export const authSubjects = createSubjects({
  user: z.object({
    id: z.string(),
  }),
});
