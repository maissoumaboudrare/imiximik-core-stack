# Updating derived products

1. Record the initial upstream commit in the product repository. Add the public repository as a read-only upstream reference and fetch the reviewed target commit:
   ```sh
   git remote add imiximik-upstream https://github.com/maissoumaboudrare/imiximik-core-stack.git
   git fetch imiximik-upstream main
   git log --oneline <recorded-commit>..imiximik-upstream/main
   ```
2. Open a product update branch. Review migration order, upstream advisories and environment changes. Cherry-pick relevant commits or port the change manually if histories diverged. Keep provider metadata, credentials and product policies local to the product.
3. Preserve applied SQL migrations. Back up the target environment and test forward migrations against isolated preview data. Use compatible expand-and-contract changes. For a database reversal, prefer a tested forward repair or the product's recovery procedure.
4. Regenerate the lockfile only when dependencies change. Run the core checks and product regressions. Review backups, environment isolation and rollback before any release, then record the new reviewed upstream commit in the product.
