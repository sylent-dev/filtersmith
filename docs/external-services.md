# External services

The external services of the site, their limits and terms of use, and the risks the owner accepts, with their date. Check them again before relying on a figure, since the terms change.

## GitHub Pages (hosting)

Source: [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), checked on 2026-10-27.

| Limit | Value |
|---|---|
| Published site size | 1 GB maximum |
| Source repository | 1 GB recommended |
| Bandwidth | 100 GB per month (soft limit) |
| Builds | 10 per hour (soft limit), not applied to a custom GitHub Actions workflow |
| Deployment | Times out after 10 minutes |

- No server-side code and no server-side redirects: the redirects are static pages (`src/pages/3xx.astro`).
- Not for sensitive transactions (passwords, credit card numbers).
- **Commercial use**: GitHub Pages « is not intended for or allowed to be used as a free web-hosting service to run your online business, e-commerce site, or any other website that is primarily directed at either facilitating commercial transactions or providing commercial software as a service (SaaS) ». A showcase site with no sale and no payment is a gray area, tolerated in practice. If GitHub ever suspended the site, the static build moves to Cloudflare Pages or Netlify (free plans that allow commercial use) in a few minutes, then the DNS records change. Record here whether the owner accepts this risk, with the date.
- On a free account, the repository must be public for GitHub Pages and for the rulesets that protect `main`.

For Filtersmith: no sale, no payment, no account; a free fan tool. The commercial-use clause doesn't apply (noted on 2026-12-18).

## NeverSink's filter for PoE2 (data source)

Source: [NeverSinkDev/NeverSink-Filter-for-PoE2](https://github.com/NeverSinkDev/NeverSink-Filter-for-PoE2), version 1.0.1a examined on 2026-12-18.

- **License MIT**: the files may be copied, modified and published, provided the copyright and license notice is kept. Filtersmith keeps NeverSink's `LICENSE` next to the files, the credit in the README and on the site, and the notice in the header of every generated `.filter` (specs.md, The NeverSink base).
- The files are downloaded by a script of the project and committed, with their version: the site never loads them from GitHub at run time, so a change or an outage of that repository doesn't break the site.
- **Risk**: the item names change with the patches of the game (1.0.0c renamed three currencies); until the base is updated, a generated filter may miss new items. The update script and the tests of the names keep the delay short.

## Path of Exile 2 (Grinding Gear Games)

- Filtersmith is a fan project: it names the game and generates files for it, but uses no API, no account and no asset of the game in the V1. The site states that it is not affiliated with Grinding Gear Games, and that Path of Exile is their trademark.
- The console (out of the V1) would need the OAuth of pathofexile.com, whose terms are to be read before that step (backlog.md).

## Legal notice

<!-- In France, article 6 of the LCEN: the publisher (name, address, phone, SIRET for a business) and the host (name, address, phone). Record the information the owner chooses not to show, and the risk accepted, with the date. GitHub's own pages give only the address of GitHub, Inc. (88 Colin P. Kelly Jr. Street, San Francisco, CA 94107), no phone number. -->

## Other services

<!-- One section per service the site uses (a form service, analytics, maps, videos…): its documentation, plan and limits, the personal data it collects and where, whether it needs a consent banner, and the alternatives rejected. -->
