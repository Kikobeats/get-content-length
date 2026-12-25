# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

## 2.0.0 (2026-12-25)


### ⚠ BREAKING CHANGES

* needs Node.js 22.12 or later, and the options follow got 16.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>

* fix: keep the transferred Content-Length under got 16

got 16 drops content-length from a decompressed response, so compressed
resources were downloaded in full and measured decoded. Read it from
rawHeaders, or from cachePolicy on a cache hit.

fromResponse counted characters on a text body; count bytes.

Replace README examples that no longer work.

Co-Authored-By: Claude Sonnet 5.6 <noreply@anthropic.com>

* test: lock header precedence and a response without a body

Co-Authored-By: Claude Sonnet 5.6 <noreply@anthropic.com>

### Features

* move to got 16 ([#33](https://github.com/Kikobeats/get-content-length/issues/33)) ([449f373](https://github.com/Kikobeats/get-content-length/commit/449f373782e42b502d7f8703702f5c25df3259b8))

### 1.0.15 (2026-10-28)


### Bug Fixes

* declare the real minimum Node.js version ([#30](https://github.com/Kikobeats/get-content-length/issues/30)) ([7db1812](https://github.com/Kikobeats/get-content-length/commit/7db1812978f8f4681986a3091bfce37cddb282b2))

### 1.0.14 (2026-10-01)


### Bug Fixes

* do not treat a 206 partial Content-Length as the resource size ([#28](https://github.com/Kikobeats/get-content-length/issues/28)) ([ee80b80](https://github.com/Kikobeats/get-content-length/commit/ee80b807a04d542197070dcf82c0ef9a4cf702da))

### 1.0.13 (2026-09-16)

### 1.0.12 (2026-08-24)


### Bug Fixes

* prefer Content-Range total over streamed bytes in fromUrl ([#23](https://github.com/Kikobeats/get-content-length/issues/23)) ([9216ef2](https://github.com/Kikobeats/get-content-length/commit/9216ef26a1c2bf2966f8d11b7924c425a9c39461))

### 1.0.11 (2026-08-16)


### Bug Fixes

* handle data URIs and unknown Content-Range totals ([#22](https://github.com/Kikobeats/get-content-length/issues/22)) ([bb92d09](https://github.com/Kikobeats/get-content-length/commit/bb92d0987778569ceda04c4fe149f438687a4207))

### 1.0.10 (2026-04-14)

### 1.0.9 (2024-10-19)

### 1.0.8 (2024-10-19)

### 1.0.7 (2024-05-09)

### 1.0.6 (2023-10-07)

### 1.0.5 (2023-10-07)

### 1.0.4 (2023-09-05)

### 1.0.3 (2023-07-28)

### 1.0.2 (2023-02-11)

### 1.0.1 (2022-11-21)

## [1.0.0](https://github.com/Kikobeats/get-content-length/compare/v0.0.2...v1.0.0) (2022-11-19)

### 0.0.2 (2022-11-19)

### 0.0.1 (2022-11-19)
