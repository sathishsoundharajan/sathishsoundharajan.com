---
kind: external
title: How Samsung achieved real-time pricing with AWS Lambda Response Streaming
description: Eliminating 1-hour pricing lag and cart shock on high-density Samsung.com product listing pages using a stateless Bulk Arbitration Engine backed by CloudFront and AWS Lambda Response Streaming.
publishedAt: 2026-06-01
tags:
  - aws
  - lambda
  - distributed-systems
  - architecture
externalUrl: https://aws.amazon.com/blogs/architecture/how-samsung-achieved-real-time-pricing-with-aws-lambda-response-streaming/
publisher: AWS Architecture Blog
featured: true
comments: true
---

Co-authored with Vijay Naik and Christopher Chan on the **AWS Architecture Blog**, this article details how Samsung modernized direct-to-consumer e-commerce pricing on `Samsung.com` during high-concurrency events such as Black Friday.

## The Challenge

High-density product listing pages (PLPs) and comparison tables display many SKUs with regional pricing, promotions, and add-on permutations. Samsung's legacy Data Aggregation layer relied on hourly asynchronous cron jobs to precompute product combinations in a local cache:

- **Permutation explosion:** Precomputing every variant, promotion, and bundle grew storage and compute cost exponentially for combinations shoppers never viewed.
- **Pricing lag and cart shock:** The hourly sync gap caused up to 60 minutes of drift between the authoritative pricing engine and customer-facing pages, leading to different prices on listing pages versus checkout.

## Architectural Solution

We replaced the stateful hourly cache with a **stateless Bulk Arbitration Engine** that queries the authoritative pricing engine at request time, pairing **Amazon CloudFront** with **AWS Lambda Response Streaming**:

- **Progressive chunked delivery:** Rather than buffering all backend pricing calls before returning a single payload, Lambda Response Streaming streams resolved chunks back immediately to reduce Time to First Byte (TTFB).
- **Large payload support:** Streaming bypasses Lambda's standard 6 MB buffered response limit on dense product grids.
- **Eliminated pricing drift:** Querying authoritative prices on demand removed the 1-hour cache lag while preserving performance under peak flash-sale traffic.
