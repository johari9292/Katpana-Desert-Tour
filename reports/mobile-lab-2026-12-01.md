# Mobile browser lab samples — 1 December 2026

Tested the live production URLs using Chrome 157.0.8103.79 in headless mode and the Chrome DevTools Protocol. A fresh temporary browser profile was used, with the HTTP cache disabled; navigation between the three pages reused the browser and could reuse connections. The browser used a 360 × 780 CSS-pixel viewport, device pixel ratio 2.625 and Android mobile user agent. Network conditions were simulated at 150 ms added latency, 1.6 Mbps download and 0.75 Mbps upload; CPU execution was throttled by 4×. Layout shifts with recent input were excluded and CLS was calculated as the maximum session-window score. Each page was observed for 10 seconds after the load event, with a 40-second overall cap.

| Live page | LCP | LCP element | CLS | FCP | Navigation TTFB |
| --- | ---: | --- | ---: | ---: | ---: |
| [Homepage](https://www.katpanadesert.com/) | 11.15 s | Image | 0.0000073 | 4.52 s | 0.47 s |
| [Katpana destination](https://www.katpanadesert.com/destinations/katpana-desert-skardu/) | 3.88 s | Paragraph | 0.03254 | 3.88 s | 0.28 s |
| [Skardu guide](https://www.katpanadesert.com/skardu-travel-guide/) | 2.15 s | H1 | 0.02928 | 2.15 s | 0.31 s |

These are single lab observations on one machine, not field data, Lighthouse scores, INP or evidence of a ranking impact. A single observation is not representative of all devices, locations, visits or connection conditions. Loading concurrent third-party resources and reuse of network connections may affect results. Repeat tests and assess real-user Core Web Vitals in Search Console or PageSpeed Insights before prioritizing solely on these numbers.

An additional, independently started homepage run used the same settings and a separate fresh profile to identify the LCP element. It measured LCP at 9.50 s and navigation TTFB at 1.88 s. The LCP element was `img.modern-hero-image`, which selected `/images/responsive/katpana-skardu-hero-1280.jpg` for this emulated device. Its reported encoded body size was 146,154 bytes; the resource request started 2.59 s after navigation, received its first byte at 5.23 s, and completed at 9.46 s. Resource timing and TTFB varied between runs. Check image encoding and responsive sizing, request prioritization and competing resources, then repeat the test; the samples do not establish which factor caused the delay.
