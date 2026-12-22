# v1.0.0 (`Guadalupe`) npm & Packagist Release Runbook

> Final ordered publish sequence for **`@villeui/core@1.0.0`** (npm) and **`villesoftware/villeui-laravel-starter-kit@1.0.0`** (GitHub + Packagist).

---

## Step 1 — Verify & Publish `@villeui/core@1.0.0` to npm

Run inside `/Users/sqville/Documents/My Projects/villesoftware/ville`:

```bash
# 1. Confirm npm login & @villeui org access
npm whoami

# 2. Preview exact tarball contents & size (zero secrets, zero node_modules)
npm pack --dry-run

# 3. Publish (prepublishOnly automatically runs build:core + all 8 audit/test gates;
#    package.json sets publishConfig.access = "public")
npm publish

# 4. Tag and push v1.0.0 release on Ville-Software/ville
git tag -a v1.0.0 -m "Ville UI v1.0.0 (Guadalupe)"
git push origin main --tags
```

Verify the published package from any clean temp directory:

```bash
npm view @villeui/core version exports bin
```

---

## Step 2 — Switch & Publish `villesoftware/villeui-laravel-starter-kit` (`v1.0.0`)

Only run this **after** `@villeui/core@1.0.0` is live on npm:

Run inside `/Users/sqville/Documents/My Projects/villesoftware/villeui-laravel-starter-kit`:

```bash
# 1. Replace local file dependency with published npm range
node -e 'const fs=require("fs"); const p=JSON.parse(fs.readFileSync("package.json","utf8")); p.dependencies["@villeui/core"]="^1.0.0"; fs.writeFileSync("package.json", JSON.stringify(p,null,2)+"\n");'

# 2. Clean reinstall against the live npm registry & verify Vite build + PartLoader + Pest
rm -rf node_modules package-lock.json
npm install
npm run build
npm run test:parts
php artisan test

# 3. Point origin to the canonical Ville-Software GitHub repository (create repo in GitHub UI first if needed)
git remote set-url origin https://github.com/Ville-Software/villeui-laravel-starter-kit.git

# 4. Commit the npm version switch, move local v1.0.0 tag to final HEAD, and push
git add package.json
git commit -m "chore(release): point @villeui/core to published ^1.0.0 for Packagist v1.0.0"
git tag -fa v1.0.0 -m "Ville UI Laravel 13 Starter Kit v1.0.0 (Guadalupe)"
git push -u origin main
git push -f origin v1.0.0
```

---

## Step 3 — Register on Packagist & Smoke-Test `laravel new`

1. Open [https://packagist.org/packages/submit](https://packagist.org/packages/submit) and submit:
   `https://github.com/Ville-Software/villeui-laravel-starter-kit`
2. Confirm Packagist resolves `villesoftware/villeui-laravel-starter-kit` at stable tag **`v1.0.0`** (with GitHub webhook auto-update enabled).
3. Smoke-test an end-to-end fresh install outside your workspace:
   ```bash
   laravel new villeui-smoke --using=villesoftware/villeui-laravel-starter-kit
   cd villeui-smoke
   npm install && npm run build && npm run test:parts && php artisan test
   ```
4. Flip **`Laravel Starter Kit`** on `villeui.com/ecosystem.html` from `In Progress` → **`v1.0 Ready`**!
