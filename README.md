# PERSONA SONAR / SKILL RADAR

**どちらに行ったら、誰と話せる？** — IVS 2026 向け「人勘」可視化 MVP。

会場の人・スキル・議論テーマを、自分を中心とした360°の放射状レーダーで可視化します。
人の正確な位置は追跡せず、方向・密度・距離レンジと「話しかける一言」だけを表示する、
リアルな会話を生むためのソナーです。

## 技術構成

- React 19 + TypeScript + Vite
- Tailwind CSS v4 (`@tailwindcss/vite`)
- React Router (SPA)
- 永続化は **localStorage のみ**（バックエンド不要 / ダミーデータで完全動作）
- 既存の Tauri シェルからもそのまま起動可能

## 画面

| ルート | 内容 |
|---|---|
| `/` | トップ（キャッチコピー・はじめる） |
| `/onboarding` | プロフィール登録（localStorage 保存） |
| `/radar` | メインのレーダー。Persona Sonar / Skill Radar 切替、Now/Floor/IVS レンジ、タグ絞り込み、候補者カード、話しかける一言 |
| `/quests` | Encounter Quest（行動ベース・達成率） |
| `/encounters` | 会った人メモ（テーマ・メモ・次の一手・もう一度フラグ） |

## 開発

```bash
npm install
npm run dev      # Vite dev サーバ（既定ポート 1420 が埋まっている場合は --port で変更）
npm run build    # 型チェック + 本番ビルド
npm run tauri dev # デスクトップアプリとして起動（任意）
```

## 主要ソース

```
src/
  pages/        Home / Onboarding / Radar / Quests / Encounters
  components/   RadarChart（放射状SVG）, PersonSheet, BottomNav, ui
  lib/          types, constants(taxonomy), dummyData(会場の人), storage
```

## 設計方針

余白の多いミニマルUI・白背景・オレンジアクセント・大きな英字タイトル・円形グリッド・
放射状グラフ・スマホファースト。人を属性トロフィー化せず、Quest は行動ベース。
