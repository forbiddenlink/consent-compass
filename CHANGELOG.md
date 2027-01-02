# Changelog

## [1.3.7](https://github.com/forbiddenlink/consent-compass/compare/v1.3.6...v1.3.7) (2027-01-02)


### Bug Fixes

* **deps:** raise stale minimatch, glob and js-yaml security floors ([#217](https://github.com/forbiddenlink/consent-compass/issues/217)) ([8bbb609](https://github.com/forbiddenlink/consent-compass/commit/8bbb60997c12f07fe0d09af02e6078c8fa02e589))

## [1.3.6](https://github.com/forbiddenlink/consent-compass/compare/v1.3.5...v1.3.6) (2026-12-28)


### Bug Fixes

* keep image files out of the sitemap ([#215](https://github.com/forbiddenlink/consent-compass/issues/215)) ([f50603b](https://github.com/forbiddenlink/consent-compass/commit/f50603b14468a3212528bf845d94465e7206b686))

## [1.3.5](https://github.com/forbiddenlink/consent-compass/compare/v1.3.4...v1.3.5) (2026-12-26)


### Bug Fixes

* tag PostHog events with the app name ([#213](https://github.com/forbiddenlink/consent-compass/issues/213)) ([d9a0f45](https://github.com/forbiddenlink/consent-compass/commit/d9a0f45dd6de2689e4002b87a568b0851795c23f))

## [1.3.4](https://github.com/forbiddenlink/consent-compass/compare/v1.3.3...v1.3.4) (2026-12-24)


### Bug Fixes

* stop labelling netflix.com and fedex.com cookies as Twitter ([#210](https://github.com/forbiddenlink/consent-compass/issues/210)) ([14cbe04](https://github.com/forbiddenlink/consent-compass/commit/14cbe0484fe59f709aaf1df6c999c5b024943a4c))

## [1.3.3](https://github.com/forbiddenlink/consent-compass/compare/v1.3.2...v1.3.3) (2026-12-22)


### Bug Fixes

* lock the rescan route and package its browser files ([#207](https://github.com/forbiddenlink/consent-compass/issues/207)) ([3a1987c](https://github.com/forbiddenlink/consent-compass/commit/3a1987c05024591c7e9e0161ef7893e0edca1267))

## [1.3.2](https://github.com/forbiddenlink/consent-compass/compare/v1.3.1...v1.3.2) (2026-12-22)


### Bug Fixes

* bound evidence screenshots so tall pages finish scanning ([#196](https://github.com/forbiddenlink/consent-compass/issues/196)) ([9c64433](https://github.com/forbiddenlink/consent-compass/commit/9c6443352fb274401bd6037fe860b312091d9c8f))
* cap each browser close step at 5s and log which one stalls ([#200](https://github.com/forbiddenlink/consent-compass/issues/200)) ([c86d3d7](https://github.com/forbiddenlink/consent-compass/commit/c86d3d71cc8584e032299572147497fc791d70f2))
* **deps:** bump next to 16.5.3 (Dec 15 security release) ([#201](https://github.com/forbiddenlink/consent-compass/issues/201)) ([67e9db5](https://github.com/forbiddenlink/consent-compass/commit/67e9db5ce2f826e4c8adc17a3dd254b7f14a0624))
* detect consent platforms seen on live EU sites; make biome:check run ([#195](https://github.com/forbiddenlink/consent-compass/issues/195)) ([400d047](https://github.com/forbiddenlink/consent-compass/commit/400d047b7662ba0717cb82d6f9f7725cce8dd840))
* find the real consent banner and stop false GDPR failures ([#193](https://github.com/forbiddenlink/consent-compass/issues/193)) ([e6d6712](https://github.com/forbiddenlink/consent-compass/commit/e6d671296ebcb650a39121b18e5ee3013147b198))
* give up on evidence screenshots after 8s and time the scan route ([#198](https://github.com/forbiddenlink/consent-compass/issues/198)) ([69def22](https://github.com/forbiddenlink/consent-compass/commit/69def222ebe7adefe55a7be075a791f83010dd50))
* hold one scan slot per overrunning browser close, not per step ([#202](https://github.com/forbiddenlink/consent-compass/issues/202)) ([d802921](https://github.com/forbiddenlink/consent-compass/commit/d8029213d7a0533f988f1e115675e3d4503607c1))
* kill the scan's Chromium instead of closing it gracefully ([#205](https://github.com/forbiddenlink/consent-compass/issues/205)) ([3aa6ff5](https://github.com/forbiddenlink/consent-compass/commit/3aa6ff5bd6aca5b15ed9ce73b812f8081fb68040))
* limit /api/report like /api/scan and reserve scan slots atomically ([#203](https://github.com/forbiddenlink/consent-compass/issues/203)) ([86b85f6](https://github.com/forbiddenlink/consent-compass/commit/86b85f6ee1bc4781dc989547e57eb3327242fe74))
* log scan step timings and allow scans up to 300s ([#197](https://github.com/forbiddenlink/consent-compass/issues/197)) ([b4b732c](https://github.com/forbiddenlink/consent-compass/commit/b4b732c3cab27ee38a8c18bb1a1f96214becc608))
* stop evidence screenshots from hanging the browser close on Vercel ([#204](https://github.com/forbiddenlink/consent-compass/issues/204)) ([38e7809](https://github.com/forbiddenlink/consent-compass/commit/38e78091a1363b0673bde6b369883cb6304e2300))
* stop scans waiting on pending SSRF checks when they close ([#199](https://github.com/forbiddenlink/consent-compass/issues/199)) ([8ecbcda](https://github.com/forbiddenlink/consent-compass/commit/8ecbcdae45f74d8739d30bad422d828897121099))

## [1.3.1](https://github.com/forbiddenlink/consent-compass/compare/v1.3.0...v1.3.1) (2026-12-19)


### Bug Fixes

* **deps:** drop unused cheerio to clear css-what alerts ([#188](https://github.com/forbiddenlink/consent-compass/issues/188)) ([6332946](https://github.com/forbiddenlink/consent-compass/commit/633294679b3088d4291935c9cdbdf2d05c17be55))

## [1.3.0](https://github.com/forbiddenlink/consent-compass/compare/v1.2.7...v1.3.0) (2026-12-16)


### Features

* **seo:** add llms.txt for AI search ([#185](https://github.com/forbiddenlink/consent-compass/issues/185)) ([11d0a48](https://github.com/forbiddenlink/consent-compass/commit/11d0a48797e3e4f51d26f41bbd0081c3136320fe))


### Bug Fixes

* **deps:** patch vite and semver advisories ([#187](https://github.com/forbiddenlink/consent-compass/issues/187)) ([fe7d1a6](https://github.com/forbiddenlink/consent-compass/commit/fe7d1a6d919d46499e1d8b9a9b8e2c1ad12de432))

## [1.2.7](https://github.com/forbiddenlink/consent-compass/compare/v1.2.6...v1.2.7) (2026-12-07)


### Bug Fixes

* **deps:** raise minimatch override floor to the patched release ([#181](https://github.com/forbiddenlink/consent-compass/issues/181)) ([33b6717](https://github.com/forbiddenlink/consent-compass/commit/33b6717b4eff14cf032598df075070e95ae9be5a))
* **release:** request workflows permission on the release app token ([#174](https://github.com/forbiddenlink/consent-compass/issues/174)) ([e179352](https://github.com/forbiddenlink/consent-compass/commit/e1793528365bacba24073824b34541b6333eebec))

## [1.2.6](https://github.com/forbiddenlink/consent-compass/compare/v1.2.5...v1.2.6) (2026-12-06)


### Bug Fixes

* **deps:** raise cross-spawn floor to 7.1.1 for GHSA-w3gc-668g-rf8f ([#172](https://github.com/forbiddenlink/consent-compass/issues/172)) ([3df5bfc](https://github.com/forbiddenlink/consent-compass/commit/3df5bfc322d66cb8be5dedc41998b0abe2f41e58))

## [1.2.5](https://github.com/forbiddenlink/consent-compass/compare/v1.2.4...v1.2.5) (2026-12-06)


### Bug Fixes

* **deps:** raise cross-spawn floor for GHSA-ghv9-86vm-4v8m ([#170](https://github.com/forbiddenlink/consent-compass/issues/170)) ([175f15e](https://github.com/forbiddenlink/consent-compass/commit/175f15e996cbb83a82924d01ba3f192fd6a98431))

## [1.2.4](https://github.com/forbiddenlink/consent-compass/compare/v1.2.3...v1.2.4) (2026-12-03)


### Bug Fixes

* **scan:** write scan history to /tmp on Vercel and survive screenshot failures ([#168](https://github.com/forbiddenlink/consent-compass/issues/168)) ([953b8ab](https://github.com/forbiddenlink/consent-compass/commit/953b8abcb256294d78565fd7a7d766fc72350873))

## [1.2.3](https://github.com/forbiddenlink/consent-compass/compare/v1.2.2...v1.2.3) (2026-12-02)


### Bug Fixes

* **scan:** launch serverless Chromium on Vercel and report browser failures honestly ([#166](https://github.com/forbiddenlink/consent-compass/issues/166)) ([cf1941c](https://github.com/forbiddenlink/consent-compass/commit/cf1941c9a910e1442eb445405b3d7399f8bbccf6))

## [1.2.2](https://github.com/forbiddenlink/consent-compass/compare/v1.2.1...v1.2.2) (2026-11-24)


### Bug Fixes

* sample 10 percent of traces and report global-error to Sentry ([#159](https://github.com/forbiddenlink/consent-compass/issues/159)) ([0c40ed1](https://github.com/forbiddenlink/consent-compass/commit/0c40ed1625d43d249437d8c255a56027a720b697))

## [1.2.1](https://github.com/forbiddenlink/consent-compass/compare/v1.2.0...v1.2.1) (2026-11-23)


### Bug Fixes

* **deps:** update deps minor weekly ([#158](https://github.com/forbiddenlink/consent-compass/issues/158)) ([45c4d3c](https://github.com/forbiddenlink/consent-compass/commit/45c4d3cb02af0a18536509408f7f9942ddefa31e))
* include the Playwright runtime in report exports ([#152](https://github.com/forbiddenlink/consent-compass/issues/152)) ([4cc7c32](https://github.com/forbiddenlink/consent-compass/commit/4cc7c322422edf37c815da035ee0dbc0dec0ad41))

## [1.2.0](https://github.com/forbiddenlink/consent-compass/compare/v1.1.3...v1.2.0) (2026-11-20)


### Features

* **scan:** run headless scans on Trigger.dev, not in Vercel functions ([#149](https://github.com/forbiddenlink/consent-compass/issues/149)) ([9107e67](https://github.com/forbiddenlink/consent-compass/commit/9107e67022bd42f19bb55127219aa03a4d50e3ca))


### Reverts

* restore scanning until Trigger accepts production deploys ([#151](https://github.com/forbiddenlink/consent-compass/issues/151)) ([a2d4a4d](https://github.com/forbiddenlink/consent-compass/commit/a2d4a4d8de2bb61be65fc8f31a96b6ad0018d50d))

## [1.1.3](https://github.com/forbiddenlink/consent-compass/compare/v1.1.2...v1.1.3) (2026-11-17)


### Bug Fixes

* **deploy:** include Playwright runtime in scan trace ([#143](https://github.com/forbiddenlink/consent-compass/issues/143)) ([92325e5](https://github.com/forbiddenlink/consent-compass/commit/92325e55cc9d950d203328e899f77ad1f589373a))

## [1.1.2](https://github.com/forbiddenlink/consent-compass/compare/v1.1.1...v1.1.2) (2026-11-15)


### Bug Fixes

* **seo:** declare a canonical URL on the root layout ([#137](https://github.com/forbiddenlink/consent-compass/issues/137)) ([167eef5](https://github.com/forbiddenlink/consent-compass/commit/167eef5785eed972d5ae3b55885b10f99a31ab81))

## [1.1.1](https://github.com/forbiddenlink/consent-compass/compare/v1.1.0...v1.1.1) (2026-11-15)


### Bug Fixes

* **deps:** lift glob/minimatch to patched majors ([#134](https://github.com/forbiddenlink/consent-compass/issues/134)) ([aa8484c](https://github.com/forbiddenlink/consent-compass/commit/aa8484ce6e808ee2e3d04db077ec3d6ba2159413))
* **rate-limit:** clean up expired domain cooldowns and honor a zero timestamp ([#136](https://github.com/forbiddenlink/consent-compass/issues/136)) ([8c4638f](https://github.com/forbiddenlink/consent-compass/commit/8c4638f690fbde37fb60789ab425ba82a6d91cb9))

## [1.1.0](https://github.com/forbiddenlink/consent-compass/compare/v1.0.15...v1.1.0) (2026-11-04)


### Features

* **ui:** click-path ledger hero and cobalt/signal-orange system ([#128](https://github.com/forbiddenlink/consent-compass/issues/128)) ([e56b9ca](https://github.com/forbiddenlink/consent-compass/commit/e56b9ca3634ad5b6c9b08b9c14f05ab3d6eea905))

## [1.0.15](https://github.com/forbiddenlink/consent-compass/compare/v1.0.14...v1.0.15) (2026-10-29)


### Bug Fixes

* **deps:** raise systeminformation and @hono/node-server override floors ([#123](https://github.com/forbiddenlink/consent-compass/issues/123)) ([06a1ab5](https://github.com/forbiddenlink/consent-compass/commit/06a1ab59f6330efa8d5020e8a4180fdd482424eb))

## [1.0.14](https://github.com/forbiddenlink/consent-compass/compare/v1.0.13...v1.0.14) (2026-10-27)


### Bug Fixes

* **deps:** force patched undici 7.x and bump trigger.dev to 4.8.1 for zod 4 ([#120](https://github.com/forbiddenlink/consent-compass/issues/120)) ([859734a](https://github.com/forbiddenlink/consent-compass/commit/859734af6aa985991dff24a94bebd0471a1d528e))

## [1.0.13](https://github.com/forbiddenlink/consent-compass/compare/v1.0.12...v1.0.13) (2026-10-24)


### Bug Fixes

* **deps:** raise dompurify override floor to 3.4.17 ([#114](https://github.com/forbiddenlink/consent-compass/issues/114)) ([05e4dc1](https://github.com/forbiddenlink/consent-compass/commit/05e4dc17979adba692632d5b8e45bab3a9d1d7e9))

## [1.0.12](https://github.com/forbiddenlink/consent-compass/compare/v1.0.11...v1.0.12) (2026-10-20)


### Bug Fixes

* **deps:** cap unbounded pnpm overrides at the next major ([#106](https://github.com/forbiddenlink/consent-compass/issues/106)) ([0d19de7](https://github.com/forbiddenlink/consent-compass/commit/0d19de7f3203efb1a05d5592dabfb2499533080e))

## [1.0.11](https://github.com/forbiddenlink/consent-compass/compare/v1.0.10...v1.0.11) (2026-10-19)


### Bug Fixes

* **deps:** clear transitive CVEs with bounded overrides ([#101](https://github.com/forbiddenlink/consent-compass/issues/101)) ([3eb6a4c](https://github.com/forbiddenlink/consent-compass/commit/3eb6a4c260913bd952d7b20a222353fb251d96b4))

## [1.0.10](https://github.com/forbiddenlink/consent-compass/compare/v1.0.9...v1.0.10) (2026-10-15)


### Bug Fixes

* **web:** add og:image and twitter card metadata ([#99](https://github.com/forbiddenlink/consent-compass/issues/99)) ([30f3536](https://github.com/forbiddenlink/consent-compass/commit/30f3536fcba7d4c7bc1a3e06a32e99e383227024))

## [1.0.9](https://github.com/forbiddenlink/consent-compass/compare/v1.0.8...v1.0.9) (2026-10-05)


### Bug Fixes

* close SSRF gaps in URL validation and make SQLite persistence open ([#89](https://github.com/forbiddenlink/consent-compass/issues/89)) ([b809d3f](https://github.com/forbiddenlink/consent-compass/commit/b809d3f6e94a0a91b555999253db0ca214d3de8d))
* **deps:** apply override fix plan ([#91](https://github.com/forbiddenlink/consent-compass/issues/91)) ([641cf7d](https://github.com/forbiddenlink/consent-compass/commit/641cf7de375af215bc4bcd5b10a45b25523121c8))
* **deps:** apply override fix plan (round 2) ([#92](https://github.com/forbiddenlink/consent-compass/issues/92)) ([2deb5a3](https://github.com/forbiddenlink/consent-compass/commit/2deb5a3a89f7eda2045a47fffb50140181fc99c0))

## [1.0.8](https://github.com/forbiddenlink/consent-compass/compare/v1.0.7...v1.0.8) (2026-09-21)


### Bug Fixes

* **deps:** bump @arcjet/next to 1.12.0 to stop idle GOAWAY crashes ([#79](https://github.com/forbiddenlink/consent-compass/issues/79)) ([d3887e8](https://github.com/forbiddenlink/consent-compass/commit/d3887e8939508932a8f6a9b5a48fc520b6baf98e))
* **sentry:** ship the client SDK under Turbopack and load instrumentation ([#77](https://github.com/forbiddenlink/consent-compass/issues/77)) ([f63f58e](https://github.com/forbiddenlink/consent-compass/commit/f63f58e0c299ec2001a8858bf30ebdffaa5ce1e5))

## [1.0.7](https://github.com/forbiddenlink/consent-compass/compare/v1.0.6...v1.0.7) (2026-09-10)


### Bug Fixes

* **security:** raise the js-yaml override floor past its own advisory ([#75](https://github.com/forbiddenlink/consent-compass/issues/75)) ([31e6096](https://github.com/forbiddenlink/consent-compass/commit/31e6096d06a2258f90146bd9f042b89d6fa71f42))

## [1.0.6](https://github.com/forbiddenlink/consent-compass/compare/v1.0.5...v1.0.6) (2026-09-08)


### Bug Fixes

* **security:** pin transitive dependencies off their open advisories ([#67](https://github.com/forbiddenlink/consent-compass/issues/67)) ([ddef0d1](https://github.com/forbiddenlink/consent-compass/commit/ddef0d1862f624f4a6210404e8e8e51cfd9dfba8))

## [1.0.5](https://github.com/forbiddenlink/consent-compass/compare/v1.0.4...v1.0.5) (2026-09-03)


### Bug Fixes

* renovate config drift ([ee8b35f](https://github.com/forbiddenlink/consent-compass/commit/ee8b35ff7e1613c26f1947c0abc5ee6544907d6a))

## [1.0.4](https://github.com/forbiddenlink/consent-compass/compare/v1.0.3...v1.0.4) (2026-09-02)


### Bug Fixes

* **ci:** let pnpm/action-setup read the version from packageManager ([6feb1f1](https://github.com/forbiddenlink/consent-compass/commit/6feb1f1375964d74b5fd5fe32b819cbf7734f2f8))

## [1.0.3](https://github.com/forbiddenlink/consent-compass/compare/v1.0.2...v1.0.3) (2026-08-29)


### Bug Fixes

* **deps:** move resolution overrides to package.json and add missing patches ([#57](https://github.com/forbiddenlink/consent-compass/issues/57)) ([783786a](https://github.com/forbiddenlink/consent-compass/commit/783786a0f34abe9ae3aadf6840b3dddd2f1a86de))

## [1.0.2](https://github.com/forbiddenlink/consent-compass/compare/v1.0.1...v1.0.2) (2026-08-29)


### Bug Fixes

* **deps:** bump next to 16.3.3 for AVIF image RCE ([#55](https://github.com/forbiddenlink/consent-compass/issues/55)) ([311bcdf](https://github.com/forbiddenlink/consent-compass/commit/311bcdf70fddcaa05c25e2ea1ae2b2d3b3640ab9))

## [1.0.1](https://github.com/forbiddenlink/consent-compass/compare/v1.0.0...v1.0.1) (2026-08-29)


### Bug Fixes

* harden workflow supply chain ([e6413ee](https://github.com/forbiddenlink/consent-compass/commit/e6413eeb9e54dba3c0ae35566bc47b2cc92a20f5))

## 1.0.0 (2026-08-16)


### Features

* taste-first ui redesign and branding updates ([c96714e](https://github.com/forbiddenlink/consent-compass/commit/c96714e5b846cc632c5d2922f8f8a6550d0d6139))


### Bug Fixes

* add maxDuration to TriggerConfig ([3c0b4ce](https://github.com/forbiddenlink/consent-compass/commit/3c0b4ce53efe2e567324a620d3ea1391aafaea72))
* add missing Sentry import and remove env.ts import in next.config ([fac76a7](https://github.com/forbiddenlink/consent-compass/commit/fac76a738ab27e02ddce3cbf45c37e11accd8cc2))
* add required maxDuration to TriggerConfig ([0d68ed4](https://github.com/forbiddenlink/consent-compass/commit/0d68ed4b462bc759230cb4a924b80c84b644e150))
* add resend dependency to resolve module not found error ([47dc6ab](https://github.com/forbiddenlink/consent-compass/commit/47dc6ab27d6820ce50d8dfddc30ddf93d34016c6))
* cap cookie override below v2 to prevent @supabase/ssr build break ([d743f40](https://github.com/forbiddenlink/consent-compass/commit/d743f40b4223c5d7fa36920fdb90fe3a16b27479))
* **deps:** add pnpm-workspace overrides for security patches ([145015d](https://github.com/forbiddenlink/consent-compass/commit/145015dedd572baa44e9c2cee57f96f6b54d48f8))
* **deps:** clear high CVEs via same-major overrides ([217b740](https://github.com/forbiddenlink/consent-compass/commit/217b740ad9544e596e1df2fdecdc6e13e6c4d6d3))
* env.ts import, sentry paths, MSW types, safe-action api ([1dd8ead](https://github.com/forbiddenlink/consent-compass/commit/1dd8ead651123404d23b9f0a9e46eeff3f25866b))
* **lint:** downgrade eslint to ^9 to fix eslint-plugin-react v7 incompatibility ([#40](https://github.com/forbiddenlink/consent-compass/issues/40)) ([ad7f2ba](https://github.com/forbiddenlink/consent-compass/commit/ad7f2bad5b61bdbf98d863bb0c56452a046d9bf8))
* patch 7 security vulnerabilities ([63eb7e9](https://github.com/forbiddenlink/consent-compass/commit/63eb7e960b702f83bc26a25135897e169b65e44f))
* pin protobufjs to ^7.6.1 (CVSS 9.8 arbitrary code execution) ([#19](https://github.com/forbiddenlink/consent-compass/issues/19)) ([3168752](https://github.com/forbiddenlink/consent-compass/commit/31687526b7277b678b82fe5c0b209471d30c04e2))
* remove duplicate Sentry replay initialization ([fb8120b](https://github.com/forbiddenlink/consent-compass/commit/fb8120bc79d31905ec0b975a9960962bfdbd0880))
* remove invalid pnpm-workspace.yaml causing CI failures ([2e26a10](https://github.com/forbiddenlink/consent-compass/commit/2e26a10c606b55dcd93fe2c0c413cb033123af9d))
* remove unavailable socketsecurity/socket-action from security workflow ([9f2f2ee](https://github.com/forbiddenlink/consent-compass/commit/9f2f2ee12d3dd1b6e9e50e49bd8a3524ec2f2551))
* **security:** pin transitive deps to patched versions (Dependabot high alerts) ([361a02c](https://github.com/forbiddenlink/consent-compass/commit/361a02c91b2d582cfd5733f88f80b6cf5d6b300a))
* sentry instrumentation path and template artifacts ([aabe86d](https://github.com/forbiddenlink/consent-compass/commit/aabe86de0477f816ccbb5268a49de9729622688b))
* suppress eslint no-explicit-any for browser global ([1bf4df0](https://github.com/forbiddenlink/consent-compass/commit/1bf4df005edab2138fd542b0d66fc979b0dbb24b))
