# DET | Leads | US Cities | ABO — Meta IDs (ad account 289604998523411, draft)

Campaign: 120253090717080551 (OUTCOME_LEADS, ABO, DRAFT)
Pixel: 913102285202939 / event Lead
Identity: Page 2054713628175110 (Leonardo de Menezes) + IG 17841433991030272 (@oleomenezes)
Ad set: daily_budget R$60.00, custom_locations 25mi radius, age 25-60, Advantage+ audience + placements
LP-A = https://infoproductsdesigns.com/detailing
LP-B = https://infoproductsdesigns.com/detailing-content

| City | LP | Ad set | Creative Burnett | Creative Ives | Ad Burnett | Ad Ives |
|---|---|---|---|---|---|---|
| Houston | A | 120253091176110551 | 1470136367980776 | 2044354926193056 | 120253091261510551 | 120253091261600551 |
| Dallas | B | 120253091196960551 | 30506189792316560 | 2682965405554407 | 120253091261660551 | 120253091261710551 |
| Austin | A | 120253091197010551 | 1496103846043890 | 1035021465586752 | 120253091261770551 | 120253091261790551 |
| San Diego | B | 120253091197030551 | 1904904244277147 | 1745305950548338 | 120253091261920551 | 120253091262010551 |
| Los Angeles | A | 120253091197110551 | 1596244152266352 | 3104162256591794 | 120253091262090551 | 120253091262160551 |
| Miami | B | 120253091197210551 | 4608638899382681 | 1201344205785871 | 120253091262180551 | 120253091262230551 |
| Orlando | A | 120253091197280551 | 1151306314158627 | 1669614604642726 | 120253091262250551 | 120253091262300551 |
| Tampa | B | 120253091197310551 | 1541704901467852 | 999032296221381 | 120253091262340551 | 120253091262530551 |
| Las Vegas | A | 120253091197390551 | 1704225754660818 | 1181595621050106 | 120253091262580551 | 120253091262990551 |
| Phoenix | B | 120253091197510551 | 1469055495213292 | 1202355852475796 | 120253091263010551 | 120253091263040551 |

Video IDs: see meta-video-ids.txt

## Round 2 (2026-12-11): Ives video + Burnett copy

Burnett ads in the 4 active cities paused (live pause, 2026-12-11 ~12:40 UTC).
New ads: Ives PAC videos (9:16 story/reels, 4:5 fallback) with the long Burnett caption, headline "For Premium Detailers in {City}".

| City | Creative | Ad |
|---|---|---|
| Houston | 1822995422317926 | 120253117503410551 |
| Dallas | 2195594858011033 | 120253117503560551 |
| Miami | 1163167786479210 | 120253117503660551 |
| Los Angeles | 1484026256419313 | 120253117503820551 |

## December offer (2026-12-12)

Videos (account library, status ready):

| Video | ID |
|---|---|
| december-std-1080x1920 | 2179151379402221 |
| december-std-1080x1350 | 2284185535485489 |
| december-xmas-1080x1920 | 4811365252417136 |
| december-xmas-1080x1350 | 1168368705578078 |

Creatives (PAC: 9:16 on Stories/Reels, 4:5 elsewhere; LP /detailing-december; Advantage+ creative on):

| City | Version | Creative ID | Ad set |
|---|---|---|---|
| Houston | December | 1461072706014012 | 120253091176110551 |
| Dallas | December | 1767698828412309 | 120253091196960551 |
| Miami | Christmas | 1213851711606358 | 120253091197210551 |
| Los Angeles | Christmas | 1629713661753599 | 120253091197110551 |

Ads (published 2026-12-12 ~22:30 UTC, after the user asked for US-wide delivery instead of per-city):

| Object | Name | ID |
|---|---|---|
| Ad set | DET \| US \| December offer (US, 25-60, A+ audience, A+ placements, Lead on pixel 913102285202939, R$40/day) | 120253137123690551 |
| Ad | DET \| US \| December offer \| Ives card (creative 2152642498949204, inline PAC) | 120253137130070551 |
| Ad | DET \| US \| Christmas offer \| Ives card (creative 1419354380031407, inline PAC) | 120253137132550551 |

Notes: ads_create_ad with creative_id and ads_update_entity fail with Meta permission error 10/5258008 since 2026-12-12;
creating the ad with an inline asset_feed_spec (object_story_spec page/IG + videos + PAC rules) works. The 4 city-scoped
creatives above are unused. Draft duplicates of the Ives ads were discarded.
