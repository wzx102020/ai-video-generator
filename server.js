const express = require("express");
const { generate } = require("./engine");
const { renderHTML } = require("./reporter");

function getApiKey() {
  return process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN;
}

const PAGE_HTML = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>AI 短视频内容生成系统</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif; background: #0f0f0f; color: #e0e0e0; min-height: 100vh; display: flex; align-items: center; justify-content: center; }
  .container { max-width: 560px; width: 100%; padding: 40px 20px; }
  .hero { text-align: center; margin-bottom: 36px; }
  .hero h1 { font-size: 32px; background: linear-gradient(135deg, #ff0050, #ff7b00); -webkit-background-clip: text; -webkit-text-fill-color: transparent; margin-bottom: 8px; }
  .hero p { color: #888; font-size: 15px; }
  .card { background: #1a1a1a; border: 1px solid #2a2a2a; border-radius: 16px; padding: 32px; }
  .form-group { margin-bottom: 20px; }
  .form-group label { display: block; font-size: 14px; font-weight: 500; margin-bottom: 8px; color: #ccc; }
  .form-group input, .form-group textarea { width: 100%; padding: 14px; background: #0f0f0f; border: 1px solid #333; border-radius: 10px; font-size: 15px; font-family: inherit; color: #fff; outline: none; transition: border-color 0.2s; }
  .form-group input:focus, .form-group textarea:focus { border-color: #ff0050; }
  .form-group textarea { resize: vertical; min-height: 80px; }
  .btn { width: 100%; padding: 16px; background: linear-gradient(135deg, #ff0050, #ff7b00); color: white; border: none; border-radius: 10px; font-size: 17px; font-weight: 700; cursor: pointer; transition: opacity 0.2s; }
  .btn:hover { opacity: 0.9; }
  .btn:disabled { opacity: 0.4; cursor: not-allowed; }
  .examples { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 8px; }
  .example-tag { padding: 4px 12px; background: #222; border: 1px solid #333; border-radius: 20px; font-size: 12px; color: #999; cursor: pointer; transition: all 0.2s; }
  .example-tag:hover { border-color: #ff7b00; color: #ff7b00; }
  .loading { display: none; text-align: center; padding: 28px; }
  .loading.active { display: block; }
  .pulse { width: 44px; height: 44px; border-radius: 50%; background: linear-gradient(135deg, #ff0050, #ff7b00); margin: 0 auto 16px; animation: pulse 1.2s infinite; }
  @keyframes pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.5; transform: scale(1.3); } }
  .loading p { color: #888; font-size: 14px; }
  .error { display: none; background: #2a1010; color: #ff4444; padding: 14px 16px; border-radius: 8px; margin-top: 16px; font-size: 14px; border: 1px solid #ff4444; }
  .error.active { display: block; }
  .hint { font-size: 12px; color: #555; margin-top: 8px; }
  .tag-row { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; }
  .tag-row .tag { padding: 4px 14px; border-radius: 20px; border: 1px solid #333; font-size: 12px; color: #666; cursor: pointer; user-select: none; }
  .tag-row .tag.picked { border-color: #ff7b00; color: #ff7b00; background: #1a1510; }
</style>
</head>
<body>
<div class="container">
  <div class="hero">
    <h1>AI 短视频内容生成器</h1>
    <p>输入产品名或话题，一键生成脚本、分镜、标题</p>
  </div>

  <div class="card">
    <form onsubmit="handleSubmit(event)">
      <div class="form-group">
        <label>🎯 输入产品或话题</label>
        <input type="text" id="topic" placeholder="例如：ChatGPT、小米SU7、AI学习工具推荐..." required autofocus />
      </div>
      <div class="examples">
        <span class="example-tag" onclick="fill('ChatGPT')">ChatGPT</span>
        <span class="example-tag" onclick="fill('小米SU7')">小米SU7</span>
        <span class="example-tag" onclick="fill('Notion')">Notion</span>
        <span class="example-tag" onclick="fill('AirPods Pro')">AirPods Pro</span>
        <span class="example-tag" onclick="fill('AI学习工具推荐')">AI学习工具</span>
        <span class="example-tag" onclick="fill('特斯拉Model Y')">特斯拉Model Y</span>
      </div>
      <button type="submit" class="btn" id="btn" style="margin-top:20px;">⚡ 一键生成</button>
    </form>
  </div>

  <div class="loading" id="loading">
    <div class="pulse"></div>
    <p>正在为你创作短视频方案...</p>
  </div>

  <div class="error" id="error"></div>

  <div class="hint" style="text-align:center;margin-top:16px;">
    由 DeepSeek AI 驱动 &middot; 面向抖音/小红书/B站
  </div>
</div>

<script>
function fill(t) { document.getElementById('topic').value = t; }

async function handleSubmit(e) {
  e.preventDefault();
  const topic = document.getElementById('topic').value.trim();
  if (!topic) return;

  setLoading(true);
  try {
    const res = await fetch('/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic }),
    });
    if (!res.ok) { const t = await res.text(); throw new Error(t); }
    const html = await res.text();
    document.write(html);
  } catch(err) { showError(err.message); setLoading(false); }
}

function setLoading(on) {
  document.getElementById('loading').classList.toggle('active', on);
  document.getElementById('btn').disabled = on;
  document.getElementById('error').classList.remove('active');
}

function showError(msg) {
  const el = document.getElementById('error');
  el.textContent = '错误：' + msg;
  el.classList.add('active');
}
</script>
</body>
</html>`;

function serveHome(req, res) {
  res.send(PAGE_HTML);
}

async function handleGenerate(req, res) {
  try {
    const apiKey = getApiKey();
    if (!apiKey) throw new Error("API 密钥未配置");

    const { topic } = req.body;
    if (!topic || !topic.trim()) throw new Error("请输入话题");

    const result = await generate(topic.trim(), apiKey);
    res.send(renderHTML(result));
  } catch (err) {
    res.status(500).send(err.message);
  }
}

const app = express();
app.use(express.json());

app.get("/", serveHome);
app.post("/generate", handleGenerate);

const PORT = process.env.PORT || 3000;
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`\n  🎬 AI 短视频内容生成系统已启动: http://localhost:${PORT}\n`);
  });
}

module.exports = app;
