import { eq } from "drizzle-orm";
import { requireAuth, t } from "../../trpc";
import { UserTable } from "../../../db/schema";

export const getUser = t.procedure.use(requireAuth).query(async ({ ctx }) => {
  const { db, user } = ctx;
  const userId = user.id;

  const [result] = await db
    .select({
      name: UserTable.name,
      image: UserTable.image,
      email: UserTable.email,
    })
    .from(UserTable)
    .where(eq(UserTable.id, userId));

  return result;
});
