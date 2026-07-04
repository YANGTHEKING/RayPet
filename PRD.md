# RayPet PRD

## Problem Statement

小光Ray的粉丝向网页如果只做成普通介绍页，很难表达“歌势”的陪伴感、歌回现场感和粉丝共同应援的情绪。用户需要一个打开就能玩的轻量体验，在不依赖后端、账号、官方素材或真实歌曲授权的前提下，感受到自己作为后援小助手，陪小光Ray准备并完成一场星光歌回。

首版目标不是重度模拟经营，也不是音游或直播平台复刻，而是一个像游戏界面的互动粉丝页：用 3 次白天筹备换来一场夜晚星光歌回，并在 7 天后生成一次正向的星海纪念歌回和纪念分享卡。

## Solution

RayPet 首版是一款静态前端互动体验。用户进入网页后直接来到光之海湾，在横版像素小镇中选择筹备地点，积累歌力、灵感、舞台氛围和粉丝热度。每天有 3 个行动点，行动结束后进入夜晚星光歌回。夜晚不做完整音游，而是通过演出导演式选择、弹幕、舞台反馈和氛围变化表达歌回现场。

一轮体验称为星海七日。前 6 天用于积累数值、曲风熟练、应援物、留言和回忆卡线索。第 7 天白天结束后，用户进行最终歌单编排，选择两个曲风、一个应援物、一个灯光主题和一条留言，然后进入星海纪念歌回。结算不产生坏结局，只产生不同风味的正向纪念结局，并生成纪念分享卡。

用户侧文案全部使用中文。内部文档和代码可以保留英文领域名，但界面中使用“光之海湾”“后援小助手”“星海七日”“星光歌回”“余光复盘”“回忆卡”“纪念分享卡”等中文名称。

## User Stories

1. As a new visitor, I want to enter the playable 光之海湾 immediately, so that I can understand this is an interactive fan experience rather than a normal landing page.
2. As a 后援小助手, I want to see the current day, action points, and four core stats, so that I know what state this 星海七日 is in.
3. As a 后援小助手, I want to choose from five 筹备地点 during 白天筹备, so that I can shape tonight's 星光歌回.
4. As a 后援小助手, I want each day to provide exactly 3 actions, so that choices feel light but meaningful.
5. As a 后援小助手, I want to visit 练歌房 to raise 歌力, so that Xiaoguang Ray's performance feels more stable.
6. As a 后援小助手, I want to visit 海边 to gain 灵感, so that 星海-flavored events and memories can emerge.
7. As a 后援小助手, I want to visit 道具店 to improve 舞台氛围 and obtain 应援物, so that the stage feels warmer.
8. As a 后援小助手, I want to visit 留言墙 to read fan encouragement, so that the fan community feels present.
9. As a 后援小助手, I want to visit 唱片小屋 to view Xiaoguang Ray's brief introduction, links, 回忆卡, and 曲风 identity, so that newcomers have context without leaving the game-like interface.
10. As a 后援小助手, I want repeated visits to the same place to be allowed, so that I am not blocked from pursuing a theme.
11. As a 后援小助手, I want the third repeated visit to have reduced benefit and a gentle reminder, so that varied preparation is encouraged without punishment.
12. As a 后援小助手, I want daytime actions to show clear stat gains, so that I understand the consequence of each preparation choice.
13. As a 后援小助手, I want 小光Ray to appear as a pixel character during daytime, so that 光之海湾 feels alive.
14. As a 后援小助手, I want the nighttime 星光歌回 to show a stronger stage presence through a half-body or silhouette representation, so that the song performance feels emotionally central.
15. As a 后援小助手, I want each nighttime performance to combine two 曲风, so that each 星光歌回 has a distinct flavor.
16. As a 后援小助手, I want the first version to include 治愈, 燃系, 电波, 叙事, and 星海 styles, so that song streams can vary without a large content system.
17. As a 后援小助手, I want nighttime choices to be director-like rather than rhythm-game inputs, so that I feel like I am supporting the performance rather than controlling Xiaoguang Ray.
18. As a 后援小助手, I want nighttime choices to use atmosphere descriptions instead of hard numerical gains, so that the 星光歌回 feels like a performance rather than accounting.
19. As a 后援小助手, I want warm and lively 弹幕 to react to the performance, so that the fan community feels present.
20. As a 后援小助手, I want the interface to avoid paid gifts, SC, donation panels, and platform UI replication, so that the experience stays focused on 应援 and performance.
21. As a 后援小助手, I want each night to end in 余光复盘, so that the day's preparation becomes visible progress.
22. As a 后援小助手, I want to unlock 回忆卡 as small story-like keepsakes, so that progress feels emotional rather than achievement-only.
23. As a 后援小助手, I want 回忆卡 to include a title, small illustration or pixel scene, short prose, and light unlock hint, so that collecting them feels meaningful.
24. As a returning visitor, I want unlocked 回忆卡 and progress to remain after refresh, so that my 星海七日 is preserved locally.
25. As a 后援小助手, I want the first version to run as a 7-day loop, so that the experience has a clear arc.
26. As a 后援小助手, I want 第 7 天 to feel special, so that the 星海纪念歌回 lands as a finale rather than another normal night.
27. As a 后援小助手, I want to perform 最终歌单编排 before the 星海纪念歌回, so that my prior choices have an intentional final expression.
28. As a 后援小助手, I want the 星海纪念歌回 to produce only positive 纪念结局, so that I never feel like I failed Xiaoguang Ray.
29. As a 后援小助手, I want different 纪念结局 flavors, so that my preparation style still matters.
30. As a 后援小助手, I want to generate a 纪念分享卡, so that I can share the memory without turning it into a leaderboard.
31. As a mobile visitor, I want the experience to remain playable in portrait mode through 袖珍海湾, so that I can complete the flow even when the full horizontal scene cannot fit.
32. As a desktop or landscape visitor, I want to see the full horizontal 光之海湾, so that the experience has a strong pixel-town first impression.
33. As a visitor, I want light UI sound effects and ambient audio with mute control, so that the page feels alive without requiring real songs.
34. As a project maintainer, I want all Xiaoguang Ray visuals to be Ray-inspired original representations until authorization exists, so that the first version is not blocked by official assets.
35. As a project maintainer, I want the experience to run without backend, accounts, leaderboard, payment, or gacha, so that deployment and fan-sharing remain simple.

