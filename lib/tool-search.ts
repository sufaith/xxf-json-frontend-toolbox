import type { ToolDefinition, ToolCategory } from "./tools";

const aliases: Record<string, string> = {
  "image-to-base64": "图片转Base64 Base64转图片 图片编码 data uri png jpeg webp gif",
  "uuid-validator": "UUID校验 UUID检查 版本检测 去重 GUID UUID查询 时间戳 uuid lookup",
  "utf-8-decoder": "UTF8解码 UTF8编码 字节转文本 十六进制转文字 百分号编码 hex utf8 to string",
  "properties-to-yaml": "配置文件转换 properties转yaml properties转yml Java配置 YML Spring Boot",
  "codex-reset-tracker": "Codex额度重置 倒计时 重置时间 周限额 剩余额度 用量 刷新时间 每周重置 预测 5小时 重置追踪",
  "regex-tester": "正则测试 正则表达式 正则 匹配 捕获组 regex regexp regular expression tester",
  "word-counter": "字数字符统计 字数统计 字符统计 字符数 单词统计 字节统计 UTF8 中文字数 word count character count text counter",
  "qr-code-generator": "二维码生成 生成二维码 网址转二维码 二维码 PNG SVG create generate maker",
  "duplicate-line-remover": "文本去重 去重 重复行 空行 删除空行 排序 自然排序 关键词列表 URL列表 deduplicate dedupe unique text lines cleaner",
  "json-diff": "JSON对比 对比 差异 比较 两个文件 json difference checker compare comparison",
  "json-escape-unescape": "JSON转义 反转义 字符串 解码 引号 换行 转义 unicode",
  "json-formatter": "JSON格式化 美化 缩进 排版 长数字 大整数 重复键 pretty print",
  "json-validator": "JSON校验 验证 语法 检查",
  "json-minifier": "JSON压缩 压缩 紧凑 minify",
  "json-key-sorter": "JSON排序 键排序 排序 sort keys",
  "json-to-typescript": "JSON转TS TypeScript 类型 接口",
  "json-to-zod": "Zod 校验 schema",
  "json-to-json-schema": "JSON Schema 结构 模式",
  "json-to-yaml": "JSON转YAML 转换 配置",
  "yaml-to-json": "YAML转JSON 转换 配置",
  "json-to-csv": "JSON转CSV 表格 转换",
  "csv-to-json": "CSV转JSON 表格 转换",
  "json-to-xml": "JSON转XML 转换",
  "xml-to-json": "XML转JSON 转换",
  "json-to-html-table": "JSON转HTML 表格 转换",
  "json-to-markdown-table": "JSON转Markdown 表格 转换",
  "url-parser": "URL解析 链接 查询参数 参数 分析",
  "redirect-checker": "重定向检查 跳转链 301检测 302 307 308 链接 检测 最终网址 跳转参数 参数丢失 redirect tools",
  "url-encoder-decoder": "URL编码 解码 百分号 转义",
  "base64-encoder-decoder": "Base64编码 解码 中文",
  "html-entities": "HTML实体 转义 反转义 编码 解码",
  "jwt-decoder": "JWT解码 令牌 token 过期 剩余时间 Bearer Authorization",
  "unix-timestamp-converter": "时间戳 日期 Unix 时间 转换",
  "color-converter": "颜色 转换 HEX RGB HSL",
  "uuid-generator": "UUID生成 随机 唯一标识",
  "sha256-hash": "SHA256 哈希 摘要 校验",
  "image-compressor": "图片压缩 压缩 图片 照片 缩小 JPG PNG WebP KB image compression",
  "photo-collage-maker": "图片拼接 拼图 合并照片 拼接 合并 两张照片",
  "qr-code-decoder": "二维码识别 二维码 解码 扫码 截图 二维码提取链接 坐标 定位",
  "mp3-to-wav": "MP3转WAV MP3转PCM 音频转换 采样率 单声道 双声道",
  "wav-to-mp3": "WAV转MP3 音频压缩 转换音频 音频格式转换",
  "audio-joiner": "合并音频 音频合并 音频拼接 合并音乐 合并MP3 MP3合并 WAV合并",
  "remove-audio-from-video": "视频去声音 视频静音 去除音频 去除声音 消除原声 去掉背景音乐",
  "video-to-subtitles": "视频转字幕 自动生成字幕 语音转文字 视频转文字 视频字幕提取 字幕生成器 字幕编辑 视频转SRT 语音识别",
  "gif-to-mp4": "GIF转MP4 动图转视频 GIF转视频 gif循环 视频生成",
  "webm-to-mp4": "WebM转MP4 屏幕录制 录屏转换 格式转换",
  "video-cutter": "视频剪辑 剪切视频 视频截取 裁剪视频 视频剪切 视频剪短 旋转视频 MP4剪辑",
  "merge-videos": "视频合并 合并视频 视频拼接 多个视频合成 合并MP4",
  "mp3-cutter": "MP3剪切 音频剪辑 剪切音频 音频截取 剪音乐 铃声制作 淡入淡出",
  "mp4-to-mp3": "MP4转MP3 视频转音频 提取音频 音频提取 视频转MP3 剪辑",
  "video-compressor": "视频压缩 压缩视频 MP4压缩 缩小视频 减小体积 去除声音",
  "video-to-gif": "视频转GIF MP4转GIF 动图制作 GIF制作 视频转动图",
  "mov-to-mp4": "MOV转MP4 MOV轉MP4 苹果视频格式转换 iPhone Windows",
  "ts-to-mp4": "TS转MP4 合并TS分片 视频合并 排序",
  "m3u8-to-mp4": "M3U8转MP4 HLS转MP4 下载",
  "m3u8-player": "M3U8播放 HLS播放器 浏览器播放 缓冲 分片 倍速 视频 播放器 HLS 在线播放 直播流测试 播放地址 测试源 示例链接 测试流 清晰度切换 自适应码率 画质切换 playlist test stream sample url",
  "video-to-m3u8": "视频转M3U8 MP4转M3U8 URL转M3U8 链接转M3U8 视频直链 转换器 M3U播放列表 M3U8编码器 画质 MP4转HLS 视频切片 TS分片 视频 转码 HLS mp4 to hls converter",
  "css-formatter-minifier": "CSS格式化 CSS压缩 美化 样式",
};
function normalize(value: string) { return value.normalize("NFKC").toLowerCase().replace(/[-_/]+/g, " "); }

export function searchTools(tools: ToolDefinition[], query: string, category: ToolCategory | "All" = "All") {
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
  return tools.filter(tool => {
    if (category !== "All" && tool.category !== category) return false;
    const haystack = normalize([tool.name, tool.slug, tool.category, tool.description, ...tool.keywords, aliases[tool.slug] ?? ""].join(" "));
    return terms.every(term => haystack.includes(term));
  });
}
