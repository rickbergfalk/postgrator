import assert from "assert";
import { it } from "node:test";
import path from "path";
import Postgrator from "../src/postgrator.js";

function findMigrations(migrationPattern: string) {
  return new Postgrator({
    driver: "pg",
    migrationPattern,
    execQuery: async () => ({ rows: [] }),
  }).getMigrations();
}

void it("finds migrations with native path separators", async () => {
  const pattern = path.join(import.meta.dirname, "fail*", "*.do*.sql");
  const migrations = await findMigrations(pattern);
  assert.deepStrictEqual(
    migrations.map((m) => path.basename(m.filename)),
    ["001.do.sql", "002.do.fail-test.sql"]
  );
});

void it("preserves escapes in forward-slash glob patterns", async () => {
  const dir = import.meta.dirname.split(path.sep).join("/");
  const migrations = await findMigrations(dir + "/failMigrations/\\*.sql");
  assert.deepStrictEqual(migrations, []);
});
