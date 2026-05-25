#!/usr/bin/env node
const { generate } = require("./engine");
const fs = require("fs");

function getApiKey() {
  return process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN;
}

function renderConsole(result) {
  const { meta } = result;

  console.log(`\n${"=".repeat(50)}`);
  console.log(`  🎬 短视频方案: ${meta.topic}`);
  console.log(`${"=".repeat(50)}`);

  const { video_meta, full_script, storyboard, titles, production_notes } = result;

  // Meta
  if (video_meta) {
    console.log(`\n  🎥 ${video_meta.style || ""} · ${video_meta.duration || ""} · ${video_meta.tone || ""}`);
    console.log(`  🎯 ${video_meta.target_audience || ""}`);
    console.log(`  ⚡ 黄金3秒: ${(video_meta.golden_3s || "").substring(0, 45)}`);
  }

  // 1. Full Script
  if (full_script && full_script.length > 0) {
    console.log(`\n  ┌──────────────────────────────────────────┐`);
    console.log(`  │  1. 完整口播脚本                           │`);
    console.log(`  ├──────────────────────────────────────────┤`);
    for (const s of full_script) {
      console.log(`  │  [${(s.duration || "").padEnd(4)}] ${(s.emotion || "").padEnd(8)} ${(s.line || "").substring(0, 30)}`.padEnd(46) + "│");
    }
    console.log(`  └──────────────────────────────────────────┘`);
  }

  // 2. Storyboard
  if (storyboard && storyboard.length > 0) {
    console.log(`\n  ┌──────────────────────────────────────────┐`);
    console.log(`  │  2. 详细分镜                               │`);
    console.log(`  ├──────────────────────────────────────────┤`);
    for (const s of storyboard) {
      console.log(`  │  🎥 镜头${s.shot} [${s.duration}] ${(s.shot_type || "").substring(0, 12)}`.padEnd(46) + "│");
      console.log(`  │     ${(s.visual || "").substring(0, 39)}`.padEnd(46) + "│");
    }
    console.log(`  └──────────────────────────────────────────┘`);
  }

  // 3. Titles
  if (titles) {
    console.log(`\n  ┌──────────────────────────────────────────┐`);
    console.log(`  │  3. 多平台标题                             │`);
    console.log(`  ├──────────────────────────────────────────┤`);
    if (titles.douyin) console.log(`  │  🎵 抖音: ${(titles.douyin.title || "").substring(0, 35)}`.padEnd(46) + "│");
    if (titles.xiaohongshu) console.log(`  │  📕 小红书: ${(titles.xiaohongshu.title || "").substring(0, 33)}`.padEnd(46) + "│");
    if (titles.bilibili) console.log(`  │  📺 B站: ${(titles.bilibili.title || "").substring(0, 35)}`.padEnd(46) + "│");
    console.log(`  │  封面: ${(titles.cover_suggestion || "").substring(0, 37)}`.padEnd(46) + "│");
    console.log(`  └──────────────────────────────────────────┘`);
  }

  // 4. Production
  if (production_notes) {
    console.log(`\n  ┌──────────────────────────────────────────┐`);
    console.log(`  │  4. 制作指导                               │`);
    console.log(`  ├──────────────────────────────────────────┤`);
    console.log(`  │  🎵 BGM: ${(production_notes.bgm || "").substring(0, 36)}`.padEnd(46) + "│");
    console.log(`  │  ⏱ 节奏: ${(production_notes.pacing || "").substring(0, 36)}`.padEnd(46) + "│");
    console.log(`  └──────────────────────────────────────────┘`);
  }
  console.log("");
}

async function main() {
  const args = process.argv.slice(2);

  if (args.length < 1 || args.includes("--help")) {
    console.log(`
  ╔══════════════════════════════════════════════╗
  ║    AI 短视频内容生成系统 v1.0                  ║
  ╚══════════════════════════════════════════════╝

  用法:
    node index.js <产品名/话题> [--html] [--serve [端口]]

  示例:
    node index.js "ChatGPT"
    node index.js "AI学习工具推荐" --html
    node index.js --serve 3000

  环境变量:
    ANTHROPIC_AUTH_TOKEN    你的 API Token
    ANTHROPIC_BASE_URL      API 地址
    ANTHROPIC_MODEL         模型名
    `);
    process.exit(0);
  }

  if (args[0] === "--serve") {
    const port = parseInt(args[1]) || 3000;
    require("./server").start(port);
    return;
  }

  const apiKey = getApiKey();
  if (!apiKey) {
    console.error("❌ 请设置 ANTHROPIC_AUTH_TOKEN 环境变量");
    process.exit(1);
  }

  const topic = args.filter((a) => !a.startsWith("-"))[0] || args[0];
  const htmlFlag = args.includes("--html");

  console.log(`\n  🎬 AI 短视频内容生成系统\n`);
  console.log(`  话题: ${topic}\n`);

  try {
    const result = await generate(topic, apiKey);
    renderConsole(result);

    if (htmlFlag) {
      const { renderHTML } = require("./reporter");
      const html = renderHTML(result);
      const fname = `video-script-${topic.toLowerCase().replace(/\s+/g, "-")}.html`;
      fs.writeFileSync(fname, html);
      console.log(`  📄 HTML 已保存: ${fname}\n`);
    }

    console.log("  ✅ 生成完成。\n");
  } catch (err) {
    console.error(`\n  ❌ 错误: ${err.message}`);
    process.exit(1);
  }
}

main();