## Implementation Decisions

- Build the first version as a static frontend application with local persistence. The product should not require a backend, account system, cloud save, leaderboard, payment flow, or server-rendered content.
- Present the first viewport as the playable 光之海湾, not a marketing hero or traditional About page.
- Use a horizontal pixel-town composition for desktop and landscape layouts. Use 袖珍海湾 for portrait layouts, preserving the full flow even if the scene becomes compressed or list-like.
- Treat the player as 后援小助手. The user prepares and guides performance moments, but does not directly own, control, or raise Xiaoguang Ray as a pet.
- Represent Xiaoguang Ray through Ray-inspired original visuals in the first version. Official art, screenshots, fan art, voice, and real song recordings are out until explicit authorization exists.
- Implement a Starsea Week state module as a deep module. It should expose simple operations such as starting a run, choosing a preparation spot, starting a song stream, resolving nightly review, entering final arrangement, resolving memorial ending, and resetting or continuing progress.
- Implement a content catalog module as a deep module. It should hold preparation spots, song styles, support items, messages, bullet comments, memory cards, ending flavors, and share-card copy.
- Implement a scoring and ending resolver as a deep module. It should translate accumulated stats, style choices, support items, and final arrangement choices into atmosphere feedback, unlocks, and one positive memorial ending.
- Implement a local persistence module. It should save current day, current stats, unlocked memory cards, style familiarity, best memorial ending data, and share-card data.
- Implement a Light Bay scene shell. It should display day, action points, four stats, Xiaoguang Ray's daytime representation, five preparation spots, preparation log, and the transition into the night.
- Implement preparation spot interactions for 练歌房, 海边, 道具店, 留言墙, and 唱片小屋. Each spot has a primary benefit and a secondary effect opportunity.
- Allow repeated same-spot actions, but reduce benefit on the third same-day repeat and show a gentle reminder.
- Implement a Song Stream stage shell. It should show Xiaoguang Ray's stage representation, chosen styles, warm bullet comments, atmosphere changes, and 2-3 director-style choice moments.
- Hide exact numeric gains during nighttime. Nighttime should communicate changes through stage atmosphere, bullet comments, animation, and short prose.
- Implement Afterglow Review as the nightly recap. It should show progress, unlocked content, and emotional feedback without framing the result as loot or failure.
- Implement Final Setlist Arrangement before the seventh-night memorial stream. The user chooses two styles, one support item, one lighting theme, and one message.
- Implement Memorial Ending as a positive-flavor conclusion. Suggested first-version endings: 星海安可, 闪耀爆发, 温柔潮汐, 灵感流星, and 小小起航.
- Implement Memorial Share Card as a generated summary focused on remembrance, not ranking. It should include the ending title, style combination, unlocked memory count, a short commemorative line, and the RayPet/光之海湾 identity.
- Implement Record Cabin as the in-world replacement for a traditional About section. It contains Xiaoguang Ray's short introduction, song-style identity, external links, and Memory Cards.
- Implement audio as optional light feedback only: UI clicks, seaside ambience, night audience ambience, short jingle, and mute control. Do not include real songs in the first version.
- Keep the first-version content scope to a vertical slice: 5 preparation spots, 5 song styles, 7 days, 5 memorial endings, 12 memory cards, roughly 40-60 bullet comments, 15-25 wall messages, 2-3 feedback variants per spot, and 2-3 director choices per night.

