# Deployment helper

This project deploys the Nihan storefront with GitHub Actions and Docker Compose.

## GitHub repository secrets

Configure these secrets before the first deployment:

- `VPS_ROOT_ACCESS`: SSH destination, for example `ssh root@example.com`.
- `VPS_PASSWORD`: SSH password.
- `VPS_PROJECT_DIR`: `/root/nihan/nihan-ecommerce-next`.
- `VPS_APP_CONTAINER`: `nihan-ecommerce-next`.

The VPS project directory must contain a production `.env` with non-local values for:

- `NIHAN_CATALOG_API_URL`: Laravel origin reachable from the storefront container.
- `NIHAN_LARAVEL_PUBLIC_URL`: browser-accessible Laravel origin.
- `REVALIDATION_SECRET`
- `PORT`

`REVALIDATION_SECRET` must match the value configured in the Laravel application.

The workflow preserves tracked server edits in a Git stash before updating `main`,
then reapplies them. A conflict stops deployment before the running container is
replaced; the stash remains available for recovery. Deployment builds the
`storefront` service and waits for the configured container to become healthy.

## Commands

Create a local commit:

```bash
./bash/git_bash.sh local "your commit message"
```

Push `main`, trigger GitHub Actions, and watch the deployment when GitHub CLI is available:

```bash
./bash/git_bash.sh production
```

Every push to `main` also triggers `.github/workflows/deploy.yml` automatically.
