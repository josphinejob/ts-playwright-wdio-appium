import { authFixture } from './auth';

/**
 * Extended test with siteAccess and auth fixtures.
 *
 * Options:
 * - siteAccess: automatically handles password page (default: true)
 * - loggedIn: automatically logs in (default: false)
 */
export const test = authFixture;

export { siteAccessFixture as siteAccess } from './site-access';
export { authFixture as auth } from './auth';

export { expect } from '@playwright/test';
