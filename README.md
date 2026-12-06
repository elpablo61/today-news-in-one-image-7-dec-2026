[![Today's News in One Image](https://make.fun/badge/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202?utm_source=github&utm_medium=readme&utm_campaign=u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202)
[![Rank](https://make.fun/badge/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202/elpablo61/today-news-in-one-image-7-dec-2026/rank.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202)
[![Reward](https://make.fun/badge/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202/elpablo61/today-news-in-one-image-7-dec-2026/reward.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202?utm_source=github&utm_medium=readme&utm_campaign=u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202)

# The Day in One Page — Monday 7 December 2026

A program that draws one newspaper-style front page summing up the world
news of Monday 7 December 2026, as a single 1024×1024 PNG. Every story on
the page is real, sourced, and dated 7 December 2026.

## The front page

- **Lead — Markets:** India's central bank lifts its repo rate 50 basis
  points to 6% in a surprise move (Jagran Josh, 7 Dec 2026). With a
  5.5% → 6.0% bar chart.
- **Conflict:** Israel strike kills a Hamas commander in Gaza
  (Daily Jagran, 7 Dec 2026).
- **Justice:** US Army executes Fort Hood gunman Nidal Hasan — the first
  US military execution in 65 years (Reuters, 7 Dec 2026).
- **Pakistan:** 8 hostages killed in a car-bomb attack on a gold mine
  (Sumi News, 7 Dec 2026).
- **Japan:** Tokyo expected to lift its rate to 1.5% on 17–18 Dec
  (Jagran Josh, 7 Dec 2026).
- **Sport:** India's Under-19 women beat England by 7 wickets — series
  5–0 (Jagran Josh, 7 Dec 2026).
- **The human moment:** 9:00 a.m., New Delhi — PM Narendra Modi pays
  tribute to Dr B. R. Ambedkar on Mahaparinirvan Diwas, 70 years after
  his death.
- **Numbers of the day:** 6%, 1.5%, $699.4B, 5–0, 120, 8.

## How it works

`main.ts` is pure Node (no dependencies, no network, no assets). It
draws the page pixel by pixel with an embedded 5×7 bitmap font and
encodes the PNG itself (zlib + hand-rolled CRC32). The output is fully
deterministic: run it twice and the bytes are identical.

```sh
node main.ts   # writes $MAKEFUN_OUTPUT_DIR/entry.png (default /output)
```

Output: `entry.png`, 1024×1024, ~22 KB (gate: at most 1024×1024 and 1 MiB).
