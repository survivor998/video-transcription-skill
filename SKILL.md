---
name: video-transcription
description: 视频文档转录技能，将视频中的文档内容转录为文字。支持 YouTube 视频下载、帧提取、多模态 AI 转录、去重整理。
metadata:
  {
    "openclaw":
      {
        "emoji": "🎬",
        "requires": { "bins": ["node", "ffmpeg", "yt-dlp"] },
        "always": true
      }
  }
---

# Video Transcription

将视频中的文档/教程内容转录为 Markdown 文档。

## 核心流程

```bash
# 1. 下载视频 (1080p)
yt-dlp -f "137+140" -o "video.%(ext)s" "URL"

# 2. 提取帧 (每秒10帧)
ffmpeg -ss START -t DURATION -i video.mp4 -vf "fps=10" frames/frame_%04d.png

# 3. AI 转录 (后台运行)
node scripts/transcribe.js --input frames/ --output result.md

# 4. 去重整理
node scripts/dedupe.js --input result.md --output final.md
```

## 最佳实践

| 步骤 | 建议 | 原因 |
|------|------|------|
| 下载 | 优先 1080p+ | OCR/AI 识别准确率更高 |
| 帧率 | 每10帧取1帧 | 减少处理时间，避免重复 |
| 处理 | background: true | 避免进程超时 |
| 模型 | qwen3.5-plus | coding端点支持多模态 |

## 支持的模型

| 模型 | 端点 | 状态 | 说明 |
|------|------|------|------|
| **qwen3.5-plus** | coding.dashscope.aliyuncs.com | ✅ 推荐 | 额度充足 |
| qwen3-max | coding.dashscope.aliyuncs.com | ✅ | 最强模型 |
| glm-5 | coding.dashscope.aliyuncs.com | ✅ | 备选 |
| kimi-k2.5 | coding.dashscope.aliyuncs.com | ✅ | 备选 |
| qwen-vl-max | dashscope.aliyuncs.com | ❌ | 免费额度易耗尽 |

## 踩坑记录

### 1. API 额度耗尽
- **问题**: qwen-vl-max/vl-plus 免费额度有限
- **解决**: 使用 coding 端点的通用模型

### 2. 进程超时
- **问题**: 前台运行被 SIGTERM 终止
- **解决**: 使用 `background: true` 后台运行

### 3. 视频分辨率低
- **问题**: 256x144 视频 OCR 无法识别
- **解决**: 下载时指定 `-f "137+140"` 获取 1080p

### 4. 内容重复
- **问题**: 连续帧内容相似，输出冗余
- **解决**: 去重处理，每10帧采样1帧

## 脚本

- `scripts/download.sh` - 下载 YouTube 视频
- `scripts/extract-frames.sh` - 提取视频帧
- `scripts/transcribe.js` - AI 转录帧内容
- `scripts/dedupe.js` - 去重整理

## 使用示例

```bash
# 完整流程
bash scripts/download.sh "https://youtube.com/watch?v=xxx" /tmp/video.mp4
bash scripts/extract-frames.sh /tmp/video.mp4 /tmp/frames 10 10
node scripts/transcribe.js --input /tmp/frames --output /tmp/result.md
node scripts/dedupe.js --input /tmp/result.md --output final.md
```

## 配置

需要配置阿里百炼 API Key：

```json
{
  "models": {
    "providers": {
      "bailian": {
        "baseUrl": "https://coding.dashscope.aliyuncs.com/v1",
        "apiKey": "sk-xxx"
      }
    }
  }
}
```

---

*Created: 2026-03-02*
*Based on: Video transcription task experience*