## Testing Decisions

- Test external behavior, not implementation details. The important question is whether a user can complete a Starsea Week and receive coherent progress, unlocks, and a shareable positive ending.
- Unit test the Starsea Week state module. Cover day progression, action point spending, repeated-spot diminishing returns, nightly transition, seventh-day final arrangement, and reset/continue behavior.
- Unit test the scoring and ending resolver. Cover the five memorial ending flavors, tie-breaking, positive fallback, and the guarantee that no bad ending or failure state is produced.
- Unit test the content unlock rules. Cover Memory Card unlock conditions, style-linked unlocks, and message/support-item availability.
- Unit test local persistence. Cover saving, loading, missing fields, version migration or defaults, and reset behavior.
- Component or interaction test the Light Bay flow. Cover selecting three preparation actions, seeing stats/log updates, and entering the night.
- Component or interaction test the Song Stream flow. Cover director choices, bullet comment updates, atmosphere feedback, and Afterglow Review.
- Component or interaction test Final Setlist Arrangement and Memorial Share Card generation.
- Visual smoke test desktop, landscape mobile, and portrait mobile layouts. Confirm that text does not overlap, controls remain tappable, and 袖珍海湾 remains playable.
- Audio behavior should be tested at the interaction level: mute state persists, effects do not play when muted, and the experience works without audio.

## Out of Scope

- Full rhythm-game mechanics, beat maps, scoring by input timing, or playable music charts.
- Free character movement, collision, pathfinding, camera following, or WASD/mobile joystick control.
- Backend services, user accounts, cloud saves, databases, public comments, or moderation tools.
- Leaderboards, rankings, competitive badges, or social comparison mechanics.
- Payment, donation, gacha, paid items, SC, platform gift simulation, or currency economies.
- Real livestream platform UI replication.
- Official Xiaoguang Ray assets, livestream screenshots, unlicensed fan art, real song recordings, or voice clips before authorization.
- Heavy simulation systems such as hunger, stress, fatigue, relationship decay, market economy, or bad endings.
- Infinite campaign mode or large content library beyond the first vertical slice.
- Traditional landing-page sections as the primary first-screen experience.

## Further Notes

The core experience sentence is:

> 玩家作为小光Ray的粉丝后援小助手，在光之海湾用 3 次白天筹备换来一场夜晚星光歌回，并通过弹幕、回忆卡和数值成长感受到陪伴她变好的过程。

The emotional priority is atmosphere feedback first, light strategy second. Choices should matter, but the experience should not feel like solving an optimization puzzle.

The art direction may reference the warmth, horizontal composition, bright pixel-town feeling, expressive characters, and day/night rhythm of Dave the Diver, but it must not copy diving, sushi operation, underwater resource loops, UI layout, or recognizable visual structures. RayPet's thematic language is music, starlight, live performance, fan encouragement, and Light Bay.

This PRD has not been published to an issue tracker because the current workspace does not include issue-tracker configuration.
