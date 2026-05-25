function renderHTML(result) {
  const { video_meta, full_script, storyboard, titles, production_notes, meta } = result;

  // Full script HTML
  const scriptHTML = (full_script || [])
    .map(
      (s) => `
    <div class="script-line">
      <div class="sl-top">
        <span class="sl-dur">${s.duration || ""}</span>
        <span class="sl-emo">${s.emotion || ""}</span>
      </div>
      <p class="sl-text">${s.line || ""}</p>
      ${s.on_screen_text ? '<p class="sl-overlay">📺 字幕叠加：' + s.on_screen_text + '</p>' : ""}
    </div>`
    )
    .join("");

  // Storyboard HTML (rich version)
  const shotsHTML = (storyboard || [])
    .map(
      (s) => `
    <div class="shot-card">
      <div class="shot-header">
        <span class="shot-num">镜头 ${s.shot}</span>
        <span class="shot-dur">${s.duration || ""}</span>
        <span class="shot-type">${s.shot_type || ""} · ${s.camera || ""}</span>
      </div>
      <div class="shot-grid">
        <div class="shot-cell">
          <strong>画面</strong>
          <p>${s.visual || ""}</p>
        </div>
        <div class="shot-cell">
          <strong>字幕</strong>
          <p>${s.text_overlay || ""}</p>
        </div>
        <div class="shot-cell full">
          <strong>音频</strong>
          <p>${s.audio || ""}</p>
        </div>
      </div>
      ${s.transition ? '<div class="shot-trans">转场：' + s.transition + '</div>' : ""}
    </div>`
    )
    .join("");

  // Titles HTML
  const titlesHTML = titles
    ? `
    <div class="title-card douyin">
      <div class="title-platform">🎵 抖音</div>
      <div class="title-text">${titles.douyin?.title || ""}</div>
      <div class="title-why">${titles.douyin?.why || ""}</div>
    </div>
    <div class="title-card xhs">
      <div class="title-platform">📕 小红书</div>
      <div class="title-text">${titles.xiaohongshu?.title || ""}</div>
      <div class="title-why">${titles.xiaohongshu?.why || ""}</div>
    </div>
    <div class="title-card bili">
      <div class="title-platform">📺 B站</div>
      <div class="title-text">${titles.bilibili?.title || ""}</div>
      <div class="title-why">${titles.bilibili?.why || ""}</div>
    </div>
    <div class="desc-card">
      <strong>描述文案 & 标签</strong>
      <p>${titles.description || ""}</p>
    </div>
    <div class="desc-card cover">
      <strong>封面建议</strong>
      <p>${titles.cover_suggestion || ""}</p>
    </div>`
    : "";

  // Production notes HTML
  const prodHTML = production_notes
    ? `
    <div class="prod-grid">
      <div class="prod-item"><strong>🎵 BGM</strong><p>${production_notes.bgm || ""}</p></div>
      <div class="prod-item"><strong>🔊 音效节点</strong><p>${(production_notes.sound_effects || []).join("<br>")}</p></div>
      <div class="prod-item"><strong>⏱ 节奏控制</strong><p>${production_notes.pacing || ""}</p></div>
      <div class="prod-item"><strong>🎬 拍摄道具</strong><p>${production_notes.props || ""}</p></div>
      <div class="prod-item full"><strong>💬 互动设计</strong><p>${(production_notes.engagement_hooks || []).join("<br>")}</p></div>
    </div>`
    : "";

  // Video meta
  const metaHTML = video_meta
    ? `
    <div class="meta-row">
      <div class="meta-tag">${video_meta.style || ""}</div>
      <div class="meta-tag">${video_meta.duration || ""}</div>
      <div class="meta-tag">${video_meta.tone || ""}</div>
    </div>
    <div class="meta-audience">🎯 ${video_meta.target_audience || ""}</div>
    <div class="meta-golden">⚡ 黄金3秒：${video_meta.golden_3s || ""}</div>`
    : "";

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>短视频方案: ${meta.topic}</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei',sans-serif;background:#0f0f0f;color:#e0e0e0;line-height:1.6}
  .container{max-width:860px;margin:0 auto;padding:40px 24px}

  /* Hero */
  .hero{background:linear-gradient(135deg,#ff0050,#ff7b00);padding:40px;border-radius:20px;margin-bottom:28px}
  .hero h1{font-size:28px;margin-bottom:8px;color:#fff}
  .hero .topic{font-size:20px;opacity:.9;font-weight:500}
  .hero .date{font-size:12px;opacity:.6;margin-top:8px}
  .back-link{display:inline-block;color:#fff;text-decoration:none;font-size:14px;margin-bottom:12px;opacity:.8;transition:opacity .2s}
  .back-link:hover{opacity:1}

  /* Meta */
  .meta-row{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}
  .meta-tag{padding:4px 14px;background:#222;border:1px solid #333;border-radius:20px;font-size:12px;color:#bbb}
  .meta-audience{font-size:14px;color:#aaa;margin-bottom:8px}
  .meta-golden{padding:14px 18px;background:linear-gradient(135deg,rgba(255,0,80,.1),rgba(255,123,0,.1));border:1px solid rgba(255,0,80,.2);border-radius:12px;font-size:14px;color:#ff7b00;margin-bottom:24px;line-height:1.5}

  /* Sections */
  .section{background:#1a1a1a;border-radius:16px;padding:32px;margin-bottom:20px;border:1px solid #2a2a2a}
  .section h2{font-size:18px;color:#fff;margin-bottom:20px;display:flex;align-items:center;gap:8px}

  /* Full script */
  .script-line{padding:14px 18px;background:#111;border-radius:10px;margin-bottom:8px;border-left:3px solid #ff0050}
  .sl-top{display:flex;gap:8px;margin-bottom:6px}
  .sl-dur{font-size:10px;background:#333;color:#ff7b00;padding:2px 8px;border-radius:8px}
  .sl-emo{font-size:11px;color:#888}
  .sl-text{font-size:15px;color:#e0e0e0;line-height:1.6}
  .sl-overlay{font-size:12px;color:#666;margin-top:6px}

  /* Storyboard */
  .shot-card{background:#111;border-radius:14px;margin-bottom:14px;overflow:hidden;border:1px solid #222}
  .shot-header{display:flex;align-items:center;gap:10px;padding:12px 16px;background:#1a1a1a;border-bottom:1px solid #222}
  .shot-num{font-weight:700;color:#ff7b00;font-size:14px}
  .shot-dur{font-size:11px;background:#333;color:#aaa;padding:2px 8px;border-radius:8px}
  .shot-type{font-size:11px;color:#888}
  .shot-grid{display:grid;grid-template-columns:1fr 1fr;gap:0}
  @media(max-width:600px){.shot-grid{grid-template-columns:1fr}}
  .shot-cell{padding:14px 16px;border-bottom:1px solid #1a1a1a;border-right:1px solid #1a1a1a}
  .shot-cell:nth-child(even){border-right:none}
  .shot-cell.full{grid-column:1/-1;border-right:none}
  .shot-cell strong{display:block;font-size:11px;color:#666;margin-bottom:4px;text-transform:uppercase;letter-spacing:.5px}
  .shot-cell p{font-size:13px;color:#ccc;line-height:1.5}
  .shot-trans{font-size:10px;color:#555;padding:6px 16px;text-align:right}

  /* Titles */
  .title-card{padding:18px 20px;border-radius:12px;margin-bottom:10px}
  .title-card.douyin{background:rgba(255,0,80,.06);border:1px solid rgba(255,0,80,.15)}
  .title-card.xhs{background:rgba(255,59,92,.06);border:1px solid rgba(255,59,92,.15)}
  .title-card.bili{background:rgba(0,161,214,.06);border:1px solid rgba(0,161,214,.15)}
  .title-platform{font-size:12px;margin-bottom:6px}
  .title-text{font-size:16px;font-weight:600;color:#fff;margin-bottom:6px;line-height:1.5}
  .title-why{font-size:12px;color:#888}
  .desc-card{background:#111;border-radius:12px;padding:16px 20px;margin-bottom:10px;border:1px solid #222}
  .desc-card strong{display:block;font-size:12px;color:#666;margin-bottom:6px}
  .desc-card p{font-size:13px;color:#bbb;line-height:1.55}

  /* Production */
  .prod-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
  @media(max-width:600px){.prod-grid{grid-template-columns:1fr}}
  .prod-item{padding:16px;background:#111;border-radius:10px;border:1px solid #222}
  .prod-item.full{grid-column:1/-1}
  .prod-item strong{display:block;font-size:12px;color:#666;margin-bottom:6px}
  .prod-item p{font-size:13px;color:#bbb;line-height:1.55}

  footer{text-align:center;color:#555;font-size:11px;margin-top:32px}
</style>
</head>
<body>
<div class="container">

  <div class="hero">
    <a href="/" class="back-link">← 返回首页</a>
    <h1>🎬 短视频制作方案</h1>
    <div class="topic">${meta.topic}</div>
    <div class="date">${new Date(meta.generated_at).toLocaleString()}</div>
  </div>

  ${metaHTML}

  ${full_script ? '<div class="section"><h2>🎙 完整口播脚本</h2>' + scriptHTML + '</div>' : ''}

  ${storyboard ? '<div class="section"><h2>📸 详细分镜脚本</h2>' + shotsHTML + '</div>' : ''}

  ${titles ? '<div class="section"><h2>📝 多平台标题 & 封面</h2>' + titlesHTML + '</div>' : ''}

  ${production_notes ? '<div class="section"><h2>🎛 制作指导</h2>' + prodHTML + '</div>' : ''}

  <footer>AI 短视频内容生成系统 · ${new Date().toISOString()}</footer>
</div>
</body>
</html>`;
}

module.exports = { renderHTML };
