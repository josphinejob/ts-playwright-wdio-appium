import { workerApiFixture } from './worker-api';

/**
 * Extended test with siteAccess, auth, and worker-scoped API fixtures.
 *
 * Options:
 * - siteAccess: automatically handles password page (default: true)
 * - loggedIn: automatically logs in (default: false)
 * - workerApi: obtains an Auth0 API token and creates worker-namespaced data
 * - workerAuth: signs in once per worker and reuses browser storage state
 * - workerAuthApi: combines workerAuth and workerApi
 */
export const test = workerApiFixture;

export { siteAccessFixture as siteAccess } from './site-access';
export { authFixture as auth } from './auth';
export { workerApiFixture as workerApi } from './worker-api';
export { workerAuthFixture as workerAuth } from './worker-auth';
export { workerAuthApiFixture as workerAuthApi } from './worker-api';

export { expect } from '@playwright/test';
