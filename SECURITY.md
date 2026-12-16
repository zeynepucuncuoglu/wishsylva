# Security policy

Wishsylva runs entirely in the browser. It has no server, accounts or
database of its own: photos and projects are stored in the browser's
IndexedDB on the user's device. The website is static and hosted on
Cloudflare Pages.

## Reporting a vulnerability

Please report security problems privately by email to
**zezebuilds@gmail.com**, with "Security" in the subject line. Do not
open a public issue or pull request for a vulnerability until it has
been fixed.

**Do not include real or sensitive photos** in a report, and do not send
anyone else's personal data. If an image is needed to reproduce the
problem, use a synthetic test image (for example one you generate, with
no personal metadata), or describe how to create one.

A useful report includes:

- what the problem is and what an attacker could achieve;
- steps to reproduce, with browser, version and operating system;
- the Wishsylva version or commit, and the page or file affected;
- any proof-of-concept code or a synthetic test file.

Wishsylva is maintained by one developer (ZezeBuilds, a pseudonym, not a
company) in their spare time. Reports are answered on a best-effort
basis; no response time is guaranteed. You will be told when a reported
problem is confirmed and when a fix is published, and credited in the
release notes if you wish.

## Scope

In scope:

- the Wishsylva web application and this repository, for example
  cross-site scripting, a way to make the app send photos or project data
  over the network, a weakness in the response headers in `public/_headers`,
  or malformed image or project data that corrupts or exposes stored
  projects.

Out of scope:

- vulnerabilities in browsers, operating systems or Cloudflare's
  infrastructure (please report those to their vendors);
- attacks that require physical access to an unlocked device or browser
  profile: data stored in the browser can be read by anyone who can use
  that browser profile;
- denial of service against Cloudflare, and automated scanning that
  generates heavy traffic.

## Supported versions

Only the version currently deployed from the `main` branch is supported.
Fixes are released as new versions; older versions are not patched.
